'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MeasurementResult } from '../../types/measurement';
import ResultsCard from '../../components/ResultsCard';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function ResultsPage() {
  const router = useRouter();
  const [result, setResult] = useState<MeasurementResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Cargar resultado desde localStorage
    const savedResult = localStorage.getItem('lastMeasurement');

    if (!savedResult) {
      // Si no hay resultado, volver al inicio
      router.push('/');
      return;
    }

    try {
      const parsedResult = JSON.parse(savedResult);
      setResult(parsedResult);
    } catch (error) {
      console.error('Error parsing result:', error);
      router.push('/');
    } finally {
      setLoading(false);
    }
  }, [router]);

  const handleNewMeasurement = () => {
    localStorage.removeItem('lastMeasurement');
    router.push('/');
  };

  const handleDownload = () => {
    if (!result) return;

    const dataStr = JSON.stringify(result, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);

    const exportFileDefaultName = `measurement-${result.id}.json`;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  if (loading) {
    return <LoadingSpinner message="Cargando resultados..." />;
  }

  if (!result) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>No hay resultados disponibles</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-dark text-white p-4 shadow-lg">
        <div className="flex items-center">
          <button
            onClick={handleNewMeasurement}
            className="text-2xl mr-3"
            aria-label="Volver"
          >
            ←
          </button>
          <h1 className="text-xl font-bold">Resultados</h1>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-2xl mx-auto p-4 pb-24">
        <ResultsCard result={result} />
      </div>

      {/* Action Buttons */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-lg">
        <div className="max-w-2xl mx-auto flex gap-3">
          <button
            onClick={handleNewMeasurement}
            className="flex-1 bg-primary text-dark font-semibold py-3 px-6 rounded-full hover:bg-primary-dark transition-colors"
          >
            📸 Medir Otro
          </button>
          <button
            onClick={handleDownload}
            className="flex-1 bg-white text-dark font-semibold py-3 px-6 rounded-full border-2 border-gray-300 hover:border-primary transition-colors"
          >
            💾 Descargar
          </button>
        </div>
      </div>
    </div>
  );
}
