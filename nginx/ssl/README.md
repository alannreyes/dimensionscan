# Certificados SSL

Coloca tus certificados SSL en este directorio para habilitar HTTPS.

## Archivos necesarios

- `fullchain.pem` - Certificado completo (certificado + cadena)
- `privkey.pem` - Clave privada

## Generar certificados con Let's Encrypt

```bash
# Instalar certbot
sudo apt install certbot

# Generar certificados (requiere dominio apuntando al servidor)
sudo certbot certonly --standalone -d tu-dominio.com

# Copiar certificados
sudo cp /etc/letsencrypt/live/tu-dominio.com/fullchain.pem ./fullchain.pem
sudo cp /etc/letsencrypt/live/tu-dominio.com/privkey.pem ./privkey.pem

# Ajustar permisos
chmod 644 fullchain.pem
chmod 600 privkey.pem
```

## Habilitar HTTPS en Nginx

Edita `nginx/nginx.conf` y descomenta la sección de servidor HTTPS.

## Renovación automática

Let's Encrypt certificados expiran cada 90 días. Configura renovación automática:

```bash
# Agregar a crontab
sudo crontab -e

# Añadir línea (ejecutar cada semana)
0 0 * * 0 certbot renew --quiet && docker compose restart nginx
```
