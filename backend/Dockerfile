# ============================================
# BUILD STAGE
# ============================================
FROM node:20-alpine AS builder

WORKDIR /app

# Instalar dependencias de sistema para sharp
RUN apk add --no-cache \
    python3 \
    make \
    g++ \
    vips-dev \
    fftw-dev

# Copiar archivos de package
COPY package*.json ./
COPY tsconfig*.json ./

# Instalar TODAS las dependencias (incluyendo dev para el build)
RUN npm install && \
    npm cache clean --force

# Copiar código fuente
COPY src/ ./src/

# Build
RUN npm run build

# ============================================
# PRODUCTION STAGE
# ============================================
FROM node:20-alpine

WORKDIR /app

# Instalar dependencias de sistema necesarias en runtime
RUN apk add --no-cache \
    vips \
    curl

# Copiar node_modules y build desde stage anterior
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./

# Crear directorio para logs
RUN mkdir -p /app/logs

# Crear usuario no-root
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nestjs -u 1001 && \
    chown -R nestjs:nodejs /app

USER nestjs

# Exponer puerto
EXPOSE 3001

# Healthcheck
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
  CMD curl -f http://localhost:3001/api/v1/health || exit 1

# Comando de inicio
CMD ["node", "dist/main.js"]
