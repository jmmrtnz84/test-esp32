# Sargo v1.0.0-beta.1 Deployment Script
Write-Host "🚀 Sargo v1.0.0-beta.1 Deployment" -ForegroundColor Green

# Check if Docker is installed
if (!(Get-Command docker -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Docker is not installed. Please install Docker first." -ForegroundColor Red
    exit 1
}

# Check if .env exists
if (!(Test-Path ".env")) {
    if (Test-Path ".env.template") {
        Write-Host "⚠️  .env file not found. Creating from template..." -ForegroundColor Yellow
        Copy-Item ".env.template" ".env"
        Write-Host "✅ Please edit .env file with your production values before continuing." -ForegroundColor Yellow
        Write-Host "Press any key to continue after editing .env..." -ForegroundColor Yellow
        $host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    } else {
        Write-Host "❌ No .env file found and no template available." -ForegroundColor Red
        exit 1
    }
}

Write-Host "📥 Pulling Docker images..." -ForegroundColor Blue
docker-compose pull

Write-Host "🔧 Starting services..." -ForegroundColor Blue  
docker-compose up -d

Write-Host "⏳ Waiting for services to start..." -ForegroundColor Blue
Start-Sleep -Seconds 10

Write-Host "📊 Checking service status..." -ForegroundColor Blue
docker-compose ps

Write-Host ""
Write-Host "🎉 Deployment complete!" -ForegroundColor Green
Write-Host "Frontend: http://localhost:5173" -ForegroundColor Cyan
Write-Host "Backend:  http://localhost:5000" -ForegroundColor Cyan
Write-Host ""
Write-Host "To view logs: docker-compose logs -f" -ForegroundColor Gray
Write-Host "To stop:     docker-compose down" -ForegroundColor Gray
