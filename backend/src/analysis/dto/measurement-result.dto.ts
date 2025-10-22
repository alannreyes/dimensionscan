import { ApiProperty } from '@nestjs/swagger';

export class DimensionesDto {
  @ApiProperty({ example: 1.45, description: 'Largo en metros' })
  largo: number;

  @ApiProperty({ example: 0.15, description: 'Ancho en metros' })
  ancho: number;

  @ApiProperty({ example: 0.88, description: 'Alto en metros' })
  alto: number;

  @ApiProperty({
    example: 0.1914,
    description: 'Volumen en metros cúbicos',
  })
  volumen: number;

  @ApiProperty({ example: 'metros' })
  unidad: string;
}

export class ConfianzaDto {
  @ApiProperty({
    example: 87,
    minimum: 0,
    maximum: 100,
    description: 'Nivel de confianza en porcentaje',
  })
  porcentaje: number;

  @ApiProperty({
    example: 'producto',
    enum: ['a4_amarilla', 'producto', 'contexto', 'visual'],
    description: 'Método de referencia utilizado',
  })
  metodoReferencia: string;

  @ApiProperty({
    example: 'Se detectó empaque de producto reconocible',
    description: 'Explicación del método usado',
  })
  detalles: string;
}

export class ProductoDto {
  @ApiProperty({ example: 'Samsung', description: 'Marca del producto' })
  marca: string;

  @ApiProperty({
    example: 'TV QN90B 65-inch',
    description: 'Modelo del producto',
  })
  modelo: string;

  @ApiProperty({
    example: 0.1914,
    description:
      'Volumen publicado por fabricante (vacío si no aplica)',
  })
  volumenPublicado: string | number;
}

export class MetadataDto {
  @ApiProperty({
    example: 3420,
    description: 'Tiempo de procesamiento en milisegundos',
  })
  tiempoProcesamiento: number;

  @ApiProperty({
    example: 1250,
    description: 'Tokens consumidos de Gemini API',
  })
  tokensUsados: number;
}

export class MeasurementResultDto {
  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440000',
    description: 'ID único de la medición',
  })
  id: string;

  @ApiProperty({
    example: '2025-10-22T19:35:22.123Z',
    description: 'Timestamp de la medición',
  })
  timestamp: string;

  @ApiProperty({
    example: 'https://minio.local:9000/measurements/550e8400.jpg',
    description: 'URL de la imagen almacenada',
  })
  imageUrl: string;

  @ApiProperty({ type: DimensionesDto })
  dimensiones: DimensionesDto;

  @ApiProperty({ type: ConfianzaDto })
  confianza: ConfianzaDto;

  @ApiProperty({ type: ProductoDto })
  producto: ProductoDto;

  @ApiProperty({ type: MetadataDto })
  metadata: MetadataDto;
}
