# Sargo v1.10.0-beta - Production Deployment

## Prerequisites
- Docker & Docker Compose installed
- Internet connection (to pull images)

## Quick Start
```bash
# Build without console
docker compose -f docker-compose.prod.yml up -d

# Build with console
docker compose -f docker-compose.prod.yml up --build
```

## Building a new version

### Dev Machine

#### [Linux] Build, Tag, Push
```bash
# backend
docker buildx build --platform linux/amd64,linux/arm64 -t symbio626/sargo-backend:<VERSION> -t symbio626/sargo-backend:<latest or another existing version> --push -f docker/backend/Dockerfile .

# frontend
docker buildx build --platform linux/amd64,linux/arm64 -t symbio626/sargo-frontend:<VERSION> -t symbio626/sargo-frontend:<latest or another existing version> --push -f docker/frontend/Dockerfile .
```

#### 1. Build image (dev)
```bash
# make sure you're in the right directory

# Build without console
docker compose -f docker-compose.dev.yml up -d

# Build with console
docker compose -f docker-compose.dev.yml up --build

# test the app...
```

#### 2. Tag a new version
```bash
# backend
docker tag docker-backend:latest symbio626/sargo-backend:<VERSION>

# frontend
docker tag docker-frontend:latest symbio626/sargo-frontend:<VERSION>  
```

#### 3. Update image version `docker-compose.prod.yml`
```yaml
image: symbio626/sargo-backend:<VERSION>
```

#### 4. Build image (prod)
```bash
# make sure you're in the right directory

# Build without console
docker compose -f docker-compose.prod.yml up -d

# Build with console
docker compose -f docker-compose.prod.yml up --build

# test the app...
```

#### 5. Push 
```bash
# backend
docker push symbio626/sargo-backend:<VERSION>

# frontend
docker push symbio626/sargo-frontend:<VERSION>
```

### Deploying to a machine (Linux)
#### 6. Check images
```bash
sudo docker images
```
#### 7. Check containers
```bash
sudo docker ps
```
#### (OPTIONAL) Remove unused containers and images
```bash
# removing a container
sudo docker stop <NAME> && sudo docker rm <NAME>

# removing an image
sudo docker rmi <IMAGE_ID>
```

#### (CHECK FIRST BEFORE PULL) Login Docker
```bash
sudo docker login
```
- Copy the code to the authenticator link given.
- Confirm
- Login docker account

#### 8. Pull 
```bash
# backend
sudo docker pull symbio626/sargo-backend:<VERSION>

# frontend
sudo docker pull symbio626/sargo-frontend:<VERSION>
```
#### 9. Save a local image (for offline use)
```bash
# backend
sudo docker save -o sargo-backend_<VERSION>.tar symbio626/sargo-backend:<VERSION>

# frontend
sudo docker save -o sargo-frontend_<VERSION>.tar symbio626/sargo-frontend:<VERSION>
```
#### 10. Load a local image
```bash
# backend
sudo docker load -i sargo-backend_<VERSION>.tar
 
# frontend
sudo docker load -i sargo-frontend_<VERSION>.tar
```
#### 11. Update image version `docker-compose.prod.yml`
```yaml
image: symbio626/sargo-backend:<VERSION>
```
#### 12. Decrypt .env`
```bash
ansible-vault decrypt .env

# Input password when prompted
```
#### 13. Build image
```bash
# Build without console
sudo docker-compose -f docker-compose.prod.yml up -d

# Build with console
sudo docker-compose -f docker-compose.prod.yml up --build
```
#### 14. Encrypt .env`
```bash
ansible-vault encrypt .env

# Input password when prompted
```


## Access Application
- **Frontend**: http://[YOURIP]:5173
- **Backend API**: http://[YOURIP]:5000

## Management Commands

### View Logs
```bash
# All services
docker compose -f docker-compose.prod.yml logs -f

# Specific service
docker compose -f docker-compose.prod.yml logs -f backend
```

### Update to New Version
```bash
# Stop services
docker compose -f docker-compose.prod.yml down

# Update image tags in docker-compose.prod.yml
# Then restart
docker compose -f docker-compose.prod.yml up -d
```

### Stop Services
```bash
docker compose -f docker-compose.prod.yml down
```

### Clean Up (Remove containers and volumes)
```bash
docker compose -f docker-compose.prod.yml down -v
```

## Docker Images Used
- **Backend**: `symbio626/sargo-backend:<VERSION>`
- **Frontend**: `symbio626/sargo-frontend:<VERSION>`

## Ports
- **5173**: Frontend (React)
- **5000**: Backend API (Flask)

