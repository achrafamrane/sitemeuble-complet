import { Module } from '@nestjs/common';
import { UploadModule } from '../upload/upload.module';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { ProductImagesService } from './product-images.service';
import { ProductImagesController } from './product-images.controller';
import { ProductColorsService } from './product-colors.service';
import { ProductColorsController } from './product-colors.controller';

@Module({
  imports: [UploadModule],
  controllers: [
    ProductsController,
    ProductImagesController,
    ProductColorsController,
  ],
  providers: [
    ProductsService,
    ProductImagesService,
    ProductColorsService,
  ],
  exports: [
    ProductsService,
    ProductImagesService,
    ProductColorsService,
  ],
})
export class ProductsModule {}
