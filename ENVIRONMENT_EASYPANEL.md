# 🔐 Variables de Entorno para Easypanel

Copia y pega estas variables en cada servicio de Easypanel.

---

## 🔴 IMPORTANTE: Reemplaza estos valores

Antes de usar, **DEBES cambiar**:
- `TU_DOMINIO.COM` → tu dominio real
- `TU_GEMINI_API_KEY` → tu API key de Gemini
- `PASSWORD_SEGURO_123` → contraseña fuerte
- `MINIO_SECRET_456` → otra contraseña fuerte

---

## 📦 BACKEND SERVICE

```env
NODE_ENV=production
PORT=3001

# Database Connection
DB_HOST=postgres
DB_PORT=5432
DB_USERNAME=dimensionscan_user
DB_PASSWORD=PASSWORD_SEGURO_123
DB_DATABASE=dimensionscan

# MinIO Object Storage
MINIO_ENDPOINT=minio
MINIO_PORT=9000
MINIO_ACCESS_KEY=minio_admin
MINIO_SECRET_KEY=MINIO_SECRET_456
MINIO_BUCKET=measurements
MINIO_USE_SSL=false

# Google Gemini API (OBTÉN TU KEY: https://aistudio.google.com/app/apikey)
GEMINI_API_KEY=TU_GEMINI_API_KEY
GEMINI_MODEL=gemini-1.5-pro

# App Configuration
MAX_IMAGE_SIZE_MB=10
IMAGE_RETENTION_DAYS=90
PRESIGNED_URL_EXPIRES_SECONDS=604800
```

---

## 🎨 FRONTEND SERVICE

```env
NODE_ENV=production

# API Endpoint (CAMBIAR a tu dominio)
NEXT_PUBLIC_API_URL=https://api-dimensionscan.TU_DOMINIO.COM/api/v1

# App URL (CAMBIAR a tu dominio)
NEXT_PUBLIC_APP_URL=https://dimensionscan.TU_DOMINIO.COM
```

---

## 🐘 POSTGRES SERVICE

```env
POSTGRES_USER=dimensionscan_user
POSTGRES_PASSWORD=PASSWORD_SEGURO_123
POSTGRES_DB=dimensionscan
PGDATA=/var/lib/postgresql/data/pgdata
```

---

## 📦 MINIO SERVICE

```env
MINIO_ROOT_USER=minio_admin
MINIO_ROOT_PASSWORD=MINIO_SECRET_456
MINIO_BROWSER_REDIRECT_URL=http://localhost:9001
```

---

## 🌐 NGINX SERVICE (si se despliega separado)

No requiere variables de entorno, pero asegúrate de configurar los dominios correctamente.

---

## ✅ Checklist de Configuración

Antes de hacer deploy, verifica:

- [ ] Cambiaste `TU_DOMINIO.COM` por tu dominio real
- [ ] Configuraste tu `GEMINI_API_KEY` ([obtener aquí](https://aistudio.google.com/app/apikey))
- [ ] Cambiaste `PASSWORD_SEGURO_123` por una contraseña fuerte
- [ ] Cambiaste `MINIO_SECRET_456` por otra contraseña fuerte
- [ ] Las URLs en Frontend apuntan a tus dominios reales con `https://`
- [ ] Configuraste SSL en Easypanel para cada dominio
- [ ] Configuraste los registros DNS A apuntando a tu servidor

---

## 🎯 Ejemplo con dominio real

Si tu dominio es `example.com`, las variables quedarían así:

### Frontend:
```env
NEXT_PUBLIC_API_URL=https://api-dimensionscan.example.com/api/v1
NEXT_PUBLIC_APP_URL=https://dimensionscan.example.com
```

### DNS Records:
```
A    dimensionscan          → TU_SERVIDOR_IP
A    api-dimensionscan      → TU_SERVIDOR_IP
```

---

## 🔒 Generar Contraseñas Seguras

Usa este comando para generar contraseñas fuertes:

```bash
openssl rand -base64 32
```

O usa un generador online: https://passwordsgenerator.net/

---

## 🐛 Solución de Problemas

### Backend no puede conectar a PostgreSQL
- Verifica que `DB_PASSWORD` sea igual en Backend y Postgres
- Verifica que `DB_HOST=postgres` (nombre del servicio en Easypanel)

### Backend no puede conectar a MinIO
- Verifica que `MINIO_SECRET_KEY` sea igual en Backend y MinIO
- Verifica que `MINIO_ENDPOINT=minio` (nombre del servicio)

### Frontend no puede llamar al Backend
- Verifica que `NEXT_PUBLIC_API_URL` use `https://` (no `http://`)
- Verifica que el dominio de API tenga SSL configurado
- Verifica que el dominio DNS esté propagado (`nslookup api-dimensionscan.tudominio.com`)

### Gemini API falla
- Verifica que tu API key sea válida
- Verifica que tengas créditos en Google Cloud
- Prueba la API key manualmente: `curl -H "x-goog-api-key: TU_KEY" https://generativelanguage.googleapis.com/v1beta/models`

---

## 📞 Soporte

¿Necesitas ayuda configurando las variables?
1. Verifica que copiaste todo correctamente
2. Revisa los logs en Easypanel de cada servicio
3. Usa la información de debug que agregamos al componente de cámara

---

**Última actualización:** 2025-10-22
