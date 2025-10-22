# 🚀 Guía Paso a Paso: Easypanel Setup

## ⚠️ IMPORTANTE: Configuración por Servicio Separado

Easypanel requiere que cada servicio (backend, frontend, postgres, minio) se configure **individualmente**, NO usando el docker-compose.yml directamente.

---

## 📦 Paso 1: Crear Proyecto en Easypanel

1. Accede a tu panel de Easypanel: `http://TU_SERVIDOR_IP:3000`
2. Click en **"Create Project"**
3. Nombre del proyecto: `dimensionscan`
4. Click en **"Create"**

---

## 🗄️ Paso 2: PostgreSQL Database

1. En el proyecto `dimensionscan`, click en **"Add Service"**
2. Selecciona **"App"** → **"Postgres"** (template pre-configurado)
3. Configuración:
   - **Name:** `postgres`
   - **Username:** `dimensionscan_user`
   - **Password:** Genera una contraseña segura
   - **Database:** `dimensionscan`

4. Click en **"Create"**

5. Espera a que el servicio esté "Running" (verde)

6. **ANOTA LA CONTRASEÑA** - la necesitarás para los otros servicios

---

## 📦 Paso 3: MinIO Object Storage

1. Click en **"Add Service"** → **"App"** → **"MinIO"** (template)
2. Configuración:
   - **Name:** `minio`
   - **Root User:** `minio_admin`
   - **Root Password:** Genera otra contraseña segura

3. Click en **"Create"**

4. **ANOTA LA CONTRASEÑA** de MinIO también

---

## 🔴 Paso 4: Backend (NestJS API)

Aquí es donde necesitas más cuidado:

1. Click en **"Add Service"** → **"App"** → **"From Source"**

2. **Source Configuration:**
   - Repository: `https://github.com/alannreyes/dimensionscan`
   - Branch: `main`
   - **Build Path:** `backend` ← IMPORTANTE
   - **Dockerfile Path:** `Dockerfile` (relativo al Build Path)

3. **Environment Variables:**

   Copia y pega estas variables (reemplaza los passwords que anotaste):

   ```env
   NODE_ENV=production
   PORT=3001

   DB_HOST=postgres
   DB_PORT=5432
   DB_USERNAME=dimensionscan_user
   DB_PASSWORD=LA_CONTRASEÑA_DE_POSTGRES_QUE_ANOTASTE
   DB_DATABASE=dimensionscan

   MINIO_ENDPOINT=minio
   MINIO_PORT=9000
   MINIO_ACCESS_KEY=minio_admin
   MINIO_SECRET_KEY=LA_CONTRASEÑA_DE_MINIO_QUE_ANOTASTE
   MINIO_BUCKET=measurements
   MINIO_USE_SSL=false

   GEMINI_API_KEY=AIzaSyCjvj7BHkpcbglS4s7UgAFUMTDa0Mzb5oo
   GEMINI_MODEL=gemini-1.5-pro

   MAX_IMAGE_SIZE_MB=10
   IMAGE_RETENTION_DAYS=90
   PRESIGNED_URL_EXPIRES_SECONDS=604800
   ```

4. **Domains:**
   - Click en "Domains"
   - Add domain: `api-dimensionscan.efc.com.pe` (o tu dominio)
   - Port: `3001`
   - **Enable SSL** ✅

5. Click en **"Deploy"**

---

## 🎨 Paso 5: Frontend (Next.js PWA)

1. Click en **"Add Service"** → **"App"** → **"From Source"**

2. **Source Configuration:**
   - Repository: `https://github.com/alannreyes/dimensionscan`
   - Branch: `main`
   - **Build Path:** `frontend` ← IMPORTANTE
   - **Dockerfile Path:** `Dockerfile`

3. **Environment Variables:**

   ```env
   NODE_ENV=production
   NEXT_PUBLIC_API_URL=https://api-dimensionscan.efc.com.pe/api/v1
   NEXT_PUBLIC_APP_URL=https://eboid.efc.com.pe
   ```

   ⚠️ **IMPORTANTE:** Reemplaza `efc.com.pe` con tu dominio real

4. **Domains:**
   - Add domain: `eboid.efc.com.pe` (o tu dominio)
   - Port: `3000`
   - **Enable SSL** ✅

5. Click en **"Deploy"**

---

## 🌐 Paso 6: Configurar DNS

En tu proveedor de DNS (Cloudflare, Namecheap, etc.), crea estos registros A:

```
Tipo    Nombre                          Valor
A       eboid                           IP_DE_TU_SERVIDOR
A       api-dimensionscan              IP_DE_TU_SERVIDOR
```

Si usas Cloudflare:
- **Desactiva el proxy** (nube gris, no naranja)
- O configura SSL mode en "Full (strict)"

**Espera 5-10 minutos** para que el DNS se propague.

---

## ✅ Paso 7: Verificar Despliegue

### 7.1 Verificar Backend

```bash
curl https://api-dimensionscan.efc.com.pe/api/v1/health
```

Debería responder:
```json
{
  "status": "ok",
  "timestamp": "2025-10-22T...",
  "service": "DimensionScan Backend"
}
```

