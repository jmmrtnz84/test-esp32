@echo off
echo SARGO Project Testing Script
echo ================================

docker --version >nul 2>&1
if errorlevel 1 (
    echo Docker not found. Please install Docker Desktop.
    pause
    exit /b 1
)

echo Docker is available

echo Starting SARGO containers...
docker-compose up -d --build

if errorlevel 1 (
    echo Failed to start containers
    pause
    exit /b 1
)

echo Waiting for services to start...
timeout /t 15 /nobreak >nul

echo Testing frontend accessibility...
curl -s http://localhost:5173 >nul 2>&1
if errorlevel 1 (
    echo Frontend might not be ready yet (this is normal for first run)
) else (
    echo Frontend is accessible
)

echo.
echo Testing setup complete!
echo.
echo Frontend: http://localhost:5173
echo Expected: "Ready Na" in large blue text
echo.
echo Manual verification needed:
echo    1. Open http://localhost:5173 in browser
echo    2. Verify "Ready Na" text appears
echo    3. Check Docker logs for backend SQLite version
echo.
echo To stop: docker-compose down
echo.
pause 