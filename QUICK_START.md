# Quick Start Guide - Docker

## 🚀 Fastest Way to Run the Application

### Prerequisites
- Docker Desktop installed and running

### Steps

1. **Navigate to project directory**
   ```bash
   cd Backend_test_project
   ```

2. **Start all services**
   ```bash
   docker-compose up --build
   ```

3. **Wait for services to start** (about 1-2 minutes)
   - You'll see: "Server running on port 5000"
   - All containers should show as "healthy"

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - API Docs: http://localhost:5000/api-docs

5. **Test the application**
   - Register a new user
   - Login
   - Create and manage tasks

### Stop the Application

```bash
# Stop all services
docker-compose down

# Stop and remove all data (fresh start)
docker-compose down -v
```

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f server
```

### Common Issues

**Port already in use?**
- Stop other services using ports 3000, 5000, 27017, or 6379
- Or change ports in `docker-compose.yml`

**Container won't start?**
- Check logs: `docker-compose logs`
- Rebuild: `docker-compose up --build`

**Need to reset everything?**
```bash
docker-compose down -v
docker-compose up --build
```

For detailed information, see [DOCKER.md](./DOCKER.md)

