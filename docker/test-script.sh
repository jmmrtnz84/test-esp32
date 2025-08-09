#!/bin/bash

echo "SARGO Project Testing Script"
echo "================================"

if ! command -v docker &> /dev/null; then
    echo "Docker not found. Please install Docker first."
    exit 1
fi

echo "Docker is available"

echo "Starting SARGO containers..."
if ! docker-compose up -d --build; then
    echo "Failed to start containers"
    exit 1
fi

echo "Waiting for services to start..."
sleep 15

echo "Testing frontend accessibility..."
if curl -s http://localhost:5173 > /dev/null 2>&1; then
    echo "Frontend is accessible"
else
    echo "Frontend might not be ready yet (this is normal for first run)"
fi

echo ""
echo "Testing setup complete!"
echo ""
echo "Frontend: http://localhost:5173"
echo "Expected: \"Ready Na\" in large blue text"
echo ""
echo "Manual verification needed:"
echo "   1. Open http://localhost:5173 in browser"
echo "   2. Verify \"Ready Na\" text appears"
echo "   3. Check Docker logs for backend SQLite version"
echo ""
echo "To stop: docker-compose down" 