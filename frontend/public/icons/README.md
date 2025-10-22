# Iconos PWA

Esta carpeta debe contener los iconos para la Progressive Web App (PWA).

## Iconos necesarios

Crea los siguientes archivos de icono:

- `icon-72x72.png`
- `icon-96x96.png`
- `icon-128x128.png`
- `icon-144x144.png`
- `icon-152x152.png`
- `icon-192x192.png`
- `icon-384x384.png`
- `icon-512x512.png`

## Generar iconos rápidamente

### Opción 1: Herramienta online

1. Ve a: https://realfavicongenerator.net/
2. Sube una imagen cuadrada de al menos 512x512px
3. Genera los iconos
4. Descarga y extrae en esta carpeta

### Opción 2: Crear icono simple con ImageMagick

Si tienes ImageMagick instalado:

```bash
# Crear icono base (emoji de regla)
convert -size 512x512 xc:gold -gravity center \
  -pointsize 400 -font DejaVu-Sans \
  -draw "text 0,0 '📐'" \
  icon-512x512.png

# Generar otros tamaños
for size in 72 96 128 144 152 192 384; do
  convert icon-512x512.png -resize ${size}x${size} icon-${size}x${size}.png
done
```

### Opción 3: Placeholder simple

Mientras desarrollas, puedes crear un placeholder simple:

```bash
cd frontend/public/icons/

# Crear icono dorado simple con emoji
for size in 72 96 128 144 152 192 384 512; do
  convert -size ${size}x${size} xc:gold icon-${size}x${size}.png
done
```

## Nota

Por ahora estos iconos no están incluidos en el repositorio para reducir el tamaño. Debes generarlos antes del primer despliegue.
