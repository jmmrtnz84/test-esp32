FROM node:18-alpine

WORKDIR /app

COPY ../../frontend/SARGO/package*.json ./

RUN npm ci

COPY ../../frontend/SARGO/ .

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"] 