# 📐 DimensionScan

**Aplicación PWA para estimación de dimensiones de objetos mediante IA de visión por computadora**

## 🎯 Descripción

DimensionScan permite a usuarios estimar dimensiones físicas de objetos (cajas, pallets, electrodomésticos) mediante fotografía instantánea. Utiliza Gemini Vision AI para analizar imágenes y retornar mediciones precisas en segundos.

### Características Principales

- **Ultra-minimalista**: Captura → Análisis → Resultados en < 5 segundos
- **Precisión adaptativa**: Utiliza referencias físicas (hoja A4 amarilla), reconocimiento de productos o contexto ambiental
- **Sin fricción**: Sin registro, sin configuración, solo apuntar y disparar
- **Trazabilidad**: Todas las mediciones se almacenan con timestamp y nivel de confianza

## 🏗️ Stack Tecnológico

- **Frontend**: Next.js 14 (App Router) + PWA
- **Backend**: NestJS + TypeORM
- **Base de Datos**: PostgreSQL 16
- **Storage**: MinIO (S3-compatible)
- **IA**: Google Gemini Vision API
- **Despliegue**: Docker Compose

## 🚀 Inicio Rápido

### Opciones de Despliegue

#### 🌐 **Despliegue en Producción con SSL (Easypanel)**

**📘 Guías disponibles:**
- 🚀 **[Quick Start - FIX para error de Dockerfile](./EASYPANEL_QUICKSTART.md)** ← EMPIEZA AQUÍ
- 📖 **[Guía Paso a Paso Completa](./EASYPANEL_SETUP_GUIDE.md)** ← Configuración detallada
- 📋 **[Variables de Entorno](./ENVIRONMENT_EASYPANEL.md)** ← Todas las env vars

**Características:**
- ✅ SSL automático con Let's Encrypt
- ✅ Acceso a cámara funcionando (requiere HTTPS)
- ✅ Despliegue desde GitHub
- ✅ Monitoreo y logs integrados

#### 💻 **Desarrollo Local**

### Prerrequisitos

- Docker 24.0+
- Docker Compose 2.20+
- Gemini API Key ([obtener aquí](https://aistudio.google.com/app/apikey))

### Instalación

```bash
# 1. Clonar repositorio
git clone <repository-url>
cd eboid

# 2. Configurar variables de entorno
cp .env.example .env
nano .env  # Editar y añadir GEMINI_API_KEY

# 3. Levantar servicios
docker compose up -d --build

# 4. Verificar estado
docker compose ps
```

### Acceso a Servicios

- **Frontend (PWA)**: http://localhost:3000
- **Backend API**: http://localhost:3001/api/v1
- **MinIO Console**: http://localhost:9001
- **Nginx (Proxy)**: http://localhost:80

## 📖 Documentación API

### POST /api/v1/analyze

Analiza una imagen y retorna dimensiones estimadas.

**Request:**
```bash
curl -X POST http://localhost:3001/api/v1/analyze \
  -F "image=@/path/to/image.jpg"
```

**Response:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "timestamp": "2025-10-22T19:35:22.123Z",
  "imageUrl": "https://minio.local:9000/measurements/550e8400.jpg",
  "dimensiones": {
    "largo": 1.45,
    "ancho": 0.15,
    "alto": 0.88,
    "volumen": 0.1914,
    "unidad": "metros"
  },
  "confianza": {
    "porcentaje": 87,
    "metodoReferencia": "producto"
  },
  "producto": {
    "marca": "Samsung",
    "modelo": "TV QN90B 65-inch",
    "volumenPublicado": 0.1914
  }
}
```

Ver [especificación completa de API](docs/API.md)

## 🏭 Despliegue en Producción

### Ubuntu 24 con Easypanel/Portainer

```bash
# 1. Preparar servidor
sudo apt update && sudo apt upgrade -y
curl -fsSL https://get.docker.com | sh

# 2. Clonar proyecto
git clone <repository-url> /opt/dimensionscan
cd /opt/dimensionscan

# 3. Configurar
cp .env.example .env
nano .env  # Configurar passwords y API keys

# 4. Desplegar
docker compose up -d --build
```

Ver [guía completa de despliegue](docs/DEPLOYMENT.md)

## 🛠️ Desarrollo

### Estructura del Proyecto

```
dimension-scan/
├── backend/          # NestJS API
│   ├── src/
│   │   ├── analysis/ # Módulo de análisis con Gemini
│   │   ├── product/  # Búsqueda de productos
│   │   └── storage/  # PostgreSQL + MinIO
│   └── Dockerfile
├── frontend/         # Next.js PWA
│   ├── app/          # App Router pages
│   ├── components/   # React components
│   └── Dockerfile
├── postgres/         # Scripts SQL
├── nginx/            # Reverse proxy config
└── docker-compose.yml
```

### Comandos Útiles

```bash
# Ver logs
docker compose logs -f

# Reiniciar servicio
docker compose restart backend

# Backup de base de datos
docker exec dimensionscan-postgres pg_dump -U dimensionscan_user dimensionscan > backup.sql

# Acceder a shell del backend
docker exec -it dimensionscan-backend sh
```

## 📊 Métricas y Costos

### Costos Estimados (Gemini API)

- Por medición: ~$0.0075 USD
- 1,000 mediciones/mes: ~$7.50 USD
- 10,000 mediciones/mes: ~$75 USD

### Infraestructura On-Premise

- Servidor: 4 vCPU, 8 GB RAM, 160 GB SSD
- Costo mensual (cloud): ~$20-30 USD

## 🔧 Configuración Avanzada

### Habilitar HTTPS con Let's Encrypt

```bash
# Instalar certbot
sudo apt install certbot

# Generar certificados
sudo certbot certonly --standalone -d tu-dominio.com

# Copiar a nginx
sudo cp /etc/letsencrypt/live/tu-dominio.com/fullchain.pem nginx/ssl/
sudo cp /etc/letsencrypt/live/tu-dominio.com/privkey.pem nginx/ssl/

# Reiniciar nginx
docker compose restart nginx
```

### Cambiar Modelo de IA

Editar en `.env`:
```bash
GEMINI_MODEL=gemini-1.5-flash  # Más rápido y económico
# o
GEMINI_MODEL=gemini-1.5-pro    # Mayor precisión
```

## 🤝 Contribución

1. Fork del proyecto
2. Crear branch (`git checkout -b feature/nueva-funcionalidad`)
3. Commit cambios (`git commit -m 'Añadir nueva funcionalidad'`)
4. Push a branch (`git push origin feature/nueva-funcionalidad`)
5. Abrir Pull Request

## 📝 Licencia

[MIT License](LICENSE)

## 📞 Soporte

- Documentación: [docs/](docs/)
- Issues: [GitHub Issues](https://github.com/tu-usuario/dimension-scan/issues)
- Email: soporte@tu-dominio.com

---

**Hecho con ❤️ usando NestJS, Next.js y Gemini AI**
