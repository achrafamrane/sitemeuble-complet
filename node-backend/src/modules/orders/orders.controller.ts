import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  Res,
} from '@nestjs/common';
import { Response } from 'express';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { PdfService } from '../pdf/pdf.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Orders')
@Controller('api/orders')
export class OrdersController {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly pdfService: PdfService,
  ) {}


  @ApiOperation({ summary: 'Get all orders paged' })
  @Get()
  getAllOrders(
    @Query('page') page = '0',
    @Query('size') size = '10',
    @Query('search') search?: string,
    @Query('status') status?: string,
  ) {
    return this.ordersService.getAllOrders(
      parseInt(page, 10),
      parseInt(size, 10),
      search,
      status,
    );
  }

  @ApiOperation({ summary: 'Get today orders statistics' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('statistics/today')
  getTodayStatistics() {
    return this.ordersService.getTodayStatistics();
  }

  @ApiOperation({ summary: 'Get month orders statistics' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('statistics/month')
  getMonthStatistics() {
    return this.ordersService.getMonthStatistics();
  }

  @ApiOperation({ summary: 'Get year orders statistics' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('statistics/year')
  getYearStatistics() {
    return this.ordersService.getYearStatistics();
  }

  @ApiOperation({ summary: 'Get monthly sales statistics' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('statistics/monthly-sales')
  getMonthlySales(@Query('monthsCount') monthsCount = '6') {
    return this.ordersService.getMonthlySales(parseInt(monthsCount, 10));
  }

  @ApiOperation({ summary: 'Get deliveries by region' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('statistics/deliveries-by-region')
  getDeliveriesByRegion() {
    return this.ordersService.getDeliveriesByRegion();
  }

  @ApiOperation({ summary: 'Get weekly orders statistics' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('statistics/weekly-orders')
  getWeeklyOrdersStatistics() {
    return this.ordersService.getWeeklyOrdersStatistics();
  }

  @ApiOperation({ summary: 'Get confirmed orders by wilaya' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('statistics/confirmed-by-wilaya')
  getConfirmedOrdersByWilaya() {
    return this.ordersService.getConfirmedOrdersByWilaya();
  }

  @ApiOperation({ summary: 'Get order by order number' })
  @Get('order-number/:orderNumber')
  getOrderByOrderNumber(@Param('orderNumber') orderNumber: string) {
    return this.ordersService.getOrderByOrderNumber(orderNumber);
  }

  @ApiOperation({ summary: 'Get orders by email' })
  @Get('email/:email')
  getOrdersByEmail(@Param('email') email: string) {
    return this.ordersService.getOrdersByEmail(email);
  }

  @ApiOperation({ summary: 'Get orders by phone' })
  @Get('phone/:phone')
  getOrdersByPhone(@Param('phone') phone: string) {
    return this.ordersService.getOrdersByPhone(phone);
  }

  @ApiOperation({ summary: 'Get orders by status' })
  @Get('status/:status')
  getOrdersByStatus(
    @Param('status') status: string,
    @Query('page') page = '0',
    @Query('size') size = '10',
  ) {
    return this.ordersService.getOrdersByStatus(status, parseInt(page, 10), parseInt(size, 10));
  }

  @ApiOperation({ summary: 'Get orders count by status' })
  @Get('count/status/:status')
  async getCountByStatus(@Param('status') status: string) {
    return this.ordersService.getCountByStatus(status);
  }

  @ApiOperation({ summary: 'Get order by ID' })
  @Get(':id')
  getOrderById(@Param('id') id: string) {
    return this.ordersService.getOrderById(id);
  }

  @ApiOperation({ summary: 'Create new order' })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  createOrder(@Body() data: any) {
    return this.ordersService.createOrder(data);
  }

  @ApiOperation({ summary: 'Update order status' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id/status')
  updateOrderStatus(
    @Param('id') id: string,
    @Query('status') status: string,
  ) {
    return this.ordersService.updateOrderStatus(id, status);
  }

  @ApiOperation({ summary: 'Update delivery days' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id/delivery-days')
  updateOrderDeliveryDays(
    @Param('id') id: string,
    @Query('deliveryDays') deliveryDays: string,
  ) {
    return this.ordersService.updateOrderDeliveryDays(id, parseInt(deliveryDays, 10));
  }

  @ApiOperation({ summary: 'Update order details' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id')
  updateOrder(@Param('id') id: string, @Body() data: any) {
    return this.ordersService.updateOrder(id, data);
  }

  @ApiOperation({ summary: 'Delete order' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteOrder(@Param('id') id: string) {
    return this.ordersService.deleteOrder(id);
  }

  @ApiOperation({ summary: 'Download orders PDF by email' })
  @Get('pdf/email/:email')
  async downloadOrdersPdfByEmail(@Param('email') email: string, @Res() res: Response) {
    const orders = await this.ordersService.getOrdersByEmail(email);
    const pdfBuffer = await this.pdfService.generateOrdersPdf(orders, 'email', email);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=commandes_${email}.pdf`);
    res.send(pdfBuffer);
  }

  @ApiOperation({ summary: 'Download orders PDF by phone' })
  @Get('pdf/phone/:phone')
  async downloadOrdersPdfByPhone(@Param('phone') phone: string, @Res() res: Response) {
    const orders = await this.ordersService.getOrdersByPhone(phone);
    const pdfBuffer = await this.pdfService.generateOrdersPdf(orders, 'telephone', phone);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=commandes_${phone}.pdf`);
    res.send(pdfBuffer);
  }
}

