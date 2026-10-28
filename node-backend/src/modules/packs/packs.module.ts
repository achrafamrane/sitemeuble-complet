import { Module } from '@nestjs/common';
import { UploadModule } from '../upload/upload.module';
import { PacksService } from './packs.service';
import { PacksController } from './packs.controller';
import { PackProductsService } from './pack-products.service';
import { PackProductsController } from './pack-products.controller';

@Module({
  imports: [UploadModule],
  controllers: [PacksController, PackProductsController],
  providers: [PacksService, PackProductsService],
  exports: [PacksService, PackProductsService],
})
export class PacksModule {}
