import { Module } from '@nestjs/common';
import { ClientServiceService } from './client-service.service';
import { ClientServiceController } from './client-service.controller';

@Module({
  controllers: [ClientServiceController],
  providers: [ClientServiceService],
  exports: [ClientServiceService],
})
export class ClientServiceModule {}
