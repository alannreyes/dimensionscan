export default () => ({
  app: {
    nodeEnv: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT, 10) || 3001,
    maxImageSizeMB: parseInt(process.env.MAX_IMAGE_SIZE_MB, 10) || 10,
    imageRetentionDays: parseInt(process.env.IMAGE_RETENTION_DAYS, 10) || 90,
  },
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 5432,
    username: process.env.DB_USERNAME || 'dimensionscan_user',
    password: process.env.DB_PASSWORD || 'password',
    database: process.env.DB_DATABASE || 'dimensionscan',
  },
  minio: {
    endpoint: process.env.MINIO_ENDPOINT || 'localhost',
    port: parseInt(process.env.MINIO_PORT, 10) || 9000,
    accessKey: process.env.MINIO_ACCESS_KEY || 'minio_admin',
    secretKey: process.env.MINIO_SECRET_KEY || 'minio_password',
    bucket: process.env.MINIO_BUCKET || 'measurements',
    useSSL: process.env.MINIO_USE_SSL === 'true',
    presignedUrlExpires:
      parseInt(process.env.PRESIGNED_URL_EXPIRES_SECONDS, 10) || 604800, // 7 días
  },
  gemini: {
    apiKey: process.env.GEMINI_API_KEY || '',
    model: process.env.GEMINI_MODEL || 'gemini-1.5-pro',
  },
});
