import { Module } from '@nestjs/common';
import { DeliveryCompaniesService } from './delivery-companies.service';
import { DeliveryCompaniesController } from './delivery-companies.controller';

@Module({
  controllers: [DeliveryCompaniesController],
  providers: [DeliveryCompaniesService],
  exports: [DeliveryCompaniesService],
})
export class DeliveryCompaniesModule {}
