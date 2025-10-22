'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import CameraCapture from '../components/CameraCapture';
import LoadingSpinner from '../components/LoadingSpinner';
import { DimensionScanAPI } from '../lib/apiClient';
import { compressImage, validateImageFile } from '../lib/imageCompression';
import { MeasurementResult } from '../types/measurement';

export default function Home() {
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  const handleImageCapture = async (file: File) => {
    try {
      setError(null);
      setIsProcessing(true);
      setProgress(10);

      // Validar archivo
      const validation = validateImageFile(file);
      if (!validation.valid) {
        setError(validation.error || 'Archivo no válido');
        setIsProcessing(false);
        return;
      }

      setProgress(20);

      // Comprimir imagen
      const compressedFile = await compressImage(file);
      setProgress(30);

      // Enviar al backend
      console.log('Enviando imagen al backend...');
      const result: MeasurementResult = await DimensionScanAPI.analyzeImage(compressedFile);

      setProgress(100);

      // Guardar resultado en localStorage temporalmente
      localStorage.setItem('lastMeasurement', JSON.stringify(result));

      // Redirigir a página de resultados
      router.push(`/results`);

    } catch (error: any) {
      console.error('Error procesando imagen:', error);
      setError(
        error.response?.data?.message ||
        error.message ||
        'Error procesando imagen. Intenta de nuevo.'
      );
      setIsProcessing(false);
      setProgress(0);
    }
  };

  return (
    <main className="relative w-full h-screen">
      {!isProcessing ? (
        <CameraCapture onCapture={handleImageCapture} />
      ) : (
        <LoadingSpinner progress={progress} message="Analizando dimensiones..." />
      )}

      {error && (
        <div className="absolute top-4 left-4 right-4 bg-error text-white p-4 rounded-lg shadow-lg z-50">
          <p className="font-semibold">Error</p>
          <p className="text-sm">{error}</p>
          <button
            onClick={() => setError(null)}
            className="mt-2 text-sm underline"
          >
            Cerrar
          </button>
        </div>
      )}
    </main>
  );
}
