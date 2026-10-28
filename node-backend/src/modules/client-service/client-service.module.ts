import { Module } from '@nestjs/common';
import { UploadModule } from '../upload/upload.module';
import { ClientServiceService } from './client-service.service';
import { ClientServiceController } from './client-service.controller';
import { SettingsController } from './settings.controller';

@Module({
  imports: [UploadModule],
  controllers: [ClientServiceController, SettingsController],
  providers: [ClientServiceService],
  exports: [ClientServiceService],
})
export class ClientServiceModule {}
