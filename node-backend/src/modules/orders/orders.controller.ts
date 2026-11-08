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
  Req,
  BadRequestException,
} from '@nestjs/common';
import { Request, Response } from 'express';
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

  // --- Statistics Endpoints ---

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

  // --- Static & Prefixed Query Endpoints (MUST be before :id) ---

  @ApiOperation({ summary: 'Get orders by date range' })
  @Get('date-range')
  getOrdersByDateRange(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.ordersService.getOrdersByDateRange(startDate, endDate);
  }

  @ApiOperation({ summary: 'Get order by order number' })
  @Get('order-number/:orderNumber')
  getOrderByOrderNumber(@Param('orderNumber') orderNumber: string) {
    return this.ordersService.getOrderByOrderNumber(orderNumber);
  }

  @ApiOperation({ summary: 'Get orders by email and status' })
  @Get('email/:email/status/:status')
  getOrdersByEmailAndStatus(
    @Param('email') email: string,
    @Param('status') status: string,
  ) {
    return this.ordersService.getOrdersByEmailAndStatus(email, status);
  }

  @ApiOperation({ summary: 'Get orders by email with pagination' })
  @Get('email/:email')
  getOrdersByEmail(
    @Param('email') email: string,
    @Query('page') page = '0',
    @Query('size') size = '5',
  ) {
    return this.ordersService.getOrdersByEmail(
      email,
      parseInt(page, 10),
      parseInt(size, 10),
    );
  }

  @ApiOperation({ summary: 'Get orders by phone with pagination' })
  @Get('phone/:phone')
  getOrdersByPhone(
    @Param('phone') phone: string,
    @Query('page') page = '0',
    @Query('size') size = '5',
  ) {
    return this.ordersService.getOrdersByPhone(
      phone,
      parseInt(page, 10),
      parseInt(size, 10),
    );
  }

  @ApiOperation({ summary: 'Get orders by status' })
  @Get('status/:status')
  getOrdersByStatus(
    @Param('status') status: string,
    @Query('page') page = '0',
    @Query('size') size = '10',
  ) {
    return this.ordersService.getOrdersByStatus(
      status,
      parseInt(page, 10),
      parseInt(size, 10),
    );
  }

  @ApiOperation({ summary: 'Get orders count by status' })
  @Get('count/status/:status')
  async getCountByStatus(@Param('status') status: string) {
    return this.ordersService.getCountByStatus(status);
  }

  // --- Debug Endpoints ---

  @ApiOperation({ summary: 'Debug products list' })
  @Get('debug/products')
  debugProducts() {
    return { message: 'Debug endpoint - check console logs for product list' };
  }

  @ApiOperation({ summary: 'Debug phone numbers' })
  @Get('debug/phone-numbers')
  async debugPhoneNumbers() {
    const allOrders = await this.ordersService.getAllOrders(0, 1000);
    return {
      message: 'Check console for phone numbers debug info',
      count: allOrders.totalElements,
      orders: allOrders.content.map((o) => ({
        id: o.id,
        phone: o.deliveryTelephone,
        email: o.deliveryEmail,
      })),
    };
  }

  @ApiOperation({ summary: 'Test phone search' })
  @Get('debug/test-phone-search/:phone')
  async testPhoneSearch(@Param('phone') phone: string) {
    const result = await this.ordersService.getOrdersByPhone(phone, 0, 5);
    return {
      phone,
      totalElements: result.totalElements,
      orders: result.content.map((o) => ({
        id: o.id,
        phone: o.deliveryTelephone,
        email: o.deliveryEmail,
      })),
    };
  }

  // --- PDF Endpoints ---

  @ApiOperation({ summary: 'Download orders PDF by email' })
  @Get('pdf/email/:email')
  async downloadOrdersPdfByEmail(
    @Param('email') email: string,
    @Res() res: Response,
  ) {
    if (!email || !email.trim()) {
      throw new BadRequestException('Email parameter is required');
    }
    const orders = await this.ordersService.getOrdersByEmailList(email.trim());
    const pdfBuffer = await this.pdfService.generateOrdersPdf(
      orders,
      'email',
      email.trim(),
    );
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=commandes_${email.trim()}.pdf`,
    );
    res.send(pdfBuffer);
  }

  @ApiOperation({ summary: 'Download orders PDF by phone' })
  @Get('pdf/phone/:phone')
  async downloadOrdersPdfByPhone(
    @Param('phone') phone: string,
    @Res() res: Response,
  ) {
    const cleanPhone = (phone || '').replace(/\D/g, '');
    if (!cleanPhone) {
      throw new BadRequestException('Valid phone number parameter is required');
    }
    const orders = await this.ordersService.getOrdersByPhoneList(cleanPhone);
    const pdfBuffer = await this.pdfService.generateOrdersPdf(
      orders,
      'telephone',
      cleanPhone,
    );
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=commandes_${cleanPhone}.pdf`,
    );
    res.send(pdfBuffer);
  }

  @ApiOperation({ summary: 'Download single order PDF by order number' })
  @Get('pdf/order/:orderNumber')
  async downloadOrderPdfByNumber(
    @Param('orderNumber') orderNumber: string,
    @Res() res: Response,
  ) {
    const order = await this.ordersService.getOrderByOrderNumber(orderNumber);
    const pdfBuffer = await this.pdfService.generateOrderPdf(order);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=bon_de_commande_${orderNumber}.pdf`,
    );
    res.send(pdfBuffer);
  }

  @ApiOperation({ summary: 'Download orders PDF report' })
  @Get('pdf/report')
  async downloadOrdersReport(
    @Query('status') status: string,
    @Query('search') search: string,
    @Res() res: Response,
  ) {
    const pageData = await this.ordersService.getAllOrders(0, 1000, search, status);
    const pdfBuffer = await this.pdfService.generateOrdersPdf(
      pageData.content,
      status ? 'statut' : (search ? 'recherche' : 'général'),
      status || search || 'Toutes les commandes',
    );
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=rapport_commandes.pdf',
    );
    res.send(pdfBuffer);
  }

  @ApiOperation({ summary: 'Download single order PDF by ID' })
  @Get(':id/pdf')
  async downloadOrderPdfById(@Param('id') id: string, @Res() res: Response) {
    const order = await this.ordersService.getOrderById(id);
    const pdfBuffer = await this.pdfService.generateOrderPdf(order);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=bon_de_commande_${order.orderNumber || id}.pdf`,
    );
    res.send(pdfBuffer);
  }

  // --- Base CRUD & Param Wildcard Endpoints ---

  @ApiOperation({ summary: 'Get order by ID' })
  @Get(':id')
  getOrderById(@Param('id') id: string) {
    return this.ordersService.getOrderById(id);
  }

  @ApiOperation({ summary: 'Create new order' })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  createOrder(@Body() data: any, @Req() req: Request) {
    const rawIp =
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      req.socket?.remoteAddress ||
      '';
    const clientIp = rawIp.replace(/^::ffff:/, '');
    const userAgent = req.headers['user-agent'] || '';
    const fbp = (req as any).cookies?.['_fbp'] || data?.fbp;

    const rawPixelId =
      data?.pixelId ||
      data?.pixel ||
      data?.metaPixelId ||
      data?.facebookPixelId;

    const cleanPixelId =
      rawPixelId && /^\d{10,25}$/.test(String(rawPixelId).trim())
        ? String(rawPixelId).trim()
        : undefined;

    return this.ordersService.createOrder(data, {
      clientIp,
      userAgent,
      fbp,
      fbc: data?.fbc,
      fbclid: data?.fbclid,
      pixelId: cleanPixelId,
      eventSourceUrl: req.headers['referer'] || req.headers['origin'] || undefined,
    });
  }

  @ApiOperation({ summary: 'Update order status' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id/status')
  updateOrderStatus(
    @Param('id') id: string,
    @Query('status') queryStatus?: string,
    @Body('status') bodyStatus?: string,
  ) {
    const status = queryStatus || bodyStatus || '';
    return this.ordersService.updateOrderStatus(id, status);
  }

  @ApiOperation({ summary: 'Update delivery days' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id/delivery-days')
  updateOrderDeliveryDays(
    @Param('id') id: string,
    @Query('deliveryDays') queryDays?: string,
    @Body('deliveryDays') bodyDays?: string | number,
  ) {
    const days = queryDays
      ? parseInt(queryDays, 10)
      : typeof bodyDays === 'number'
        ? bodyDays
        : parseInt(bodyDays || '5', 10);
    return this.ordersService.updateOrderDeliveryDays(id, days);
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
}
