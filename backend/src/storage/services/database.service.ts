import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Measurement } from '../entities/measurement.entity';

export interface CreateMeasurementData {
  imageUrl: string;
  imageSizeBytes: number;
  largo: number;
  ancho: number;
  alto: number;
  volumen: number;
  confianzaPorcentaje: number;
  metodoReferencia: string;
  detallesConfianza: string;
  marca?: string;
  modelo?: string;
  volumenPublicado?: number;
  tiempoProcesamiento: number;
  geminiTokensUsados: number;
}

@Injectable()
export class DatabaseService {
  private readonly logger = new Logger(DatabaseService.name);

  constructor(
    @InjectRepository(Measurement)
    private measurementRepository: Repository<Measurement>,
  ) {}

  async createMeasurement(
    data: CreateMeasurementData,
  ): Promise<Measurement> {
    try {
      const measurement = this.measurementRepository.create(data);
      const saved = await this.measurementRepository.save(measurement);

      this.logger.log(`Medición creada: ${saved.id}`);
      return saved;
    } catch (error) {
      this.logger.error(
        `Error creando medición: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async findById(id: string): Promise<Measurement> {
    const measurement = await this.measurementRepository.findOne({
      where: { id },
    });

    if (!measurement) {
      throw new NotFoundException(`Medición con ID ${id} no encontrada`);
    }

    return measurement;
  }

  async findAll(
    page: number = 1,
    limit: number = 20,
    sortBy: string = 'createdAt',
    order: 'ASC' | 'DESC' = 'DESC',
  ): Promise<{ data: Measurement[]; total: number; page: number; totalPages: number }> {
    const skip = (page - 1) * limit;

    const [data, total] = await this.measurementRepository.findAndCount({
      skip: skip,
      take: limit,
      order: {
        [sortBy]: order,
      },
    });

    return {
      data,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async deleteById(id: string): Promise<void> {
    const result = await this.measurementRepository.delete(id);

    if (result.affected === 0) {
      throw new NotFoundException(`Medición con ID ${id} no encontrada`);
    }

    this.logger.log(`Medición eliminada: ${id}`);
  }

  async getStats(): Promise<any> {
    const stats = await this.measurementRepository
      .createQueryBuilder('m')
      .select('COUNT(*)', 'total_measurements')
      .addSelect('AVG(m.confianzaPorcentaje)', 'avg_confidence')
      .addSelect('AVG(m.tiempoProcesamiento)', 'avg_processing_time')
      .addSelect(
        'COUNT(DISTINCT CASE WHEN m.marca IS NOT NULL AND m.marca != \'\' THEN m.marca END)',
        'unique_brands',
      )
      .getRawOne();

    return stats;
  }
}
