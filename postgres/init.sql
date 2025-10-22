-- ============================================
-- DimensionScan Database Initialization
-- ============================================

-- Habilitar extensión para UUIDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabla principal de mediciones
CREATE TABLE IF NOT EXISTS measurements (
  -- Identificación
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  -- Imagen
  image_url VARCHAR(500) NOT NULL,
  image_size_bytes INTEGER,

  -- Dimensiones estimadas (en metros)
  largo DECIMAL(10,4) NOT NULL CHECK (largo > 0),
  ancho DECIMAL(10,4) NOT NULL CHECK (ancho > 0),
  alto DECIMAL(10,4) NOT NULL CHECK (alto > 0),
  volumen DECIMAL(10,6) NOT NULL CHECK (volumen > 0),

  -- Confianza y método
  confianza_porcentaje INTEGER CHECK (confianza_porcentaje BETWEEN 0 AND 100),
  metodo_referencia VARCHAR(50),
  detalles_confianza TEXT,

  -- Información de producto (opcional)
  marca VARCHAR(100),
  modelo VARCHAR(200),
  volumen_publicado DECIMAL(10,6),

  -- Metadata del análisis
  tiempo_procesamiento_ms INTEGER,
  gemini_tokens_usados INTEGER
);

-- Índices para optimizar búsquedas
CREATE INDEX IF NOT EXISTS idx_measurements_created_at ON measurements(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_measurements_marca ON measurements(marca) WHERE marca IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_measurements_confianza ON measurements(confianza_porcentaje);
CREATE INDEX IF NOT EXISTS idx_measurements_metodo ON measurements(metodo_referencia);

-- Función para limpiar mediciones antiguas (opcional)
CREATE OR REPLACE FUNCTION delete_old_measurements(days_old INTEGER DEFAULT 90)
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM measurements
  WHERE created_at < NOW() - (days_old || ' days')::INTERVAL;

  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- Insertar registro de prueba
INSERT INTO measurements (
  image_url,
  image_size_bytes,
  largo, ancho, alto, volumen,
  confianza_porcentaje,
  metodo_referencia,
  detalles_confianza,
  marca,
  modelo,
  tiempo_procesamiento_ms,
  gemini_tokens_usados
) VALUES (
  'https://example.com/test.jpg',
  1024000,
  1.0, 0.5, 0.3, 0.15,
  75,
  'visual',
  'Estimación visual pura sin referencias',
  '',
  '',
  2500,
  1200
) ON CONFLICT DO NOTHING;

-- Crear vista para estadísticas
CREATE OR REPLACE VIEW measurement_stats AS
SELECT
  COUNT(*) as total_measurements,
  AVG(confianza_porcentaje) as avg_confidence,
  AVG(tiempo_procesamiento_ms) as avg_processing_time,
  COUNT(DISTINCT marca) FILTER (WHERE marca != '') as unique_brands,
  COUNT(*) FILTER (WHERE metodo_referencia = 'a4_amarilla') as a4_references,
  COUNT(*) FILTER (WHERE metodo_referencia = 'producto') as product_references,
  COUNT(*) FILTER (WHERE metodo_referencia = 'contexto') as context_references,
  COUNT(*) FILTER (WHERE metodo_referencia = 'visual') as visual_references
FROM measurements;

-- Comentarios
COMMENT ON TABLE measurements IS 'Tabla principal que almacena todas las mediciones realizadas por DimensionScan';
COMMENT ON COLUMN measurements.metodo_referencia IS 'Método usado: a4_amarilla, producto, contexto, visual';
COMMENT ON COLUMN measurements.volumen_publicado IS 'Volumen oficial del producto según fabricante (solo para productos reconocidos)';
