# START BUTTON -> app.py

FROM python:3.11-slim

WORKDIR /app

# Install timezone data
RUN apt-get update && apt-get install -y tzdata && rm -rf /var/lib/apt/lists/*

# Copy requirements and install dependencies
COPY ../../backend/requirements.txt .
RUN pip install -r requirements.txt

# Copy backend code
COPY ../../backend .

# Expose port 5000
EXPOSE 5000

# Run the app
CMD ["python", "app.py"] 