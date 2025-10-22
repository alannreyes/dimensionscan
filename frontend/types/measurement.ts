export type MetodoReferencia =
  | 'a4_amarilla'
  | 'producto'
  | 'contexto'
  | 'visual';

export interface Dimensiones {
  largo: number;   // metros
  ancho: number;   // metros
  alto: number;    // metros
  volumen: number; // metros cúbicos
  unidad: 'metros';
}

export interface Confianza {
  porcentaje: number; // 0-100
  metodoReferencia: MetodoReferencia;
  detalles: string;
}

export interface Producto {
  marca: string;
  modelo: string;
  volumenPublicado: string | number; // "" si no aplica, número en m³ si existe
}

export interface Metadata {
  tiempoProcesamiento: number; // milisegundos
  tokensUsados: number;
}

export interface MeasurementResult {
  id: string;
  timestamp: string; // ISO 8601
  imageUrl: string;
  dimensiones: Dimensiones;
  confianza: Confianza;
  producto: Producto;
  metadata: Metadata;
}

export interface PaginatedMeasurements {
  data: MeasurementResult[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
