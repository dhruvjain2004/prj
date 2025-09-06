# Player Attendance Tracker

A comprehensive football academy player attendance tracking system built with Next.js, Express.js, and MongoDB.

## Features

### Core Features
- ✅ Coach login with JWT authentication
- ✅ View today's morning/evening sessions
- ✅ Manage players in assigned age groups
- ✅ Mark player attendance (Regular/Complimentary/Absent)
- ✅ Take group photos during attendance
- ✅ Track session statistics per player
- ✅ Mobile-responsive design

### Technical Stack
- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **Backend**: Node.js, Express.js, MongoDB, JWT
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT-based authentication
- **Deployment**: Docker & Docker Compose

## Quick Start

### Prerequisites
- Node.js 18+ 
- MongoDB (or Docker)
- Git

### Option 1: Docker (Recommended)

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd player-attendance-tracker
   ```

2. **Start with Docker Compose**
   ```bash
   docker-compose up --build
   ```

3. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - MongoDB: localhost:27017

4. **Seed sample data**
   ```bash
   docker-compose exec backend npm run seed
   ```

### Option 2: Local Development

1. **Clone and install dependencies**
   ```bash
   git clone <repository-url>
   cd player-attendance-tracker
   npm install
   cd server && npm install
   cd ../client && npm install
   ```

2. **Set up environment variables**
   ```bash
   # Copy server environment file
   cp server/env.example server/.env
   
   # Edit server/.env with your MongoDB connection string
   MONGODB_URI=mongodb://localhost:27017/attendance-tracker
   JWT_SECRET=your-super-secret-jwt-key-here
   ```

3. **Start MongoDB** (if not using Docker)
   ```bash
   # Using Docker
   docker run -d -p 27017:27017 --name mongodb mongo:7.0
   
   # Or install MongoDB locally
   ```

4. **Start the development servers**
   ```bash
   # From root directory
   npm run dev
   
   # Or start individually:
   # Terminal 1: Backend
   cd server && npm run dev
   
   # Terminal 2: Frontend  
   cd client && npm run dev
   ```

5. **Seed sample data**
   ```bash
   cd server && npm run seed
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## Demo Credentials

The system comes with pre-seeded demo data:

### Coaches
- **U12 Coach**: `coach_john` / `password123`
- **U14 Coach**: `coach_sarah` / `password123`

### Sample Data
- 2 coaches (U12 and U14 age groups)
- 10 players (5 in each age group)
- Sample training sessions for today

## API Endpoints

### Authentication
- `POST /api/auth/login` - Coach login
- `GET /api/auth/me` - Get current coach

### Sessions
- `GET /api/sessions/today` - Get today's sessions
- `POST /api/sessions` - Create new session
- `GET /api/sessions/:id/players` - Get players for session
- `PUT /api/sessions/:id/status` - Update session status

### Attendance
- `POST /api/attendance` - Mark player attendance
- `GET /api/attendance/player/:id` - Get player attendance history
- `GET /api/attendance/session/:id` - Get session attendance

### Players
- `GET /api/players` - Get all players in age group
- `GET /api/players/:id` - Get single player
- `POST /api/players` - Create new player
- `PUT /api/players/:id` - Update player
- `GET /api/players/stats/overview` - Get attendance overview

## Project Structure

```
player-attendance-tracker/
├── client/                 # Next.js frontend
│   ├── app/               # App router pages
│   ├── components/        # React components
│   ├── lib/              # API client & utilities
│   └── ...
├── server/               # Express.js backend
│   ├── models/           # MongoDB schemas
│   ├── routes/           # API routes
│   ├── middleware/       # Auth middleware
│   ├── scripts/          # Seed scripts
│   └── ...
├── docker-compose.yml    # Docker configuration
└── README.md
```

## Key Features Explained

### Coach Authentication
- Secure JWT-based authentication
- Age group-based access control
- Session management

### Attendance Tracking
- Mark players as Present (Regular), Present (Complimentary), or Absent
- Track complimentary session usage (max 3 per player)
- Photo capture during attendance
- Real-time session statistics

### Player Management
- Age group-based player organization
- Training plan tracking (sessions per month)
- Attendance history and statistics
- Parent contact information

### Session Management
- Morning and evening session slots
- Session status tracking (scheduled, in-progress, completed)
- Coach assignment per age group

## Development

### Adding New Features
1. Backend: Add routes in `server/routes/`
2. Frontend: Add pages in `client/app/`
3. Database: Update models in `server/models/`

### Database Schema
- **Coaches**: Authentication and age group assignment
- **Players**: Personal info, training plans, attendance stats
- **Sessions**: Training sessions with time slots
- **Attendance**: Individual attendance records

## Production Deployment

### Environment Variables
```bash
# Backend (.env)
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://your-mongodb-connection
JWT_SECRET=your-production-jwt-secret

# Frontend
NEXT_PUBLIC_API_URL=https://your-api-domain.com/api
```

### Docker Production
```bash
# Build and start
docker-compose -f docker-compose.yml up --build -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
1. Check the GitHub issues
2. Create a new issue with detailed description
3. Include steps to reproduce any bugs

---

**Built with ❤️ for football academies**
