#!/bin/bash
# Sargo v1.0.0-beta.1 Deployment Script

echo "🚀 Sargo v1.0.0-beta.1 Deployment"

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if docker-compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Check if .env exists
if [[ ! -f ".env" ]]; then
    if [[ -f ".env.template" ]]; then
        echo "⚠️  .env file not found. Creating from template..."
        cp .env.template .env
        echo "✅ Please edit .env file with your production values before continuing."
        echo "Press Enter to continue after editing .env..."
        read
    else
        echo "❌ No .env file found and no template available."
        exit 1
    fi
fi

echo "📥 Pulling Docker images..."
docker-compose pull

echo "🔧 Starting services..."
docker-compose up -d

echo "⏳ Waiting for services to start..."
sleep 10

echo "📊 Checking service status..."
docker-compose ps

echo ""
echo "🎉 Deployment complete!"
echo "Frontend: http://localhost:5173"
echo "Backend:  http://localhost:5000"
echo ""
echo "To view logs: docker-compose logs -f"
echo "To stop:     docker-compose down"
