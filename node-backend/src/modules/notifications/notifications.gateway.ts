import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: (origin: string, callback: (err: Error | null, allow?: boolean) => void) => {
      callback(null, true);
    },
    credentials: true,
  },
  path: '/socket.io',
})
export class NotificationsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(NotificationsGateway.name);

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  notifyNewOrder(data: any) {
    this.logger.log(`Broadcasting new order notification: ${data.orderNumber}`);
    if (this.server) {
      this.server.emit('/topic/orders', data);
      this.server.emit('new_order', data);
    }
  }

  notifyOrderStatusUpdate(data: any) {
    this.logger.log(`Broadcasting order status update: ${data.orderNumber}`);
    if (this.server) {
      this.server.emit('/topic/orders', data);
      this.server.emit('order_updated', data);
    }
  }
}
