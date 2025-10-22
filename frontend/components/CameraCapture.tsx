'use client';

import { useRef, useEffect, useState } from 'react';

interface CameraCaptureProps {
  onCapture: (file: File) => void;
}

export default function CameraCapture({ onCapture }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState(false);
  const [isRequesting, setIsRequesting] = useState(false);

  useEffect(() => {
    startCamera();

    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    try {
      setIsRequesting(true);
      console.log('🎥 Iniciando solicitud de cámara...');
      console.log('🌐 URL actual:', window.location.href);
      console.log('🔒 Contexto seguro (isSecureContext):', window.isSecureContext);

      // Verificar si getUserMedia está disponible
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('UNSUPPORTED_BROWSER');
      }

      // Verificar contexto seguro
      if (!window.isSecureContext && !window.location.hostname.match(/^(localhost|127\.0\.0\.1)$/)) {
        throw new Error('INSECURE_CONTEXT');
      }

      // Timeout de 15 segundos para solicitud de permiso
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('TIMEOUT')), 15000);
      });

      const cameraPromise = navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' }, // Cámara trasera preferida
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
      });

      const mediaStream = await Promise.race([cameraPromise, timeoutPromise]) as MediaStream;

      console.log('✅ Acceso a cámara concedido');

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        setStream(mediaStream);
        setHasPermission(true);
      }
    } catch (err: any) {
      console.error('❌ Error accessing camera:', err);
      console.error('Error name:', err.name);
      console.error('Error message:', err.message);

      let errorMessage = 'No se pudo acceder a la cámara.';

      if (err.message === 'UNSUPPORTED_BROWSER') {
        errorMessage = '❌ Tu navegador no soporta acceso a la cámara. Usa Chrome, Firefox, Safari o Edge moderno.';
      } else if (err.message === 'INSECURE_CONTEXT') {
        const currentHost = window.location.hostname;
        errorMessage = `❌ Error de seguridad\n\n⚠️ Estás accediendo desde: ${currentHost}\n\n✅ SOLUCIÓN: Accede desde http://localhost:3020 (NO uses la IP del servidor)\n\nLos navegadores solo permiten acceso a cámara desde localhost o HTTPS.`;
      } else if (err.message === 'TIMEOUT') {
        errorMessage = '⏱️ Tiempo de espera agotado\n\nNo respondiste la solicitud de permiso a tiempo. Por favor:\n1. Haz clic en "Reintentar"\n2. Acepta el permiso cuando el navegador lo solicite\n3. Si no aparece la solicitud, verifica la configuración de tu navegador';
      } else if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        errorMessage = '❌ Permiso de cámara DENEGADO\n\n📱 Para permitir el acceso:\n1. Haz clic en el icono 🔒 o 📷 en la barra de direcciones\n2. Permite el acceso a la cámara\n3. Recarga la página';
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        errorMessage = '❌ No se encontró ninguna cámara\n\nVerifica que:\n• Tu cámara esté conectada\n• Los drivers estén instalados\n• Otra app no la esté usando';
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        errorMessage = '❌ La cámara está en uso por otra aplicación\n\nCierra aplicaciones que puedan estar usando la cámara:\n• Zoom, Skype, Teams\n• OBS Studio\n• Otras pestañas del navegador';
      } else if (err.name === 'OverconstrainedError') {
        errorMessage = '❌ Tu cámara no soporta la configuración solicitada\n\nIntentaremos con configuración básica...';

        // Reintentar con configuración más simple
        setTimeout(() => retryWithBasicConfig(), 2000);
        return;
      } else if (err.name === 'TypeError') {
        errorMessage = '❌ Error de seguridad\n\nDEBES acceder desde http://localhost:3020\n(NO uses la IP del servidor)';
      }

      setError(errorMessage);
    } finally {
      setIsRequesting(false);
    }
  };

  const retryWithBasicConfig = async () => {
    try {
      setError(null);
      setIsRequesting(true);
      console.log('🔄 Reintentando con configuración básica...');

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: true, // Configuración más simple
      });

      console.log('✅ Acceso a cámara concedido (configuración básica)');

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        setStream(mediaStream);
        setHasPermission(true);
      }
    } catch (err: any) {
      console.error('❌ Error en reintento:', err);
      setError('❌ No se pudo acceder a la cámara incluso con configuración básica');
    } finally {
      setIsRequesting(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
  };

  const captureImage = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;

    // Establecer dimensiones del canvas
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Dibujar frame actual del video en canvas
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Convertir canvas a blob
    canvas.toBlob((blob) => {
      if (!blob) return;

      // Crear archivo
      const file = new File([blob], `capture-${Date.now()}.jpg`, {
        type: 'image/jpeg',
      });

      onCapture(file);
    }, 'image/jpeg', 0.95);
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-dark text-white p-6">
        <div className="text-6xl mb-6">📷</div>
        <h2 className="text-2xl font-bold mb-4">Error de Cámara</h2>
        <div className="bg-gray-800 rounded-lg p-4 mb-6 max-w-md">
          <pre className="text-sm text-gray-300 whitespace-pre-wrap font-sans text-center">{error}</pre>
        </div>
        <div className="space-y-3 w-full max-w-md">
          <button
            onClick={startCamera}
            className="w-full bg-primary text-dark px-6 py-3 rounded-full font-semibold hover:bg-yellow-400 transition"
          >
            🔄 Reintentar
          </button>
          <details className="text-sm text-gray-400">
            <summary className="cursor-pointer hover:text-white">🔍 Información de debug</summary>
            <div className="mt-2 bg-gray-900 rounded p-3 text-xs">
              <p>• URL: {typeof window !== 'undefined' ? window.location.href : 'N/A'}</p>
              <p>• Host: {typeof window !== 'undefined' ? window.location.hostname : 'N/A'}</p>
              <p>• Protocolo: {typeof window !== 'undefined' ? window.location.protocol : 'N/A'}</p>
              <p>• Contexto seguro: {typeof window !== 'undefined' && window.isSecureContext ? '✅ Sí' : '❌ No'}</p>
              <p>• MediaDevices disponible: {typeof navigator !== 'undefined' && navigator.mediaDevices ? '✅ Sí' : '❌ No'}</p>
            </div>
          </details>
        </div>
      </div>
    );
  }

  if (!hasPermission) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-dark text-white">
        <div className="spinner mb-4"></div>
        <p>Solicitando acceso a la cámara...</p>
      </div>
    );
  }

  return (
    <div className="camera-container">
      {/* Video stream */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="camera-video"
      />

      {/* Canvas oculto para captura */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Overlay con guías */}
      <div className="absolute inset-0 flex flex-col items-center justify-between p-4 pointer-events-none">
        {/* Header */}
        <div className="w-full bg-gradient-to-b from-black/50 to-transparent p-4">
          <h1 className="text-white text-2xl font-bold text-center">
            📐 DimensionScan
          </h1>
        </div>

        {/* Guía de encuadre */}
        <div className="flex-1 flex items-center justify-center w-full max-w-md">
          <div className="border-2 border-dashed border-primary rounded-lg w-full aspect-video bg-black/20 backdrop-blur-sm p-4">
            <div className="text-white text-center space-y-2">
              <p className="text-lg font-semibold">📄 TIP:</p>
              <p className="text-sm">
                Coloca una hoja A4 <span className="text-primary font-bold">AMARILLA</span> junto
                al objeto para mayor precisión
              </p>
            </div>
          </div>
        </div>

        {/* Botón de captura */}
        <div className="pb-8 pointer-events-auto">
          <button
            onClick={captureImage}
            className="capture-button"
            aria-label="Capturar foto"
          >
            📸
          </button>
        </div>
      </div>
    </div>
  );
}
