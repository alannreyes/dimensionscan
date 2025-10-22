import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalysisModule } from './analysis/analysis.module';
import { StorageModule } from './storage/storage.module';
import { ProductModule } from './product/product.module';
import { Measurement } from './storage/entities/measurement.entity';
import configuration from './common/config/configuration';

@Module({
  imports: [
    // Configuración global
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),

    // TypeORM - PostgreSQL
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('database.host'),
        port: configService.get('database.port'),
        username: configService.get('database.username'),
        password: configService.get('database.password'),
        database: configService.get('database.database'),
        entities: [Measurement],
        synchronize: false, // IMPORTANTE: false en producción
        logging: configService.get('app.nodeEnv') === 'development',
      }),
      inject: [ConfigService],
    }),

    // Módulos de la aplicación
    AnalysisModule,
    StorageModule,
    ProductModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
