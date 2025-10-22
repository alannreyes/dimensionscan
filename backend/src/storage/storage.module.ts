import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Measurement } from './entities/measurement.entity';
import { MinioService } from './services/minio.service';
import { DatabaseService } from './services/database.service';
import { StorageController } from './storage.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Measurement])],
  controllers: [StorageController],
  providers: [MinioService, DatabaseService],
  exports: [MinioService, DatabaseService],
})
export class StorageModule {}
