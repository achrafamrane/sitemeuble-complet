import { Module } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { OrderItemsService } from './order-items.service';
import { OrderItemsController } from './order-items.controller';
import { NotificationsModule } from '../notifications/notifications.module';
import { PdfModule } from '../pdf/pdf.module';
import { WhatsAppModule } from '../whatsapp/whatsapp.module';
import { TrackingModule } from '../tracking/tracking.module';

@Module({
  imports: [NotificationsModule, PdfModule, WhatsAppModule, TrackingModule],
  controllers: [OrdersController, OrderItemsController],
  providers: [OrdersService, OrderItemsService],
  exports: [OrdersService, OrderItemsService],
})
export class OrdersModule {}

