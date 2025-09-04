FROM node:20-alpine

WORKDIR /app

# Install timezone data
RUN apk add --no-cache tzdata

# Copy package files
COPY ../../frontend/package*.json ./

# Install dependencies
RUN npm install

# Copy frontend code
COPY ../../frontend .

# Expose port 5173
EXPOSE 5173

# Start development server
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"] 