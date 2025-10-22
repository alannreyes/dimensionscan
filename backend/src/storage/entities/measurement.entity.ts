import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('measurements')
export class Measurement {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @CreateDateColumn({ name: 'created_at' })
  @Index()
  createdAt: Date;

  // Imagen
  @Column({ name: 'image_url', length: 500 })
  imageUrl: string;

  @Column({ name: 'image_size_bytes', nullable: true })
  imageSizeBytes: number;

  // Dimensiones (en metros)
  @Column({ type: 'decimal', precision: 10, scale: 4 })
  largo: number;

  @Column({ type: 'decimal', precision: 10, scale: 4 })
  ancho: number;

  @Column({ type: 'decimal', precision: 10, scale: 4 })
  alto: number;

  @Column({ type: 'decimal', precision: 10, scale: 6 })
  volumen: number;

  // Confianza
  @Column({ name: 'confianza_porcentaje', nullable: true })
  @Index()
  confianzaPorcentaje: number;

  @Column({ name: 'metodo_referencia', length: 50, nullable: true })
  @Index()
  metodoReferencia: string;

  @Column({ name: 'detalles_confianza', type: 'text', nullable: true })
  detallesConfianza: string;

  // Producto (opcional)
  @Column({ length: 100, nullable: true })
  @Index()
  marca: string;

  @Column({ length: 200, nullable: true })
  modelo: string;

  @Column({
    name: 'volumen_publicado',
    type: 'decimal',
    precision: 10,
    scale: 6,
    nullable: true,
  })
  volumenPublicado: number;

  // Metadata
  @Column({ name: 'tiempo_procesamiento_ms', nullable: true })
  tiempoProcesamiento: number;

  @Column({ name: 'gemini_tokens_usados', nullable: true })
  geminiTokensUsados: number;
}
