# Complete Deployment Steps

This guide provides step-by-step instructions for deploying and testing the scalable MERN Task Management Application.

## ✅ What Has Been Completed

### 1. Scalability Improvements ✅
- ✅ Database indexes for fast queries
- ✅ Connection pooling
- ✅ Pagination for task queries
- ✅ Redis caching layer
- ✅ Rate limiting
- ✅ Request validation
- ✅ Response compression
- ✅ Structured logging
- ✅ Health check endpoints
- ✅ Optimized database queries

### 2. Docker Ready ✅
- ✅ Production-optimized Dockerfiles
- ✅ Complete docker-compose.yml with MongoDB, Redis, Server, Client
- ✅ Health checks for all services
- ✅ Persistent data volumes
- ✅ Multi-stage builds

### 3. GitHub Ready ✅
- ✅ Comprehensive .gitignore files (root, server, client)
- ✅ .dockerignore files
- ✅ All sensitive files excluded

## 🚀 Step-by-Step: Testing Locally with Docker

### Step 1: Verify Prerequisites

```bash
# Check Docker is installed and running
docker --version
docker-compose --version

# Docker Desktop should be running
```

### Step 2: Navigate to Project Directory

```bash
cd Backend_test_project
```

### Step 3: (Optional) Create .env File

Create a `.env` file in the root directory if you want custom settings:

```env
JWT_SECRET=your-super-secret-jwt-key-change-in-production
```

If you don't create this, it will use the default `secret123`.

### Step 4: Build and Start All Services

```bash
# Build and start all containers
docker-compose up --build
```

**What happens:**
1. Downloads MongoDB 7.0 image
2. Downloads Redis 7-alpine image
3. Builds server container
4. Builds client container
5. Starts all services in order (MongoDB → Redis → Server → Client)
6. Runs health checks

**Expected output:**
```
Creating mern-task-mongodb ... done
Creating mern-task-redis   ... done
Creating mern-task-server   ... done
Creating mern-task-client   ... done

mern-task-mongodb | MongoDB Connected
mern-task-redis   | Redis Client Connected
mern-task-server  | Server running on port 5000 in production mode
```

**Wait for:** All services to show as "healthy" (about 1-2 minutes)

### Step 5: Verify Services Are Running

Open a **new terminal** and run:

```bash
# Check all containers are running
docker-compose ps

# Expected output:
# NAME                  STATUS          PORTS
# mern-task-mongodb     Up (healthy)    0.0.0.0:27017->27017/tcp
# mern-task-redis       Up (healthy)    0.0.0.0:6379->6379/tcp
# mern-task-server      Up (healthy)    0.0.0.0:5000->5000/tcp
# mern-task-client       Up             0.0.0.0:3000->3000/tcp
```

### Step 6: Test Health Endpoints

```bash
# Test server health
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

### Step 7: Access the Application

**Open in browser:**
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Documentation**: http://localhost:5000/api-docs
- **Health Check**: http://localhost:5000/health

### Step 8: Test the Application

1. **Register a new user:**
   - Go to http://localhost:3000
   - Click "Register"
   - Fill in: Name, Email, Password
   - Submit

2. **Login:**
   - Use your credentials
   - You'll be redirected to dashboard

3. **Create tasks:**
   - Add title and description
   - Create multiple tasks

4. **Test pagination:**
   - Create more than 10 tasks
   - Check API: `GET /api/tasks?page=1&limit=10`

5. **Test caching:**
   - First request: Check server logs (should query database)
   - Second request (within 5 min): Should be from cache (faster)

### Step 9: View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f server
docker-compose logs -f mongodb
docker-compose logs -f redis
```

### Step 10: Test API Endpoints

```bash
# Register user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'

# Login (save the token)
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Get tasks (replace YOUR_TOKEN with actual token)
curl http://localhost:5000/api/tasks?page=1&limit=10 \
  -H "Authorization: Bearer YOUR_TOKEN"

# Create task
curl -X POST http://localhost:5000/api/tasks \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Test Task","description":"This is a test task"}'
```

## 🐳 MongoDB in Docker - How It Works & Options

### How MongoDB Works in Docker

**Current Setup:**
```yaml
mongodb:
  image: mongo:7.0
  ports:
    - "27017:27017"  # Host:Container port mapping
  volumes:
    - mongodb_data:/data/db  # Persistent storage
```

**What This Means:**
1. **Port Mapping**: `27017:27017` means:
   - Host port 27017 → Container port 27017
   - You can access MongoDB from your host machine at `localhost:27017`
   - Other containers access it at `mongodb:27017` (service name)

2. **Persistent Storage**: 
   - Data stored in Docker volume `mongodb_data`
   - Data persists even if container is removed
   - Volume location: Managed by Docker

3. **Health Checks**:
   - Docker checks MongoDB every 10 seconds
   - Other services wait for MongoDB to be healthy before starting

### MongoDB Options & Configurations

