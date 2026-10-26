import { Module } from '@nestjs/common';
import { DeliveryPricesService } from './delivery-prices.service';
import { DeliveryPricesController } from './delivery-prices.controller';

@Module({
  controllers: [DeliveryPricesController],
  providers: [DeliveryPricesService],
  exports: [DeliveryPricesService],
})
export class DeliveryPricesModule {}
