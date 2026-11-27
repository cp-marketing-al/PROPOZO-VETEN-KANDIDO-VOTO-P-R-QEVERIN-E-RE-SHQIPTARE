# ==========================================
# Multi-Stage Dockerfile for Production Deployment
# ==========================================

# 1. Build Stage
FROM node:24-alpine AS builder

WORKDIR /app

# Install dependencies needed for build
COPY package*.json ./
RUN npm install

# Copy source code and build Vite SPA
COPY . .
RUN npm run build

# 2. Production Stage
FROM node:24-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

# Install production dependencies
COPY package*.json ./
RUN npm install --omit=dev

# Copy compiled frontend from builder
COPY --from=builder /app/dist ./dist

# Copy server and necessary assets
COPY server.ts ./
COPY src ./src
COPY public ./public
COPY vite.config.ts ./
COPY init.sql ./

# Health check using native Node.js (independent of BusyBox wget, IPv6, or port differences)
HEALTHCHECK --interval=20s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

# Start full-stack server
CMD ["npm", "start"]
