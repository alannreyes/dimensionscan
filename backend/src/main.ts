import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug', 'verbose'],
  });

  // Habilitar CORS
  app.enableCors({
    origin: process.env.FRONTEND_URL || '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  // Validación global de DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Configuración de Swagger (Documentación API)
  const config = new DocumentBuilder()
    .setTitle('DimensionScan API')
    .setDescription(
      'API para medición de dimensiones de objetos mediante IA de visión por computadora',
    )
    .setVersion('1.0')
    .addTag('analysis', 'Análisis de imágenes')
    .addTag('measurements', 'Gestión de mediciones')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3001;
  await app.listen(port);

  console.log(`
  ╔═══════════════════════════════════════════════════════════╗
  ║                                                           ║
  ║   📐 DimensionScan Backend API                           ║
  ║                                                           ║
  ║   🚀 Server running on: http://localhost:${port}         ║
  ║   📖 API Docs: http://localhost:${port}/api/docs         ║
  ║                                                           ║
  ║   Environment: ${process.env.NODE_ENV || 'development'}  ║
  ║                                                           ║
  ╚═══════════════════════════════════════════════════════════╝
  `);
}

bootstrap();
