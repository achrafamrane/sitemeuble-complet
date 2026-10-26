import {
  Controller,
  Get,
  Put,
  Delete,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';

@ApiTags('Notifications')
@Controller('api/notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @ApiOperation({ summary: 'Get all notifications paged' })
  @Get()
  getAllNotifications(
    @Query('page') page = '0',
    @Query('size') size = '50',
  ) {
    return this.notificationsService.getAllNotifications(parseInt(page, 10), parseInt(size, 10));
  }

  @ApiOperation({ summary: 'Get all notifications list' })
  @Get('all')
  getAll() {
    return this.notificationsService.getAll();
  }

  @ApiOperation({ summary: 'Get notifications by type' })
  @Get('type/:type')
  getByType(
    @Param('type') type: string,
    @Query('page') page = '0',
    @Query('size') size = '50',
  ) {
    return this.notificationsService.getByType(type, parseInt(page, 10), parseInt(size, 10));
  }

  @ApiOperation({ summary: 'Get unread notifications' })
  @Get('unread')
  getUnreadNotifications(
    @Query('page') page = '0',
    @Query('size') size = '50',
  ) {
    return this.notificationsService.getUnreadNotifications(parseInt(page, 10), parseInt(size, 10));
  }

  @ApiOperation({ summary: 'Get unread notifications count' })
  @Get('unread/count')
  async getUnreadCount() {
    const unreadCount = await this.notificationsService.getUnreadCount();
    return { unreadCount, count: unreadCount, success: true };
  }

  @ApiOperation({ summary: 'Mark notification as read' })
  @Put(':id/read')
  async markAsRead(@Param('id') id: string) {
    await this.notificationsService.markAsRead(id);
    return { success: true };
  }

  @ApiOperation({ summary: 'Mark all notifications as read' })
  @Put('read-all')
  markAllAsRead() {
    return this.notificationsService.markAllAsRead();
  }

  @ApiOperation({ summary: 'Delete notification' })
  @Delete(':id')
  async deleteNotification(@Param('id') id: string) {
    await this.notificationsService.deleteNotification(id);
    return { success: true, message: 'Notification supprimée avec succès' };
  }
}
