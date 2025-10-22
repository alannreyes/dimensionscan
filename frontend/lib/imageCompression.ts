import imageCompression from 'browser-image-compression';

export interface CompressionOptions {
  maxSizeMB?: number;
  maxWidthOrHeight?: number;
  useWebWorker?: boolean;
  fileType?: string;
}

export async function compressImage(
  file: File,
  options: CompressionOptions = {},
): Promise<File> {
  const defaultOptions = {
    maxSizeMB: 2,              // Máximo 2MB
    maxWidthOrHeight: 1920,    // Máxima resolución
    useWebWorker: true,        // No bloquear UI
    fileType: 'image/jpeg',    // Convertir a JPEG
    ...options,
  };

  try {
    console.log('Comprimiendo imagen...');
    console.log('Tamaño original:', (file.size / 1024 / 1024).toFixed(2), 'MB');

    const compressedFile = await imageCompression(file, defaultOptions);

    console.log('Tamaño comprimido:', (compressedFile.size / 1024 / 1024).toFixed(2), 'MB');
    console.log('Reducción:', ((1 - compressedFile.size / file.size) * 100).toFixed(1), '%');

    return compressedFile;
  } catch (error) {
    console.error('Error comprimiendo imagen:', error);
    // Si falla la compresión, retornar archivo original
    return file;
  }
}

export function validateImageFile(file: File): { valid: boolean; error?: string } {
  // Validar tipo de archivo
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/heic'];
  if (!validTypes.includes(file.type)) {
    return {
      valid: false,
      error: 'Tipo de archivo no válido. Use JPEG, PNG, WebP o HEIC',
    };
  }

  // Validar tamaño (máximo 10MB antes de compresión)
  const maxSize = 10 * 1024 * 1024; // 10MB
  if (file.size > maxSize) {
    return {
      valid: false,
      error: 'Archivo demasiado grande. Máximo 10MB',
    };
  }

  return { valid: true };
}
