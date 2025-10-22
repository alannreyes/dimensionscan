import { Module } from '@nestjs/common';
import { AnalysisController } from './analysis.controller';
import { VisionService } from './services/vision.service';
import { StorageModule } from '../storage/storage.module';
import { ProductModule } from '../product/product.module';

@Module({
  imports: [StorageModule, ProductModule],
  controllers: [AnalysisController],
  providers: [VisionService],
  exports: [VisionService],
})
export class AnalysisModule {}