### 7.2 Verificar Frontend

Abre en tu navegador: `https://eboid.efc.com.pe`

Deberías ver la pantalla de la cámara con el mensaje "Solicitando acceso a la cámara..."

**¡Acepta el permiso!** Ahora que está en HTTPS, la cámara funcionará.

---

## 🐛 Solución de Problemas

### Error: "failed to read dockerfile"

**Causa:** No configuraste el "Build Path" correctamente.

**Solución:**
1. Ve al servicio en Easypanel
2. Click en "Settings"
3. En "Source" → **Build Path:** debe ser `backend` o `frontend`
4. En "Build" → **Dockerfile Path:** debe ser `Dockerfile` (relativo al Build Path)
5. Click en "Save" y "Deploy"

### Backend no inicia - Error de conexión a PostgreSQL

**Causa:** El servicio de PostgreSQL no está levantado o las credenciales son incorrectas.

**Solución:**
1. Verifica que el servicio `postgres` esté "Running" (verde)
2. Verifica que `DB_PASSWORD` en Backend sea exactamente igual a la contraseña que pusiste en PostgreSQL
3. Verifica que `DB_HOST=postgres` (nombre del servicio)

### Backend no puede conectar a MinIO

**Solución:**
1. Verifica que el servicio `minio` esté "Running"
2. Verifica que `MINIO_SECRET_KEY` en Backend sea igual a la contraseña de MinIO
3. Ve a los logs de MinIO para ver si hay errores

### Frontend muestra error 404 en las peticiones

**Causa:** El `NEXT_PUBLIC_API_URL` está mal configurado.

**Solución:**
1. Verifica que `NEXT_PUBLIC_API_URL` use `https://` (no `http://`)
2. Verifica que el dominio sea correcto y tenga SSL configurado
3. Verifica en los logs del Frontend que la variable esté correcta
4. **IMPORTANTE:** Después de cambiar variables de entorno en Frontend, debes hacer **"Rebuild"** (no solo "Restart")

### Cámara no funciona

**Causa:** Falta SSL o estás accediendo por IP.

**Solución:**
1. ✅ Verifica que accedes por **HTTPS** (candado verde en el navegador)
2. ✅ Verifica que uses el **dominio**, no la IP
3. ❌ NO accedas como: `http://192.168.x.x`
4. ✅ Accede como: `https://eboid.efc.com.pe`
5. Abre la consola del navegador (F12) y busca errores

---

## 📊 Monitoreo

### Ver Logs en Tiempo Real

Para cada servicio:
1. Click en el nombre del servicio
2. Click en "Logs"
3. Activa "Auto-scroll" para ver logs en tiempo real

### Reiniciar un Servicio

1. Click en el servicio
2. Click en "Restart"

### Reconstruir después de cambios

Si cambias el código en GitHub:
1. Click en el servicio (backend o frontend)
2. Click en "Deploy" → Se descargará el código nuevo y reconstruirá

---

## 🎯 Configuración Completa Resumida

| Servicio | Build Path | Port | Dominio | SSL |
|----------|-----------|------|---------|-----|
| PostgreSQL | (template) | 5432 | - | - |
| MinIO | (template) | 9000 | - | - |
| Backend | `backend` | 3001 | `api-dimensionscan.efc.com.pe` | ✅ |
| Frontend | `frontend` | 3000 | `eboid.efc.com.pe` | ✅ |

---

## 🔐 Seguridad Post-Despliegue

1. **Cambia las contraseñas por defecto:**
   - No uses las contraseñas del .env.example
   - Genera contraseñas de 32+ caracteres

2. **Configura backups automáticos:**
   - En PostgreSQL service → "Backups" → Enable

3. **Monitorea el uso de Gemini API:**
   - Ve a Google Cloud Console
   - Configura alertas de presupuesto

---

## 💰 Costos Estimados

**Mensual:**
- VPS (2 vCPU, 4GB RAM): ~$10 USD
- Dominio: ~$1 USD/mes
- SSL: **GRATIS** (Let's Encrypt)
- Gemini API: Variable según uso (~$7.50 por 1000 mediciones)

**Total:** ~$18-25 USD/mes

---

## ✅ Checklist Final

Antes de considerar el despliegue completo:

- [ ] PostgreSQL está "Running" (verde)
- [ ] MinIO está "Running" (verde)
- [ ] Backend está "Running" y responde en `/health`
- [ ] Frontend está "Running" y se ve la app
- [ ] SSL configurado en ambos dominios (candado verde)
- [ ] DNS propagado (ping a tus dominios responde)
- [ ] Cámara funciona (HTTPS + permiso aceptado)
- [ ] Gemini API key válida y con créditos

---

## 📞 ¿Necesitas Ayuda?

Si tienes errores:
1. Revisa los **logs** del servicio que falla
2. Verifica la sección "Solución de Problemas" arriba
3. Copia el error exacto que sale en los logs

---

**Repositorio:** https://github.com/alannreyes/dimensionscan
**Última actualización:** 2025-10-22
