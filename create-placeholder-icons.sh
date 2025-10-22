#!/bin/bash

# Script para crear iconos placeholder simples
# Requiere ImageMagick

cd frontend/public/icons/

echo "Creando iconos placeholder para PWA..."

# Verificar si ImageMagick está instalado
if ! command -v convert &> /dev/null; then
    echo "❌ ImageMagick no está instalado. Instálalo con:"
    echo "   sudo apt install imagemagick    (Ubuntu/Debian)"
    echo "   brew install imagemagick        (macOS)"
    exit 1
fi

# Crear iconos simples con fondo dorado
for size in 72 96 128 144 152 192 384 512; do
    echo "Generando icon-${size}x${size}.png..."
    convert -size ${size}x${size} \
        xc:'#FFD700' \
        -gravity center \
        -pointsize $((size * 3 / 4)) \
        -font DejaVu-Sans \
        -fill white \
        -draw "text 0,0 '📐'" \
        icon-${size}x${size}.png
done

echo "✅ Iconos placeholder creados exitosamente"
