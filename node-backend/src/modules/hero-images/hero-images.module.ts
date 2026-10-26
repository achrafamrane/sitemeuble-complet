import { Module } from '@nestjs/common';
import { HeroImagesService } from './hero-images.service';
import { HeroImagesController } from './hero-images.controller';

@Module({
  controllers: [HeroImagesController],
  providers: [HeroImagesService],
  exports: [HeroImagesService],
})
export class HeroImagesModule {}
