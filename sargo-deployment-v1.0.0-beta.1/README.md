# Sargo v1.0.0-beta.1 - Production Deployment

## Prerequisites
- Docker & Docker Compose installed
- Internet connection (to pull images)

## Quick Deployment (Images Only)

### 1. Download Required Files
You only need these 2 files:
- `docker-compose.standalone.yml`
- `.env.production` (rename to `.env`)

### 2. Setup Environment
```bash
# Copy and customize environment file
cp .env.production .env
# Edit .env with your production values
```

### 3. Deploy
```bash
# Pull and start services
docker-compose -f docker-compose.standalone.yml up -d

# Check status
docker-compose -f docker-compose.standalone.yml ps
```

### 4. Access Application
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000

## Management Commands

### View Logs
```bash
# All services
docker-compose -f docker-compose.standalone.yml logs -f

# Specific service
docker-compose -f docker-compose.standalone.yml logs -f backend
```

### Update to New Version
```bash
# Stop services
docker-compose -f docker-compose.standalone.yml down

# Update image tags in docker-compose.standalone.yml
# Then restart
docker-compose -f docker-compose.standalone.yml up -d
```

### Stop Services
```bash
docker-compose -f docker-compose.standalone.yml down
```

## Docker Images Used
- **Backend**: `symbio626/sargo-backend:1.0.0-beta.1`
- **Frontend**: `symbio626/sargo-frontend:1.0.0-beta.1`

## Ports
- **5173**: Frontend (React)
- **5000**: Backend API (Flask)

## Data Persistence
- Database is stored in a Docker volume
- Data persists between container restarts
- Backup the volume for data safety

## Security Notes
- Change all default passwords in `.env`
- Use strong SECRET_KEY
- Consider using a reverse proxy (nginx) for HTTPS
- Restrict port access using firewall rules
