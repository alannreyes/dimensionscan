import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Minio from 'minio';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class MinioService {
  private readonly logger = new Logger(MinioService.name);
  private minioClient: Minio.Client;
  private bucket: string;
  private presignedUrlExpires: number;

  constructor(private configService: ConfigService) {
    const endpoint = this.configService.get<string>('minio.endpoint');
    const port = this.configService.get<number>('minio.port');
    const accessKey = this.configService.get<string>('minio.accessKey');
    const secretKey = this.configService.get<string>('minio.secretKey');
    const useSSL = this.configService.get<boolean>('minio.useSSL');
    this.bucket = this.configService.get<string>('minio.bucket');
    this.presignedUrlExpires = this.configService.get<number>(
      'minio.presignedUrlExpires',
    );

    this.minioClient = new Minio.Client({
      endPoint: endpoint,
      port: port,
      useSSL: useSSL,
      accessKey: accessKey,
      secretKey: secretKey,
    });

    this.logger.log(`MinIO Client inicializado: ${endpoint}:${port}/${this.bucket}`);
    this.initializeBucket();
  }

  private async initializeBucket() {
    try {
      const exists = await this.minioClient.bucketExists(this.bucket);
      if (!exists) {
        await this.minioClient.makeBucket(this.bucket, 'us-east-1');
        this.logger.log(`Bucket '${this.bucket}' creado`);
      } else {
        this.logger.log(`Bucket '${this.bucket}' ya existe`);
      }
    } catch (error) {
      this.logger.error(
        `Error inicializando bucket: ${error.message}`,
        error.stack,
      );
    }
  }

  async uploadImage(
    imageBuffer: Buffer,
    originalFilename: string,
    mimeType: string = 'image/jpeg',
  ): Promise<{ url: string; filename: string; size: number }> {
    try {
      // Generar nombre único
      const extension = this.getExtensionFromMimeType(mimeType);
      const uniqueFilename = `${uuidv4()}${extension}`;

      // Organizar por fecha (opcional)
      const date = new Date();
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const objectName = `${year}/${month}/${day}/${uniqueFilename}`;

      this.logger.log(`Subiendo imagen: ${objectName} (${imageBuffer.length} bytes)`);

      // Subir a MinIO
      await this.minioClient.putObject(
        this.bucket,
        objectName,
        imageBuffer,
        imageBuffer.length,
        {
          'Content-Type': mimeType,
          'X-Original-Filename': originalFilename,
        },
      );

      // Generar URL presigned
      const url = await this.minioClient.presignedGetObject(
        this.bucket,
        objectName,
        this.presignedUrlExpires,
      );

      this.logger.log(`Imagen subida exitosamente: ${objectName}`);

      return {
        url: url,
        filename: objectName,
        size: imageBuffer.length,
      };
    } catch (error) {
      this.logger.error(
        `Error subiendo imagen a MinIO: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async deleteImage(objectName: string): Promise<void> {
    try {
      await this.minioClient.removeObject(this.bucket, objectName);
      this.logger.log(`Imagen eliminada: ${objectName}`);
    } catch (error) {
      this.logger.error(
        `Error eliminando imagen: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async getImageUrl(objectName: string): Promise<string> {
    try {
      const url = await this.minioClient.presignedGetObject(
        this.bucket,
        objectName,
        this.presignedUrlExpires,
      );
      return url;
    } catch (error) {
      this.logger.error(`Error obteniendo URL: ${error.message}`);
      throw error;
    }
  }

  private getExtensionFromMimeType(mimeType: string): string {
    const mimeMap = {
      'image/jpeg': '.jpg',
      'image/jpg': '.jpg',
      'image/png': '.png',
      'image/webp': '.webp',
      'image/heic': '.heic',
    };

    return mimeMap[mimeType] || '.jpg';
  }
}
