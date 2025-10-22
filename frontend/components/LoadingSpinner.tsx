interface LoadingSpinnerProps {
  progress?: number;
  message?: string;
}

export default function LoadingSpinner({ progress = 0, message = 'Cargando...' }: LoadingSpinnerProps) {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-dark text-white p-4">
      <div className="text-6xl mb-6">⏳</div>

      <div className="spinner mb-4"></div>

      <h2 className="text-xl font-semibold mb-2">{message}</h2>

      {progress > 0 && (
        <div className="w-full max-w-md mt-4">
          <div className="progress-bar">
            <div
              className="progress-bar-fill"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <p className="text-center text-sm text-gray-400 mt-2">{progress}%</p>
        </div>
      )}

      <p className="text-sm text-gray-400 mt-4 text-center max-w-md">
        Analizando imagen con IA de visión por computadora...
      </p>
    </div>
  );
}
