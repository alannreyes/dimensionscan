import { MeasurementResult } from '../types/measurement';
import Image from 'next/image';

interface ResultsCardProps {
  result: MeasurementResult;
}

export default function ResultsCard({ result }: ResultsCardProps) {
  const { dimensiones, confianza, producto, metadata, imageUrl } = result;

  // Calcular porcentajes relativos para las barras
  const maxDim = Math.max(dimensiones.largo, dimensiones.ancho, dimensiones.alto);
  const largoPercent = (dimensiones.largo / maxDim) * 100;
  const anchoPercent = (dimensiones.ancho / maxDim) * 100;
  const altoPercent = (dimensiones.alto / maxDim) * 100;

  // Color de confianza
  const getConfidenceColor = (percent: number) => {
    if (percent >= 80) return 'bg-success';
    if (percent >= 60) return 'bg-warning';
    return 'bg-error';
  };

  const confidenceColor = getConfidenceColor(confianza.porcentaje);

  return (
    <div className="space-y-4">
      {/* Imagen capturada */}
      <div className="card">
        <div className="relative w-full h-48 bg-gray-100 rounded-lg overflow-hidden">
          <img
            src={imageUrl}
            alt="Objeto medido"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Dimensiones */}
      <div className="card">
        <h2 className="text-lg font-bold mb-4 flex items-center">
          📦 Dimensiones Estimadas
        </h2>

        <div className="space-y-3">
          {/* Largo */}
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="font-semibold">Largo</span>
              <span className="text-primary font-bold">{dimensiones.largo.toFixed(2)} m</span>
            </div>
            <div className="progress-bar">
              <div
                className="h-full bg-success transition-all duration-500"
                style={{ width: `${largoPercent}%` }}
              ></div>
            </div>
          </div>

          {/* Ancho */}
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="font-semibold">Ancho</span>
              <span className="text-primary font-bold">{dimensiones.ancho.toFixed(2)} m</span>
            </div>
            <div className="progress-bar">
              <div
                className="h-full bg-success transition-all duration-500"
                style={{ width: `${anchoPercent}%` }}
              ></div>
            </div>
          </div>

          {/* Alto */}
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="font-semibold">Alto</span>
              <span className="text-primary font-bold">{dimensiones.alto.toFixed(2)} m</span>
            </div>
            <div className="progress-bar">
              <div
                className="h-full bg-success transition-all duration-500"
                style={{ width: `${altoPercent}%` }}
              ></div>
            </div>
          </div>
        </div>

        <hr className="my-4 border-gray-200" />

        {/* Volumen destacado */}
        <div className="text-center py-4 bg-gradient-to-r from-primary/10 to-primary/5 rounded-lg">
          <p className="text-sm text-gray-600 mb-1">📊 Volumen Total</p>
          <p className="text-4xl font-bold text-primary">
            {dimensiones.volumen.toFixed(4)} m³
          </p>
        </div>
      </div>

      {/* Confianza */}
      <div className="card">
        <h3 className="font-semibold mb-3 flex items-center">
          ✅ Nivel de Confianza
        </h3>

        <div className="flex items-center gap-3 mb-2">
          <div className="flex-1 progress-bar h-3">
            <div
              className={`h-full ${confidenceColor} transition-all duration-500`}
              style={{ width: `${confianza.porcentaje}%` }}
            ></div>
          </div>
          <span className="font-bold text-lg">{confianza.porcentaje}%</span>
        </div>

        <div className="text-sm space-y-1">
          <p className="text-gray-600">
            <span className="font-semibold">Método:</span>{' '}
            {confianza.metodoReferencia === 'a4_amarilla' && '📄 Referencia A4 Amarilla'}
            {confianza.metodoReferencia === 'producto' && '🏷️ Producto Reconocido'}
            {confianza.metodoReferencia === 'contexto' && '🌍 Contexto Ambiental'}
            {confianza.metodoReferencia === 'visual' && '👁️ Estimación Visual'}
          </p>
          <p className="text-gray-500 text-xs">{confianza.detalles}</p>
        </div>
      </div>

      {/* Información de producto (si existe) */}
      {producto.marca && (
        <div className="card bg-gradient-to-br from-primary/5 to-white">
          <h3 className="font-semibold mb-3 flex items-center">
            🏷️ Información del Producto
          </h3>

          <div className="space-y-2 text-sm">
            <div>
              <span className="text-gray-600">Marca:</span>{' '}
              <span className="font-semibold">{producto.marca}</span>
            </div>
            <div>
              <span className="text-gray-600">Modelo:</span>{' '}
              <span className="font-semibold">{producto.modelo}</span>
            </div>
            {producto.volumenPublicado && (
              <div className="flex items-center gap-2 mt-3 p-2 bg-success/10 rounded">
                <span className="text-success text-lg">✓</span>
                <div>
                  <p className="text-xs text-gray-600">Volumen Publicado</p>
                  <p className="font-bold text-success">
                    {Number(producto.volumenPublicado).toFixed(4)} m³
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Metadata */}
      <div className="card bg-gray-50">
        <h4 className="text-xs font-semibold text-gray-500 mb-2">Metadata del Análisis</h4>
        <div className="flex justify-between text-xs text-gray-600">
          <div>
            <p>Tiempo de procesamiento</p>
            <p className="font-semibold">{(metadata.tiempoProcesamiento / 1000).toFixed(2)}s</p>
          </div>
          <div>
            <p>Tokens usados</p>
            <p className="font-semibold">{metadata.tokensUsados}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