#### Option 1: Current Setup (No Authentication)
```yaml
mongodb:
  image: mongo:7.0
  ports:
    - "27017:27017"
  volumes:
    - mongodb_data:/data/db
```
**Use Case**: Development, local testing
**Access**: No password required

#### Option 2: With Authentication
```yaml
mongodb:
  image: mongo:7.0
  ports:
    - "27017:27017"
  environment:
    - MONGO_INITDB_ROOT_USERNAME=admin
    - MONGO_INITDB_ROOT_PASSWORD=password123
  volumes:
    - mongodb_data:/data/db
```
**Use Case**: Production, secure environments
**Access**: `mongodb://admin:password123@localhost:27017`

#### Option 3: Custom Database Name
```yaml
mongodb:
  image: mongo:7.0
  environment:
    - MONGO_INITDB_DATABASE=myapp
```
**Use Case**: Multiple databases on same instance

#### Option 4: With Replica Set (High Availability)
```yaml
mongodb:
  image: mongo:7.0
  command: mongod --replSet rs0
```
**Use Case**: Production with failover

#### Option 5: With Custom Config File
```yaml
mongodb:
  image: mongo:7.0
  volumes:
    - ./mongod.conf:/etc/mongod.conf
  command: mongod --config /etc/mongod.conf
```
**Use Case**: Advanced configuration

### Accessing MongoDB

#### From Host Machine

**MongoDB Compass (GUI):**
1. Download: https://www.mongodb.com/try/download/compass
2. Connection String: `mongodb://localhost:27017`
3. Connect

**Command Line:**
```bash
# If MongoDB client installed locally
mongosh mongodb://localhost:27017/mern-task-app

# Or via Docker
docker exec -it mern-task-mongodb mongosh mern-task-app
```

**MongoDB Express (Web UI):**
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
Access at: http://localhost:8081

#### From Other Containers

**Connection String:**
```
mongodb://mongodb:27017/mern-task-app
```
- `mongodb` = service name in docker-compose.yml
- `27017` = internal container port
- Works automatically via Docker networking

### MongoDB Management Commands

```bash
# View MongoDB logs
docker-compose logs mongodb

# Access MongoDB shell
docker exec -it mern-task-mongodb mongosh mern-task-app

# Backup database
docker exec mern-task-mongodb mongodump --out /data/backup

# Restore database
docker exec -i mern-task-mongodb mongorestore /data/backup

# View database stats
docker exec -it mern-task-mongodb mongosh mern-task-app
> db.stats()

# List collections
> show collections

# View tasks
> db.tasks.find().pretty()
```

### Redis in Docker - How It Works

**Current Setup:**
```yaml
redis:
  image: redis:7-alpine
  ports:
    - "6379:6379"
  volumes:
    - redis_data:/data
  command: redis-server --appendonly yes
```

**What This Means:**
1. **AOF Persistence**: `--appendonly yes` saves all write operations
2. **Persistent Storage**: Data in `redis_data` volume
3. **Access**: `localhost:6379` from host, `redis:6379` from containers

**Access Redis:**
```bash
# Via Docker
docker exec -it mern-task-redis redis-cli

# Commands
> KEYS *
> GET tasks:user123:1:10:all
> FLUSHALL  # Clear all data
```

## 🛑 Stopping Services

```bash
# Stop all services (keeps data)
docker-compose down

# Stop and remove all data (fresh start)
docker-compose down -v

# Stop specific service
docker-compose stop server
```

## 🔄 Restarting Services

```bash
# Restart all
docker-compose restart

# Restart specific service
docker-compose restart server

# Rebuild and restart
docker-compose up --build -d
```

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Find what's using the port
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

# Check status
docker-compose ps

# Restart
docker-compose restart server
```

### Database Connection Issues
```bash
# Check MongoDB is healthy
docker-compose ps mongodb

# Test connection
docker exec -it mern-task-mongodb mongosh
```

### Clear Everything and Start Fresh
```bash
docker-compose down -v
docker-compose up --build
```

## 📊 Monitoring

```bash
# View resource usage
docker stats

# View logs
docker-compose logs -f

# Check health
curl http://localhost:5000/health
```

## ✅ Verification Checklist

- [ ] All containers are running (`docker-compose ps`)
- [ ] Health endpoint returns OK (`curl http://localhost:5000/health`)
- [ ] Frontend loads (http://localhost:3000)
- [ ] Can register a user
- [ ] Can login
- [ ] Can create tasks
- [ ] Pagination works (create >10 tasks)
- [ ] API docs accessible (http://localhost:5000/api-docs)
- [ ] MongoDB accessible (`docker exec -it mern-task-mongodb mongosh`)
- [ ] Redis accessible (`docker exec -it mern-task-redis redis-cli ping`)

## 📚 Additional Resources

- [DOCKER.md](./DOCKER.md) - Comprehensive Docker guide
- [QUICK_START.md](./QUICK_START.md) - Quick reference
- [SCALABILITY_CHANGES.md](./SCALABILITY_CHANGES.md) - All improvements made

