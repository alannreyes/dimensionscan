import { Injectable, Logger } from '@nestjs/common';
import { VisionService } from '../../analysis/services/vision.service';
import { ScrapingService } from './scraping.service';

@Injectable()
export class ProductSearchService {
  private readonly logger = new Logger(ProductSearchService.name);

  constructor(
    private visionService: VisionService,
    private scrapingService: ScrapingService,
  ) {}

  async searchProductDimensions(
    marca: string,
    modelo: string,
  ): Promise<{
    encontrado: boolean;
    largo_metros?: number;
    ancho_metros?: number;
    alto_metros?: number;
    volumen_metros_cubicos?: number;
    confianza?: number;
    fuente?: string;
  }> {
    try {
      this.logger.log(
        `Buscando dimensiones para: ${marca} ${modelo}`,
      );

      // PASO 1: Consultar a Gemini si conoce las dimensiones
      const geminiResult = await this.visionService.searchProductDimensions(
        marca,
        modelo,
      );

      if (geminiResult.encontrado) {
        this.logger.log('Dimensiones encontradas en conocimiento de Gemini');
        return {
          encontrado: true,
          largo_metros: geminiResult.largo_metros,
          ancho_metros: geminiResult.ancho_metros,
          alto_metros: geminiResult.alto_metros,
          volumen_metros_cubicos: geminiResult.volumen_metros_cubicos,
          confianza: 85,
          fuente: geminiResult.fuente || 'Gemini Knowledge Base',
        };
      }

      // PASO 2: Si Gemini no conoce, intentar web scraping
      this.logger.log('Gemini no conoce dimensiones. Intentando scraping...');
      const scrapingResult = await this.scrapingService.scrapeDimensions(
        `${marca} ${modelo} dimensions packaging box`,
      );

      if (scrapingResult.encontrado) {
        this.logger.log('Dimensiones encontradas mediante scraping');
        return {
          encontrado: true,
          ...scrapingResult,
          confianza: 75,
        };
      }

      this.logger.warn('No se encontraron dimensiones del producto');
      return { encontrado: false };
    } catch (error) {
      this.logger.error(
        `Error buscando dimensiones: ${error.message}`,
        error.stack,
      );
      return { encontrado: false };
    }
  }
}
