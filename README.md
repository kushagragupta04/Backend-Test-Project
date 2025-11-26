# MERN Task Management Application

A full-stack task management application built with MongoDB, Express, React (Vite), and Node.js.

## 🚀 Features

- **Authentication**: JWT-based user registration and login
- **Role-based Access**: User and admin roles
- **Task Management**: Full CRUD operations for tasks
- **Modern UI**: React with Tailwind CSS and Framer Motion
- **API Documentation**: Swagger UI available
- **Docker Ready**: Containerized deployment

## 📋 Prerequisites

- Node.js (v18+)
- MongoDB (local or Docker)
- npm or yarn

## 🛠️ Local Setup Instructions

### Step 1: MongoDB Setup

**Option 1: Local MongoDB**
- Ensure MongoDB is running on `localhost:27017`

**Option 2: Docker MongoDB**
```bash
docker run -d -p 27017:27017 --name mongodb mongo
```

### Step 2: Backend Setup

1. Navigate to the server directory:
   ```bash
   cd server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the `server/` directory with:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/mern-task-app
   JWT_SECRET=secret123
   ```

4. Start the backend:
   ```bash
   npm run dev
   ```

   The server will run on `http://localhost:5000`
   - API Documentation: `http://localhost:5000/api-docs`

### Step 3: Frontend Setup

1. Open a new terminal and navigate to the client directory:
   ```bash
   cd client
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the frontend:
   ```bash
   npm run dev
   ```

   The app will run on `http://localhost:3000`

## 📁 Project Structure

```
Backend_test_project/
├── server/                 # Backend (Node.js + Express)
│   ├── src/
│   │   ├── config/        # Database & Swagger config
│   │   ├── controllers/   # Route controllers
│   │   ├── middleware/    # Auth middleware
│   │   ├── models/        # Mongoose models
│   │   ├── routes/        # API routes
│   │   └── index.js       # Entry point
│   ├── .env               # Environment variables (create this)
│   ├── Dockerfile
│   └── package.json
│
├── client/                # Frontend (React + Vite)
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── lib/           # API utilities
│   │   ├── App.jsx        # Main app with routing
│   │   └── main.jsx       # Entry point
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── docker-compose.yml
├── SCALABILITY.md
└── README.md
```

## 🔗 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Tasks
- `GET /api/tasks` - Get all tasks (protected)
- `POST /api/tasks` - Create task (protected)
- `PUT /api/tasks/:id` - Update task (protected)
- `DELETE /api/tasks/:id` - Delete task (protected)

### Documentation
- `GET /api-docs` - Swagger API documentation

## 🧪 Testing the Application

1. **Register a new user**:
   - Go to `http://localhost:3000`
   - Click "Register"
   - Fill in the form

2. **Login**:
   - Use your credentials to log in
   - You'll be redirected to the dashboard

3. **Manage Tasks**:
   - Create new tasks using the form
   - Toggle task status (pending/completed)
   - Delete tasks

## 🐳 Docker Deployment

### Quick Start with Docker

The easiest way to run the application is using Docker Compose:

```bash
docker-compose up --build
```

This will start:
- **MongoDB** on port 27017 (with persistent storage)
- **Redis** on port 6379 (for caching)
- **Backend API** on port 5000
- **Frontend app** on port 3000

**Access Points:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- API Documentation: http://localhost:5000/api-docs
- Health Check: http://localhost:5000/health

### Detailed Docker Guide

For comprehensive Docker setup instructions, troubleshooting, and MongoDB/Redis management options, see:
- **[DOCKER.md](./DOCKER.md)** - Complete Docker guide
- **[QUICK_START.md](./QUICK_START.md)** - Quick reference

## 📚 Technologies Used

**Backend:**
- Node.js & Express
- MongoDB & Mongoose
- JWT Authentication
- Bcrypt for password hashing
- Swagger for API docs
- Helmet & CORS for security

**Frontend:**
- React 18
- Vite
- React Router
- Tailwind CSS
- Axios
- Lucide React (icons)
- Framer Motion (animations)

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token authentication
- Protected routes
- Role-based access control
- CORS configuration
- Helmet security headers

## 📖 Additional Documentation

- See `SCALABILITY.md` for architecture and scaling strategies
- API documentation available at `http://localhost:5000/api-docs`

## 🐛 Troubleshooting

**Backend won't start:**
- Ensure MongoDB is running on `localhost:27017`
- Check `.env` file exists in `server/` directory
- Verify `MONGO_URI` is correct
- Make sure port 5000 is not in use

**Frontend won't start:**
- Run `npm install` in the `client/` directory
- Check that port 3000 is not in use

**Can't connect to API:**
- Verify backend is running on port 5000
- Check CORS settings if accessing from different origin
- Ensure MongoDB connection is successful
