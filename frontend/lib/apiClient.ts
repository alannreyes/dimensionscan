import axios from 'axios';
import { MeasurementResult } from '../types/measurement';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';

const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 90000, // 90 segundos para procesamiento de imágenes
  headers: {
    'Content-Type': 'application/json',
  },
});

export class DimensionScanAPI {
  /**
   * Analiza una imagen y retorna dimensiones estimadas
   */
  static async analyzeImage(file: File): Promise<MeasurementResult> {
    const formData = new FormData();
    formData.append('image', file);

    const response = await apiClient.post<MeasurementResult>('/analyze', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  }

  /**
   * Obtiene una medición por ID
   */
  static async getMeasurement(id: string): Promise<MeasurementResult> {
    const response = await apiClient.get<MeasurementResult>(`/measurements/${id}`);
    return response.data;
  }

  /**
   * Lista mediciones con paginación
   */
  static async listMeasurements(
    page: number = 1,
    limit: number = 20,
  ): Promise<{ data: MeasurementResult[]; meta: any }> {
    const response = await apiClient.get('/measurements', {
      params: { page, limit },
    });
    return response.data;
  }

  /**
   * Elimina una medición
   */
  static async deleteMeasurement(id: string): Promise<void> {
    await apiClient.delete(`/measurements/${id}`);
  }

  /**
   * Verifica el estado del servicio
   */
  static async healthCheck(): Promise<any> {
    const response = await apiClient.post('/health');
    return response.data;
  }
}

export default apiClient;
