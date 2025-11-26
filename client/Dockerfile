# Build stage
FROM node:18-alpine AS builder
WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci

# Copy source and build
COPY . .
RUN npm run build

# Production stage
FROM node:18-alpine
WORKDIR /app

# Install production dependencies + small extras for Vite preview
COPY package*.json ./
RUN npm ci --only=production \
    && apk add --no-cache libc6-compat curl

# Copy built frontend
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/index.html ./
COPY --from=builder /app/vite.config.js ./

# Expose port
EXPOSE 3000

# Start preview server
CMD ["npx", "vite", "preview", "--port", "3000", "--host"]
