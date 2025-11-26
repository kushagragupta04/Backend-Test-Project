# Docker Setup & Deployment Guide

This guide explains how to run the MERN Task Management Application using Docker and Docker Compose.

## 📋 Prerequisites

- Docker Desktop installed and running
- Docker Compose (included with Docker Desktop)
- At least 4GB of available RAM
- Ports 3000, 5000, 27017, and 6379 available

## 🚀 Quick Start

### 1. Clone and Navigate

```bash
cd Backend_test_project
```

### 2. Create Environment File (Optional)

Create a `.env` file in the root directory if you want to customize settings:

```env
JWT_SECRET=your-super-secret-jwt-key-here
NODE_ENV=production
```

### 3. Build and Start All Services

```bash
docker-compose up --build
```

This will:
- Build MongoDB container
- Build Redis container
- Build and start the backend server
- Build and start the frontend client
- Create persistent volumes for data

### 4. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Documentation**: http://localhost:5000/api-docs
- **Health Check**: http://localhost:5000/health
- **MongoDB**: localhost:27017
- **Redis**: localhost:6379

## 🐳 Docker Services Overview

### MongoDB Service

**Container Name**: `mern-task-mongodb`

**Configuration**:
- **Image**: `mongo:7.0`
- **Port**: `27017:27017`
- **Volumes**: 
  - `mongodb_data` - Database files
  - `mongodb_config` - Configuration files
- **Health Check**: Checks MongoDB connection every 10 seconds

**MongoDB Options Explained**:

1. **Persistent Storage**: Data is stored in Docker volumes, so it persists even if containers are removed
2. **Health Checks**: Ensures MongoDB is ready before other services start
3. **No Authentication**: For development. Add auth for production:
   ```yaml
   environment:
     - MONGO_INITDB_ROOT_USERNAME=admin
     - MONGO_INITDB_ROOT_PASSWORD=password
   ```

**Access MongoDB**:
```bash
# Connect via Docker
docker exec -it mern-task-mongodb mongosh

# Or connect from host machine
mongosh mongodb://localhost:27017/mern-task-app
```

**MongoDB Management Options**:

1. **MongoDB Compass** (GUI):
   - Download: https://www.mongodb.com/try/download/compass
   - Connection String: `mongodb://localhost:27017`

2. **MongoDB Express** (Web UI):
   Add to docker-compose.yml:
   ```yaml
   mongo-express:
     image: mongo-express
     ports:
       - "8081:8081"
     environment:
       - ME_CONFIG_MONGODB_URL=mongodb://mongodb:27017/
     depends_on:
       - mongodb
   ```

3. **Command Line**:
   ```bash
   docker exec -it mern-task-mongodb mongosh
   ```

### Redis Service

**Container Name**: `mern-task-redis`

**Configuration**:
- **Image**: `redis:7-alpine`
- **Port**: `6379:6379`
- **Volume**: `redis_data` - Persistent data
- **Health Check**: Pings Redis every 10 seconds
- **Persistence**: AOF (Append Only File) enabled

**Redis Options**:

1. **Persistence**: Data is saved to disk using AOF
2. **Memory Management**: Default max memory (can be configured)
3. **No Password**: For development. Add auth for production:
   ```yaml
   command: redis-server --requirepass yourpassword --appendonly yes
   ```

**Access Redis**:
```bash
# Connect via Docker
docker exec -it mern-task-redis redis-cli

# Or from host
redis-cli -h localhost -p 6379
```

**Redis Management Options**:

1. **Redis Insight** (GUI):
   - Download: https://redis.com/redis-enterprise/redis-insight/
   - Connect to: `localhost:6379`

2. **Command Line**:
   ```bash
   docker exec -it mern-task-redis redis-cli
   # Then use commands like: KEYS *, GET key, etc.
   ```

### Server Service

**Container Name**: `mern-task-server`

**Configuration**:
- **Port**: `5000:5000`
- **Environment Variables**:
  - `MONGO_URI=mongodb://mongodb:27017/mern-task-app`
  - `REDIS_URL=redis://redis:6379`
  - `JWT_SECRET` (from .env or default)
- **Health Check**: Checks `/health` endpoint every 30 seconds
- **Logs**: Mounted to `./server/logs`

**Features**:
- Automatic restart on failure
- Health monitoring
- Structured logging
- Connection pooling
- Rate limiting
- Response compression

### Client Service

**Container Name**: `mern-task-client`

**Configuration**:
- **Port**: `3000:3000`
- **Multi-stage build**: Optimized production build
- **Depends on**: Server service

