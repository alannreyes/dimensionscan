import {
  Controller,
  Get,
  Delete,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { DatabaseService } from './services/database.service';
import { MinioService } from './services/minio.service';
import { MeasurementResultDto } from '../analysis/dto/measurement-result.dto';

@ApiTags('measurements')
@Controller('api/v1/measurements')
export class StorageController {
  constructor(
    private databaseService: DatabaseService,
    private minioService: MinioService,
  ) {}

  @Get(':id')
  @ApiOperation({ summary: 'Obtener medición por ID' })
  @ApiResponse({
    status: 200,
    description: 'Medición encontrada',
    type: MeasurementResultDto,
  })
  @ApiResponse({ status: 404, description: 'Medición no encontrada' })
  async getMeasurement(@Param('id') id: string): Promise<MeasurementResultDto> {
    const measurement = await this.databaseService.findById(id);

    // Regenerar URL si es necesaria (por si expiró)
    let imageUrl = measurement.imageUrl;
    try {
      // Extraer object name de la URL
      const urlParts = new URL(measurement.imageUrl);
      const objectName = urlParts.pathname.substring(1); // Remover el /
      imageUrl = await this.minioService.getImageUrl(objectName);
    } catch (error) {
      // Usar la URL original si hay error
    }

    return {
      id: measurement.id,
      timestamp: measurement.createdAt.toISOString(),
      imageUrl: imageUrl,
      dimensiones: {
        largo: Number(measurement.largo),
        ancho: Number(measurement.ancho),
        alto: Number(measurement.alto),
        volumen: Number(measurement.volumen),
        unidad: 'metros',
      },
      confianza: {
        porcentaje: measurement.confianzaPorcentaje,
        metodoReferencia: measurement.metodoReferencia,
        detalles: measurement.detallesConfianza || '',
      },
      producto: {
        marca: measurement.marca || '',
        modelo: measurement.modelo || '',
        volumenPublicado: measurement.volumenPublicado
          ? Number(measurement.volumenPublicado)
          : '',
      },
      metadata: {
        tiempoProcesamiento: measurement.tiempoProcesamiento,
        tokensUsados: measurement.geminiTokensUsados,
      },
    };
  }

  @Get()
  @ApiOperation({ summary: 'Listar mediciones (paginado)' })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
  @ApiQuery({ name: 'sortBy', required: false, example: 'createdAt' })
  @ApiQuery({ name: 'order', required: false, enum: ['ASC', 'DESC'] })
  async listMeasurements(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
    @Query('sortBy') sortBy: string = 'createdAt',
    @Query('order') order: 'ASC' | 'DESC' = 'DESC',
  ) {
    return await this.databaseService.findAll(
      Number(page),
      Math.min(Number(limit), 100), // Máximo 100 por página
      sortBy,
      order,
    );
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar medición' })
  @ApiResponse({ status: 204, description: 'Medición eliminada' })
  @ApiResponse({ status: 404, description: 'Medición no encontrada' })
  async deleteMeasurement(@Param('id') id: string): Promise<void> {
    // Obtener medición para conocer la imagen
    const measurement = await this.databaseService.findById(id);

    // Intentar eliminar imagen de MinIO
    try {
      const urlParts = new URL(measurement.imageUrl);
      const objectName = urlParts.pathname.substring(1);
      await this.minioService.deleteImage(objectName);
    } catch (error) {
      // Log pero continuar con eliminación de DB
      console.error('Error eliminando imagen:', error.message);
    }

    // Eliminar registro de base de datos
    await this.databaseService.deleteById(id);
  }

  @Get('stats/summary')
  @ApiOperation({ summary: 'Obtener estadísticas de mediciones' })
  async getStats() {
    return await this.databaseService.getStats();
  }
}
