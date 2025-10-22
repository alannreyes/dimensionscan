#!/bin/bash

# ============================================
# Script de inicio para DimensionScan
# ============================================

set -e

echo "╔═══════════════════════════════════════════════════════════╗"
echo "║                                                           ║"
echo "║   📐 DimensionScan - Inicio de Servicios                 ║"
echo "║                                                           ║"
echo "╚═══════════════════════════════════════════════════════════╝"
echo ""

# Verificar Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker no está instalado"
    exit 1
fi

if ! command -v docker compose &> /dev/null; then
    echo "❌ Docker Compose no está instalado"
    exit 1
fi

echo "✅ Docker y Docker Compose detectados"
echo ""

# Verificar archivo .env
if [ ! -f .env ]; then
    echo "⚠️  Archivo .env no encontrado. Creando desde .env.example..."
    cp .env.example .env
    echo ""
    echo "⚠️  IMPORTANTE: Edita el archivo .env y configura:"
    echo "   - GEMINI_API_KEY"
    echo "   - DB_PASSWORD"
    echo "   - MINIO_SECRET_KEY"
    echo ""
    read -p "Presiona Enter cuando hayas configurado .env..."
fi

echo "✅ Archivo .env encontrado"
echo ""

# Build y start
echo "🚀 Construyendo y levantando servicios..."
echo ""

docker compose up -d --build

echo ""
echo "✅ Servicios iniciados exitosamente!"
echo ""
echo "Acceso a servicios:"
echo "  📱 Frontend (PWA):    http://localhost:3000"
echo "  🔧 Backend API:       http://localhost:3001"
echo "  📖 API Docs:          http://localhost:3001/api/docs"
echo "  💾 MinIO Console:     http://localhost:9001"
echo "  🌐 Nginx (Proxy):     http://localhost:80"
echo ""
echo "Ver logs: docker compose logs -f"
echo "Detener:  docker compose down"
echo ""
