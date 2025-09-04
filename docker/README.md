# SARGO Docker Setup

Simple Docker containers for the SARGO project.

## Quick Start

1. Make sure Docker Desktop is installed and running
2. Open Command Prompt or PowerShell
3. Navigate to the docker folder `sargo\docker\`
4. Run: `.\start.bat` or `docker-compose up --build`

## What This Does

- **Backend**: Runs on http://[YOUR_IP]:5000
- **Frontend**: Runs on http://[YOUR_IP]:5173

## Manual Commands

If you prefer to run commands manually:

```bash
# Start containers
docker-compose up --build

# Stop containers
docker-compose down

# View logs
docker-compose logs
```

## How It Works

1. Backend container copies your Python code and runs Flask
2. Frontend container copies your React code and runs Vite
3. Both containers are connected and can communicate
4. Your source code stays untouched - only copied into containers

## Troubleshooting

- If ports are busy, change them in docker-compose.yml
- If containers won't start, try: `docker-compose down` then `docker-compose up --build`
- Check Docker Desktop is running before starting 