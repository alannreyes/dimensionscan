import { Module, forwardRef } from '@nestjs/common';
import { ProductSearchService } from './services/product-search.service';
import { ScrapingService } from './services/scraping.service';
import { AnalysisModule } from '../analysis/analysis.module';

@Module({
  imports: [forwardRef(() => AnalysisModule)],
  providers: [ProductSearchService, ScrapingService],
  exports: [ProductSearchService, ScrapingService],
})
export class ProductModule {}
