import axios from 'axios';
import Cookies from 'js-cookie';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = Cookies.get('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear token and redirect to login
      Cookies.remove('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials: { username: string; password: string }) =>
    api.post('/auth/login', credentials),
  getMe: () => api.get('/auth/me'),
};

// Sessions API
export const sessionsAPI = {
  getToday: () => api.get('/sessions/today'),
  create: (data: { date: string; timeSlot: string; notes?: string }) =>
    api.post('/sessions', data),
  getPlayers: (sessionId: string) => api.get(`/sessions/${sessionId}/players`),
  updateStatus: (sessionId: string, status: string) =>
    api.put(`/sessions/${sessionId}/status`, { status }),
};

// Attendance API
export const attendanceAPI = {
  mark: (data: {
    sessionId: string;
    playerId: string;
    status: string;
    photo?: string;
    notes?: string;
  }) => api.post('/attendance', data),
  getPlayerHistory: (playerId: string) =>
    api.get(`/attendance/player/${playerId}`),
  getSessionAttendance: (sessionId: string) =>
    api.get(`/attendance/session/${sessionId}`),
};

// Players API
export const playersAPI = {
  getAll: () => api.get('/players'),
  getById: (playerId: string) => api.get(`/players/${playerId}`),
  create: (data: any) => api.post('/players', data),
  update: (playerId: string, data: any) =>
    api.put(`/players/${playerId}`, data),
  getStatsOverview: () => api.get('/players/stats/overview'),
};

export default api;
