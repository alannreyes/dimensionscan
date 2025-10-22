# 🚀 Guía de Inicio Rápido - DimensionScan

Esta guía te ayudará a poner en marcha DimensionScan en menos de 10 minutos.

## Prerrequisitos

✅ Docker 24.0+ instalado
✅ Docker Compose 2.20+ instalado
✅ Una API key de Google Gemini ([obtenerla aquí](https://aistudio.google.com/app/apikey))

## Paso 1: Obtener API Key de Gemini (2 minutos)

1. Ve a https://aistudio.google.com/app/apikey
2. Inicia sesión con tu cuenta de Google
3. Haz clic en "Get API Key" → "Create API key"
4. Copia la key generada

## Paso 2: Configurar Variables de Entorno (1 minuto)

Edita el archivo `.env` y pega tu API key:

```bash
nano .env
```

Busca la línea:
```
GEMINI_API_KEY=PONER_TU_API_KEY_AQUI
```

Y reemplázala con tu key real:
```
GEMINI_API_KEY=AIzaSy...tu_key_real...
```

Guarda el archivo (Ctrl+O, Enter, Ctrl+X en nano).

## Paso 3: Iniciar Servicios (5 minutos)

Ejecuta el script de inicio:

```bash
./start.sh
```

Este script:
- Verifica que Docker esté instalado
- Construye las imágenes Docker
- Levanta todos los servicios
- Muestra las URLs de acceso

**Primera ejecución:** Puede tomar 5-10 minutos mientras descarga dependencias y construye imágenes.

## Paso 4: Acceder a la Aplicación

Una vez que todos los servicios estén arriba:

### 📱 Frontend (PWA)
Abre en tu navegador: **http://localhost:3000**

Desde tu móvil (en la misma red):
- Averigua la IP de tu computadora: `ip addr show` o `ifconfig`
- Abre: `http://[TU_IP]:3000`

### 🔧 Backend API
http://localhost:3001

### 📖 Documentación API (Swagger)
http://localhost:3001/api/docs

### 💾 MinIO Console (almacenamiento)
http://localhost:9001
- Usuario: `minio_admin`
- Password: (el que configuraste en .env)

## Verificar que Todo Funcione

### Test rápido del backend:

```bash
curl http://localhost:3001/api/v1/health
```

Deberías ver:
```json
{
  "status": "ok",
  "timestamp": "2025-10-22T...",
  "service": "DimensionScan Backend"
}
```

### Test desde el navegador:

1. Abre http://localhost:3000
2. Permite el acceso a la cámara
3. Toma una foto de cualquier objeto
4. Espera 3-5 segundos
5. Verás los resultados con dimensiones estimadas

## Comandos Útiles

```bash
# Ver logs de todos los servicios
docker compose logs -f

# Ver logs solo del backend
docker compose logs -f backend

# Ver logs solo del frontend
docker compose logs -f frontend

# Reiniciar un servicio específico
docker compose restart backend

# Detener todos los servicios
docker compose down

# Detener Y eliminar volúmenes (base de datos e imágenes)
docker compose down -v

# Ver estado de servicios
docker compose ps

# Ver uso de recursos
docker stats
```

## Troubleshooting

### Error: "GEMINI_API_KEY no está configurada"

Verifica que la API key en `.env` sea correcta y no esté vacía.

```bash
cat .env | grep GEMINI_API_KEY
```

### Error: "Connection refused" al backend

El backend aún está iniciando. Espera 30 segundos más y reinténtalo.

```bash
docker compose logs backend
```

### No puedo acceder desde el móvil

1. Verifica que estés en la misma red WiFi
2. Verifica el firewall de tu computadora
3. En Ubuntu, permite el puerto 3000:
   ```bash
   sudo ufw allow 3000
   ```

### Las imágenes no se suben a MinIO

Reinicia el servicio de inicialización de MinIO:

```bash
docker compose restart minio-init
docker compose logs minio-init
```

### Problemas de permisos en Linux

Si obtienes errores de permisos con Docker:

```bash
sudo usermod -aG docker $USER
newgrp docker
```

## Acceso desde Dispositivos Móviles

### iOS Safari / Android Chrome:

1. Averigua la IP de tu servidor:
   ```bash
   hostname -I | awk '{print $1}'
   ```

2. En tu móvil, abre: `http://[IP]:3000`

3. Safari iOS: Toca "Compartir" → "Agregar a pantalla de inicio" para instalarlo como PWA

4. Chrome Android: Toca menú → "Instalar app" para instalarlo como PWA

## Siguiente Paso: Producción

Para desplegar en producción:

1. Lee [DEPLOYMENT.md](docs/DEPLOYMENT.md)
2. Configura SSL/HTTPS
3. Cambia las passwords por defecto en `.env`
4. Configura backups automáticos

## Soporte

¿Problemas? Abre un issue en GitHub o consulta la documentación completa en [README.md](README.md)

---

**¡Listo!** 🎉 Ahora puedes empezar a medir objetos con IA.
