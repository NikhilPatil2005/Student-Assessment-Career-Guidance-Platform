# Student Assessment & Career Guidance Platform

A full-stack web application for student assessment and career guidance with role-based access for Admin, Teacher, Student, and Parent.

## Tech Stack

- **Frontend**: React 19 (Vite), TypeScript, Tailwind CSS, React Router
- **Backend**: Node.js, Express, TypeScript
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)

## Project Structure

```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Reusable components (Sidebar, Layout, ProtectedRoute)
│   │   ├── context/       # Auth context for state management
│   │   ├── pages/        # Page components (Login, Register, Dashboard)
│   │   ├── types/        # TypeScript type definitions
│   │   ├── App.tsx       # Main app with routing
│   │   └── main.tsx      # Entry point
│   └── package.json
│
├── server/                 # Node.js backend
│   ├── src/
│   │   ├── middleware/   # Auth middleware
│   │   ├── models/       # Mongoose models
│   │   ├── routes/       # API routes
│   │   ├── types/        # TypeScript type definitions
│   │   └── index.ts      # Server entry point
│   └── package.json
│
└── package.json           # Root package.json with workspaces
```

## Features

### User Roles

1. **Admin**: Global control, view all users, schools, and platform statistics
2. **Teacher**: Manage classes, create tests, view assigned classes
3. **Student**: View subjects, take assessments, track progress
4. **Parent**: Monitor child's progress, message teachers

### Authentication

- JWT-based authentication
- Role-based access control (RBAC)
- Protected routes with role validation

### Frontend Features

- Modern responsive sidebar layout
- Role-based navigation menu
- Protected routes with authentication checks
- Professional EdTech aesthetic with Tailwind CSS

## Getting Started

### Prerequisites

- Node.js 18+ 
- MongoDB (local or Atlas)

### Installation

1. Install dependencies:
```
bash
npm run install:all
```

2. Configure environment variables:

Create `server/.env`:
```
env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/student-career-guidance
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d
```

### Running the Application

1. Start MongoDB (if running locally)

2. Run both client and server:
```
bash
npm run dev
```

Or run separately:
```
bash
# Terminal 1 - Backend
npm run dev:server

# Terminal 2 - Frontend  
npm run dev:client
```

3. Open browser at http://localhost:3000

### Demo Credentials

After registering users, you can login with:
- Admin: admin@eduguide.com / password
- Teacher: teacher@eduguide.com / password
- Student: student@eduguide.com / password
- Parent: parent@eduguide.com / password

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Users (Admin only)
- `GET /api/users` - Get all users
- `GET /api/users/teachers` - Get all teachers
- `GET /api/users/students` - Get all students
- `GET /api/users/parents` - Get all parents
- `GET /api/users/stats` - Get dashboard statistics

## License

MIT
