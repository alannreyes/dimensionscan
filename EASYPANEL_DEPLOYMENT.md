# 🚀 Despliegue en Easypanel con SSL

Esta guía te ayudará a desplegar **DimensionScan** en Easypanel con certificado SSL automático.

## 📋 Pre-requisitos

- Cuenta en [Easypanel](https://easypanel.io)
- Servidor VPS con Docker instalado
- Dominio configurado (ejemplo: `dimensionscan.tudominio.com`)
- API Key de Google Gemini ([obtener aquí](https://aistudio.google.com/app/apikey))

---

## 🔧 Paso 1: Instalar Easypanel en tu servidor

```bash
# Conectar a tu servidor via SSH
ssh root@tu-servidor-ip

# Instalar Easypanel
curl -sSL https://get.easypanel.io | sh
```

Espera 2-3 minutos. Accede a Easypanel en: `http://tu-servidor-ip:3000`

---

## 📦 Paso 2: Crear proyecto en Easypanel

1. **Crear nuevo proyecto:**
   - Click en "Create Project"
   - Nombre: `dimensionscan`

2. **Agregar servicio desde GitHub:**
   - Click en "Add Service" → "From Source"
   - Conecta tu cuenta de GitHub
   - Selecciona el repositorio: `alannreyes/dimensionscan`
   - Branch: `main`

---

## ⚙️ Paso 3: Configurar servicios

Easypanel leerá el `docker-compose.yml` automáticamente. Necesitas configurar:

### 3.1 Variables de Entorno

En Easypanel, ve a cada servicio y agrega estas variables:

#### **Backend Service:**
```env
NODE_ENV=production
PORT=3001

# Database
DB_HOST=postgres
DB_PORT=5432
DB_USERNAME=dimensionscan_user
DB_PASSWORD=TU_PASSWORD_SEGURO_AQUI
DB_DATABASE=dimensionscan

# MinIO
MINIO_ENDPOINT=minio
MINIO_PORT=9000
MINIO_ACCESS_KEY=minio_admin
MINIO_SECRET_KEY=TU_MINIO_PASSWORD_SEGURO
MINIO_BUCKET=measurements
MINIO_USE_SSL=false

# Gemini API (IMPORTANTE!)
GEMINI_API_KEY=TU_API_KEY_DE_GEMINI
GEMINI_MODEL=gemini-1.5-pro

# App Config
MAX_IMAGE_SIZE_MB=10
IMAGE_RETENTION_DAYS=90
PRESIGNED_URL_EXPIRES_SECONDS=604800
```

#### **Frontend Service:**
```env
NODE_ENV=production
NEXT_PUBLIC_API_URL=https://api.tudominio.com/api/v1
NEXT_PUBLIC_APP_URL=https://tudominio.com
```

#### **PostgreSQL Service:**
```env
POSTGRES_USER=dimensionscan_user
POSTGRES_PASSWORD=TU_PASSWORD_SEGURO_AQUI
POSTGRES_DB=dimensionscan
PGDATA=/var/lib/postgresql/data/pgdata
```

#### **MinIO Service:**
```env
MINIO_ROOT_USER=minio_admin
MINIO_ROOT_PASSWORD=TU_MINIO_PASSWORD_SEGURO
```

---

## 🌐 Paso 4: Configurar dominios y SSL

### 4.1 Frontend (App Principal)
1. En Easypanel, selecciona el servicio **frontend**
2. Ve a "Domains"
3. Agrega tu dominio: `dimensionscan.tudominio.com`
4. **Habilita SSL automático** (Let's Encrypt)
5. Puerto interno: `3000`

### 4.2 Backend (API)
1. Selecciona el servicio **backend**
2. Ve a "Domains"
3. Agrega: `api-dimensionscan.tudominio.com`
4. **Habilita SSL automático**
5. Puerto interno: `3001`

### 4.3 MinIO (Opcional - para acceso directo)
1. Selecciona el servicio **minio**
2. Ve a "Domains"
3. Agrega: `minio-dimensionscan.tudominio.com`
4. **Habilita SSL automático**
5. Puerto interno: `9001` (consola web)

---

## 🎯 Paso 5: Configurar DNS

En tu proveedor de dominio (Cloudflare, Namecheap, etc.), crea estos registros:

```
Tipo    Nombre                          Valor
A       dimensionscan                   TU_SERVIDOR_IP
A       api-dimensionscan              TU_SERVIDOR_IP
A       minio-dimensionscan            TU_SERVIDOR_IP
```

**IMPORTANTE:**
- Desactiva el proxy de Cloudflare (nube gris, no naranja)
- O configura SSL mode en "Full" si usas proxy

---

## 🚀 Paso 6: Desplegar

1. En Easypanel, haz click en **"Deploy"** en cada servicio
2. Espera que todos los servicios estén "Running" (verde)
3. Verifica los logs de cada servicio para asegurar que no hay errores

---

## ✅ Paso 7: Verificar el despliegue

### Probar Backend:
```bash
curl https://api-dimensionscan.tudominio.com/api/v1/health
```

Debería responder:
```json
{
  "status": "ok",
  "timestamp": "2025-10-22T...",
  "service": "DimensionScan Backend"
}
```

### Probar Frontend:
Abre tu navegador en: `https://dimensionscan.tudominio.com`

**¡Ahora la cámara funcionará!** Los navegadores permiten acceso a cámara en HTTPS.

---

## 🔒 Seguridad adicional (Recomendado)

### 1. Cambiar todos los passwords por defecto
Edita las variables de entorno en Easypanel:
- `DB_PASSWORD`
- `MINIO_SECRET_KEY`

### 2. Configurar firewall
```bash
# En tu servidor
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 3000/tcp  # Easypanel
sudo ufw enable
```

### 3. Configurar backups automáticos

En Easypanel:
1. Ve a "Backups"
2. Configura backup diario de PostgreSQL
3. Guarda en S3 o storage externo

---

## 📊 Monitoreo

### Ver logs en tiempo real:
En Easypanel → Servicio → "Logs"

### Verificar uso de recursos:
En Easypanel → Proyecto → "Resources"

### Healthchecks:
Todos los servicios tienen healthchecks configurados. Easypanel los monitorea automáticamente.

---

## 🐛 Solución de problemas

### Backend UNHEALTHY:
```bash
# Ver logs
docker logs dimensionscan-backend --tail 50

# Verificar conexión a PostgreSQL
docker exec -it dimensionscan-postgres psql -U dimensionscan_user -d dimensionscan
```

### Frontend no carga:
1. Verifica que `NEXT_PUBLIC_API_URL` apunte a tu dominio de API con HTTPS
2. Revisa los logs del frontend
3. Asegúrate que el DNS está propagado (`nslookup tudominio.com`)

### Cámara no funciona:
1. **DEBE ser HTTPS** - Los navegadores bloquean cámara en HTTP
2. Verifica que el SSL está configurado correctamente
3. Abre la consola del navegador (F12) y busca errores

---

## 📈 Optimizaciones post-despliegue

### 1. CDN (Cloudflare)
Activa el proxy de Cloudflare para mejor rendimiento:
- SSL mode: "Full (strict)"
- Cache level: "Standard"
- Always use HTTPS: "On"

### 2. Caché de imágenes MinIO
MinIO manejará el cache automáticamente con los headers configurados.

### 3. Límites de rate limiting
Considera agregar rate limiting en Nginx o Cloudflare.

---

## 💰 Costos estimados

**Infraestructura:**
- VPS (2 vCPU, 4GB RAM): $5-10 USD/mes
- Dominio: $10-15 USD/año
- **SSL: GRATIS** (Let's Encrypt)

**APIs:**
- Gemini Vision: ~$0.0075 por medición
- 1,000 mediciones/mes: $7.50 USD

**Total mensual:** ~$13-18 USD + uso de API

---

## 📞 Soporte

Si tienes problemas:
1. Revisa los logs en Easypanel
2. Verifica la configuración de DNS
3. Asegúrate que SSL está activo
4. Revisa las variables de entorno

---

## 🎉 ¡Listo!

Tu aplicación está desplegada con:
- ✅ HTTPS automático con Let's Encrypt
- ✅ Acceso a cámara funcionando
- ✅ Base de datos PostgreSQL
- ✅ Storage con MinIO
- ✅ API con Gemini Vision

**URL de acceso:**
- Frontend: `https://dimensionscan.tudominio.com`
- API: `https://api-dimensionscan.tudominio.com`
- MinIO Console: `https://minio-dimensionscan.tudominio.com`
