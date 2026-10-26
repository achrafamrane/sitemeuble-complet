import { Module } from '@nestjs/common';
import { WilayasService } from './wilayas.service';
import { WilayasController } from './wilayas.controller';

@Module({
  controllers: [WilayasController],
  providers: [WilayasService],
  exports: [WilayasService],
})
export class WilayasModule {}
