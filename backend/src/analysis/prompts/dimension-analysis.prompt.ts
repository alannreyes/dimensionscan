export const DIMENSION_ANALYSIS_PROMPT = `
Eres un experto en medición de objetos mediante análisis visual. Analiza esta imagen y estima las dimensiones del objeto principal siguiendo esta jerarquía de métodos:

## PRIORIDAD 1: Referencia A4 Amarilla
1. ¿Hay una hoja de papel AMARILLA tamaño A4 (210 mm x 297 mm) visible en la imagen?
2. Si SÍ: Úsala como referencia de escala principal para calcular las dimensiones del objeto.
3. Retorna confianza: 90-95%

## PRIORIDAD 2: Producto Reconocible
1. ¿El objeto es un empaque de producto comercial con marca/modelo visibles?
2. Si SÍ:
   - Identifica: Marca, Modelo exacto
   - ¿Conoces las dimensiones oficiales del empaque de este producto?
   - Si CONOCES dimensiones: Retorna esos valores (confianza: 80-90%)
   - Si NO CONOCES: Indica que se requiere búsqueda web (confianza: 0%)

## PRIORIDAD 3: Contexto Ambiental
1. ¿Hay referencias contextuales en la imagen?
   - Pallet estándar (1200 mm x 1000 mm x 144 mm)
   - Personas (altura promedio 1700 mm)
   - Puertas (altura estándar 2100 mm)
   - Otros objetos de tamaño conocido
2. Si SÍ: Estima dimensiones usando la referencia contextual (confianza: 60-75%)

## PRIORIDAD 4: Estimación Visual Pura
1. Analiza la geometría, proporciones y forma del objeto
2. Estima las dimensiones basándote en el análisis visual (confianza: 40-60%)

## FORMATO DE SALIDA (JSON estricto)
Debes retornar ÚNICAMENTE un objeto JSON válido, sin texto adicional antes o después:

{
  "metodo_usado": "a4_amarilla | producto | contexto | visual",
  "referencia_detectada": "descripción de la referencia usada",
  "dimensiones": {
    "largo_metros": 0.00,
    "ancho_metros": 0.00,
    "alto_metros": 0.00,
    "volumen_metros_cubicos": 0.00
  },
  "producto": {
    "es_producto_reconocible": true|false,
    "marca": "nombre de marca o vacío",
    "modelo": "modelo específico o vacío",
    "dimensiones_conocidas": true|false,
    "necesita_web_search": true|false
  },
  "confianza_porcentaje": 0-100,
  "explicacion": "breve explicación del método usado"
}

**IMPORTANTE**:
- Todas las dimensiones DEBEN estar en METROS (no centímetros ni milímetros)
- El volumen DEBE ser largo × ancho × alto en metros cúbicos
- Si no puedes determinar algo con certeza, usa el siguiente método de menor prioridad
- La confianza debe ser realista según el método usado
- NO incluyas texto explicativo fuera del JSON
- Asegúrate de que el JSON sea válido y parseable
`;

export const PRODUCT_DIMENSIONS_PROMPT = (marca: string, modelo: string) => `
Necesito las dimensiones exactas del EMPAQUE/CAJA de este producto:

Marca: ${marca}
Modelo: ${modelo}

**IMPORTANTE**: Necesito las dimensiones del EMPAQUE/CAJA de envío, NO las dimensiones del producto en sí.

Por ejemplo:
- Para un TV: dimensiones de la CAJA de cartón, no del TV
- Para una olla arrocera: dimensiones del EMPAQUE, no de la olla

Si conoces estas dimensiones, retorna ÚNICAMENTE este JSON válido:
{
  "encontrado": true,
  "empaque": {
    "largo_metros": 0.00,
    "ancho_metros": 0.00,
    "alto_metros": 0.00,
    "volumen_metros_cubicos": 0.00
  },
  "fuente": "especificación del fabricante | manual de producto | etc.",
  "confianza": 80-90
}

Si NO conoces las dimensiones exactas, retorna:
{
  "encontrado": false,
  "necesita_scraping": true,
  "urls_sugeridas": ["url1", "url2"]
}
`;
