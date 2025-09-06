import Cookies from 'js-cookie';

export interface Coach {
  id: string;
  username: string;
  name: string;
  ageGroup: string;
  email: string;
}

export const auth = {
  // Get current coach from token
  getCurrentCoach: (): Coach | null => {
    if (typeof window === 'undefined') return null;
    
    const token = Cookies.get('token');
    if (!token) return null;

    try {
      // Decode JWT token to get coach info
      const payload = JSON.parse(atob(token.split('.')[1]));
      return {
        id: payload.id,
        username: payload.username,
        name: payload.name || payload.username,
        ageGroup: payload.ageGroup,
        email: payload.email || '',
      };
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  },

  // Check if user is authenticated
  isAuthenticated: (): boolean => {
    return !!Cookies.get('token');
  },

  // Set auth token
  setToken: (token: string): void => {
    Cookies.set('token', token, { expires: 1 }); // 1 day
  },

  // Clear auth token
  clearToken: (): void => {
    Cookies.remove('token');
  },

  // Logout
  logout: (): void => {
    Cookies.remove('token');
    window.location.href = '/login';
  },
};
