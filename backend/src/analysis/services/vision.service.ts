import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { DIMENSION_ANALYSIS_PROMPT } from '../prompts/dimension-analysis.prompt';

export interface VisionAnalysisResult {
  metodo_usado: 'a4_amarilla' | 'producto' | 'contexto' | 'visual';
  referencia_detectada: string;
  dimensiones: {
    largo_metros: number;
    ancho_metros: number;
    alto_metros: number;
    volumen_metros_cubicos: number;
  };
  producto: {
    es_producto_reconocible: boolean;
    marca: string;
    modelo: string;
    dimensiones_conocidas: boolean;
    necesita_web_search: boolean;
  };
  confianza_porcentaje: number;
  explicacion: string;
  tokens_usados?: number;
}

@Injectable()
export class VisionService {
  private readonly logger = new Logger(VisionService.name);
  private genAI: GoogleGenerativeAI;
  private model: any;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('gemini.apiKey');

    if (!apiKey) {
      this.logger.error('GEMINI_API_KEY no está configurada');
      throw new Error('GEMINI_API_KEY no está configurada');
    }

    this.genAI = new GoogleGenerativeAI(apiKey);
    const modelName = this.configService.get<string>('gemini.model');
    this.model = this.genAI.getGenerativeModel({ model: modelName });

    this.logger.log(`Vision Service inicializado con modelo: ${modelName}`);
  }

  async analyzeImage(
    imageBuffer: Buffer,
    mimeType: string = 'image/jpeg',
  ): Promise<VisionAnalysisResult> {
    const startTime = Date.now();

    try {
      this.logger.log('Iniciando análisis de imagen con Gemini Vision...');

      // Convertir buffer a base64
      const base64Image = imageBuffer.toString('base64');

      // Preparar prompt y imagen
      const imagePart = {
        inlineData: {
          data: base64Image,
          mimeType: mimeType,
        },
      };

      // Llamar a Gemini Vision
      const result = await this.model.generateContent([
        DIMENSION_ANALYSIS_PROMPT,
        imagePart,
      ]);

      const response = await result.response;
      const text = response.text();

      this.logger.log(`Respuesta de Gemini recibida: ${text.substring(0, 200)}...`);

      // Parsear JSON de la respuesta
      const analysisResult = this.parseGeminiResponse(text);

      // Calcular tokens usados (aproximado)
      const tokensUsed = this.estimateTokens(text);
      analysisResult.tokens_usados = tokensUsed;

      const processingTime = Date.now() - startTime;
      this.logger.log(
        `Análisis completado en ${processingTime}ms. Confianza: ${analysisResult.confianza_porcentaje}%`,
      );

      return analysisResult;
    } catch (error) {
      this.logger.error(
        `Error en análisis de imagen: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  private parseGeminiResponse(text: string): VisionAnalysisResult {
    try {
      // Limpiar texto (remover markdown code blocks si existen)
      let cleanedText = text.trim();
      cleanedText = cleanedText.replace(/```json\n?/g, '');
      cleanedText = cleanedText.replace(/```\n?/g, '');

      // Parsear JSON
      const parsed = JSON.parse(cleanedText);

      // Validar estructura
      if (!parsed.dimensiones || !parsed.producto) {
        throw new Error('Respuesta de Gemini no tiene la estructura esperada');
      }

      return parsed;
    } catch (error) {
      this.logger.error(
        `Error parseando respuesta de Gemini: ${error.message}. Texto: ${text}`,
      );
      throw new Error(
        `No se pudo parsear la respuesta de Gemini Vision: ${error.message}`,
      );
    }
  }

  private estimateTokens(text: string): number {
    // Estimación simple: ~4 caracteres por token
    return Math.ceil(text.length / 4);
  }

  async searchProductDimensions(
    marca: string,
    modelo: string,
  ): Promise<any> {
    try {
      this.logger.log(
        `Buscando dimensiones de producto: ${marca} ${modelo}`,
      );

      const prompt = `
Conoces las dimensiones del empaque/caja de envío del siguiente producto?

Marca: ${marca}
Modelo: ${modelo}

Si conoces las dimensiones exactas del EMPAQUE (no del producto en sí), retorna un JSON:
{
  "encontrado": true,
  "largo_metros": 0.00,
  "ancho_metros": 0.00,
  "alto_metros": 0.00,
  "volumen_metros_cubicos": 0.00,
  "fuente": "descripción de la fuente"
}

Si NO conoces las dimensiones:
{
  "encontrado": false
}
`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      return JSON.parse(cleaned);
    } catch (error) {
      this.logger.warn(
        `No se pudieron obtener dimensiones del producto: ${error.message}`,
      );
      return { encontrado: false };
    }
  }
}
