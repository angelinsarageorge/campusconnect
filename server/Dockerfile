FROM node:22-alpine

WORKDIR /app

# Install production dependencies first for better Docker layer caching
COPY package*.json ./
RUN npm ci --omit=dev

# Copy backend source code (node_modules and .env excluded by .dockerignore)
COPY . .

EXPOSE 5000

CMD ["npm", "start"]
