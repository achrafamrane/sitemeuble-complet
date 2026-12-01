import { Module } from '@nestjs/common';
import { MetaPixelsService } from './meta-pixels.service';
import { MetaPixelsController } from './meta-pixels.controller';

@Module({
  controllers: [MetaPixelsController],
  providers: [MetaPixelsService],
  exports: [MetaPixelsService],
})
export class MetaPixelsModule {}
