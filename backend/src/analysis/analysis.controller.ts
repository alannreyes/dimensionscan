import {
  Controller,
  Post,
  Get,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  HttpCode,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiConsumes, ApiResponse } from '@nestjs/swagger';
import { VisionService } from './services/vision.service';
import { MinioService } from '../storage/services/minio.service';
import { DatabaseService } from '../storage/services/database.service';
import { ProductSearchService } from '../product/services/product-search.service';
import { MeasurementResultDto } from './dto/measurement-result.dto';
import { ConfigService } from '@nestjs/config';

@ApiTags('analysis')
@Controller('api/v1')
export class AnalysisController {
  private readonly logger = new Logger(AnalysisController.name);
  private readonly maxImageSize: number;

  constructor(
    private visionService: VisionService,
    private minioService: MinioService,
    private databaseService: DatabaseService,
    private productSearchService: ProductSearchService,
    private configService: ConfigService,
  ) {
    this.maxImageSize =
      this.configService.get<number>('app.maxImageSizeMB') * 1024 * 1024;
  }

  @Post('analyze')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(FileInterceptor('image'))
  @ApiOperation({ summary: 'Analizar imagen y estimar dimensiones' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: 200,
    description: 'Análisis completado exitosamente',
    type: MeasurementResultDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Imagen inválida o demasiado grande',
  })
  @ApiResponse({
    status: 422,
    description: 'No se pudo detectar objeto medible',
  })
  async analyzeImage(
    @UploadedFile() file: Express.Multer.File,
  ): Promise<MeasurementResultDto> {
    const startTime = Date.now();

    try {
      // Validar archivo
      if (!file) {
        throw new BadRequestException('No se proporcionó ninguna imagen');
      }

      if (file.size > this.maxImageSize) {
        throw new BadRequestException(
          `Imagen demasiado grande. Máximo: ${this.maxImageSize / 1024 / 1024}MB`,
        );
      }

      if (!file.mimetype.startsWith('image/')) {
        throw new BadRequestException('El archivo debe ser una imagen');
      }

      this.logger.log(
        `Procesando imagen: ${file.originalname} (${file.size} bytes)`,
      );

      // PASO 1: Analizar con Gemini Vision
      const visionResult = await this.visionService.analyzeImage(
        file.buffer,
        file.mimetype,
      );

      let finalDimensions = visionResult.dimensiones;
      let finalConfianza = visionResult.confianza_porcentaje;
      let marca = visionResult.producto.marca || '';
      let modelo = visionResult.producto.modelo || '';
      let volumenPublicado: number | string = '';

      // PASO 2: Si es producto reconocible, intentar búsqueda
      if (
        visionResult.producto.es_producto_reconocible &&
        !visionResult.producto.dimensiones_conocidas
      ) {
        this.logger.log(
          `Producto detectado: ${marca} ${modelo}. Buscando dimensiones...`,
        );

        try {
          const productInfo =
            await this.productSearchService.searchProductDimensions(
              marca,
              modelo,
            );

          if (productInfo.encontrado) {
            finalDimensions = {
              largo_metros: productInfo.largo_metros,
              ancho_metros: productInfo.ancho_metros,
              alto_metros: productInfo.alto_metros,
              volumen_metros_cubicos: productInfo.volumen_metros_cubicos,
            };
            volumenPublicado = productInfo.volumen_metros_cubicos;
            finalConfianza = productInfo.confianza || 85;
            this.logger.log('Dimensiones de producto encontradas');
          }
        } catch (error) {
          this.logger.warn(
            `No se pudieron obtener dimensiones del producto: ${error.message}`,
          );
        }
      } else if (visionResult.producto.dimensiones_conocidas) {
        // Gemini ya conocía las dimensiones
        marca = visionResult.producto.marca;
        modelo = visionResult.producto.modelo;
        volumenPublicado = finalDimensions.volumen_metros_cubicos;
      }

      // PASO 3: Subir imagen a MinIO
      const uploadResult = await this.minioService.uploadImage(
        file.buffer,
        file.originalname,
        file.mimetype,
      );

      // PASO 4: Guardar en base de datos
      const processingTime = Date.now() - startTime;

      const measurement = await this.databaseService.createMeasurement({
        imageUrl: uploadResult.url,
        imageSizeBytes: uploadResult.size,
        largo: finalDimensions.largo_metros,
        ancho: finalDimensions.ancho_metros,
        alto: finalDimensions.alto_metros,
        volumen: finalDimensions.volumen_metros_cubicos,
        confianzaPorcentaje: finalConfianza,
        metodoReferencia: visionResult.metodo_usado,
        detallesConfianza: visionResult.explicacion,
        marca: marca || null,
        modelo: modelo || null,
        volumenPublicado:
          typeof volumenPublicado === 'number' ? volumenPublicado : null,
        tiempoProcesamiento: processingTime,
        geminiTokensUsados: visionResult.tokens_usados || 0,
      });

      // PASO 5: Retornar resultado
      const result: MeasurementResultDto = {
        id: measurement.id,
        timestamp: measurement.createdAt.toISOString(),
        imageUrl: uploadResult.url,
        dimensiones: {
          largo: Number(finalDimensions.largo_metros),
          ancho: Number(finalDimensions.ancho_metros),
          alto: Number(finalDimensions.alto_metros),
          volumen: Number(finalDimensions.volumen_metros_cubicos),
          unidad: 'metros',
        },
        confianza: {
          porcentaje: finalConfianza,
          metodoReferencia: visionResult.metodo_usado,
          detalles: visionResult.explicacion,
        },
        producto: {
          marca: marca,
          modelo: modelo,
          volumenPublicado: volumenPublicado,
        },
        metadata: {
          tiempoProcesamiento: processingTime,
          tokensUsados: visionResult.tokens_usados || 0,
        },
      };

      this.logger.log(
        `Análisis completado exitosamente en ${processingTime}ms. ID: ${measurement.id}`,
      );

      return result;
    } catch (error) {
      this.logger.error(`Error en análisis: ${error.message}`, error.stack);
      throw error;
    }
  }

  @Get('health')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Health check del servicio' })
  async healthCheck() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'DimensionScan Backend',
    };
  }
}