## 📝 Common Docker Commands

### Start Services

```bash
# Start in foreground (see logs)
docker-compose up

# Start in background
docker-compose up -d

# Rebuild and start
docker-compose up --build

# Start specific service
docker-compose up mongodb redis
```

### Stop Services

```bash
# Stop all services
docker-compose down

# Stop and remove volumes (⚠️ deletes data)
docker-compose down -v

# Stop specific service
docker-compose stop server
```

### View Logs

```bash
# All services
docker-compose logs

# Specific service
docker-compose logs server
docker-compose logs client
docker-compose logs mongodb

# Follow logs (real-time)
docker-compose logs -f server

# Last 100 lines
docker-compose logs --tail=100 server
```

### Container Management

```bash
# List running containers
docker-compose ps

# Execute command in container
docker-compose exec server sh
docker-compose exec mongodb mongosh

# Restart service
docker-compose restart server

# Rebuild specific service
docker-compose build server
```

### Database Management

```bash
# Backup MongoDB
docker exec mern-task-mongodb mongodump --out /data/backup

# Restore MongoDB
docker exec -i mern-task-mongodb mongorestore /data/backup

# Access MongoDB shell
docker exec -it mern-task-mongodb mongosh mern-task-app

# View Redis data
docker exec -it mern-task-redis redis-cli
> KEYS *
> GET tasks:user123:1:10:all
```

## 🔍 Health Checks

### Check Service Health

```bash
# Server health
curl http://localhost:5000/health

# Expected response:
{
  "status": "OK",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 123.45,
  "database": "connected",
  "environment": "production"
}
```

### Check Container Status

```bash
# All containers
docker-compose ps

# Specific container health
docker inspect mern-task-server | grep Health -A 10
```

## 🧪 Testing Locally with Docker

### Step 1: Start All Services

```bash
docker-compose up --build -d
```

Wait for all services to be healthy (check with `docker-compose ps`).

### Step 2: Verify Services

```bash
# Check health endpoint
curl http://localhost:5000/health

# Check API
curl http://localhost:5000/

# Check frontend
curl http://localhost:3000
```

### Step 3: Test Application

1. **Open Frontend**: http://localhost:3000
2. **Register a new user**
3. **Login**
4. **Create tasks**
5. **View tasks with pagination**: `GET /api/tasks?page=1&limit=10`

### Step 4: Check Logs

```bash
# Server logs
docker-compose logs server

# All logs
docker-compose logs
```

### Step 5: Test API Endpoints

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Get tasks (use token from login)
curl http://localhost:5000/api/tasks \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Find process using port
netstat -ano | findstr :5000  # Windows
lsof -i :5000                 # Mac/Linux

# Change port in docker-compose.yml
ports:
  - "5001:5000"  # Use different host port
```

### Container Won't Start

```bash
# Check logs
docker-compose logs server

# Check container status
docker-compose ps

# Restart specific service
docker-compose restart server
```

### Database Connection Issues

```bash
# Check MongoDB is running
docker-compose ps mongodb

# Check MongoDB logs
docker-compose logs mongodb

# Test connection
docker exec -it mern-task-mongodb mongosh
```

### Redis Connection Issues

```bash
# Check Redis is running
docker-compose ps redis

# Test Redis connection
docker exec -it mern-task-redis redis-cli ping
# Should return: PONG
```

### Clear Everything and Start Fresh

```bash
# Stop and remove everything
docker-compose down -v

# Remove images
docker-compose rm -f

# Rebuild from scratch
docker-compose up --build
```

## 📊 Monitoring

### View Resource Usage

```bash
# Container stats
docker stats

# Specific container
docker stats mern-task-server
```

### Database Stats

```bash
# MongoDB stats
docker exec -it mern-task-mongodb mongosh mern-task-app
> db.stats()

# Redis info
docker exec -it mern-task-redis redis-cli INFO
```

## 🔒 Production Considerations

1. **Environment Variables**: Use `.env` file or Docker secrets
2. **MongoDB Authentication**: Enable auth in production
3. **Redis Password**: Set password for Redis
4. **HTTPS**: Use reverse proxy (Nginx/Traefik) with SSL
5. **Resource Limits**: Add resource constraints in docker-compose.yml
6. **Backup Strategy**: Regular MongoDB backups
7. **Monitoring**: Add monitoring tools (Prometheus, Grafana)
8. **Logging**: Centralized logging (ELK stack)

## 📚 Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [MongoDB Docker Hub](https://hub.docker.com/_/mongo)
- [Redis Docker Hub](https://hub.docker.com/_/redis)

