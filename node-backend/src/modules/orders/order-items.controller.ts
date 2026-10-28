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
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OrderItemsService } from './order-items.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Order Items')
@Controller('api/order-items')
export class OrderItemsController {
  constructor(private readonly orderItemsService: OrderItemsService) {}

  @ApiOperation({ summary: 'Get all order items' })
  @Get()
  getAll() {
    return this.orderItemsService.getAll();
  }

  @ApiOperation({ summary: 'Get top selling products' })
  @Get('top-selling')
  getTopSelling(@Query('limit') limit = '5') {
    return this.orderItemsService.getTopSellingProducts(parseInt(limit, 10));
  }

  @ApiOperation({ summary: 'Get top selling packs' })
  @Get('top-selling-packs')
  getTopSellingPacks(@Query('limit') limit = '5') {
    return this.orderItemsService.getTopSellingPacks(parseInt(limit, 10));
  }

  @ApiOperation({ summary: 'Get order items by order ID' })
  @Get('order/:orderId')
  getByOrderId(@Param('orderId') orderId: string) {
    return this.orderItemsService.getByOrderId(orderId);
  }

  @ApiOperation({ summary: 'Get order items by order ID with details' })
  @Get('order/:orderId/with-details')
  getByOrderIdWithDetails(@Param('orderId') orderId: string) {
    return this.orderItemsService.getByOrderIdWithDetails(orderId);
  }

  @ApiOperation({ summary: 'Get order items by product ID' })
  @Get('product/:productId')
  getByProductId(@Param('productId') productId: string) {
    return this.orderItemsService.getByProductId(productId);
  }

  @ApiOperation({ summary: 'Check if product is in order' })
  @Get('order/:orderId/product/:productId/exists')
  async isProductInOrder(
    @Param('orderId') orderId: string,
    @Param('productId') productId: string,
  ) {
    const exists = await this.orderItemsService.isProductInOrder(orderId, productId);
    return { orderId, productId, exists };
  }

  @ApiOperation({ summary: 'Get count by order' })
  @Get('order/:orderId/count')
  async getCountByOrder(@Param('orderId') orderId: string) {
    const count = await this.orderItemsService.getCountByOrder(orderId);
    return { orderId, count, itemCount: count };
  }

  @ApiOperation({ summary: 'Get total quantity by product' })
  @Get('product/:productId/total-quantity')
  async getTotalQuantityByProduct(@Param('productId') productId: string) {
    const totalQuantity = await this.orderItemsService.getTotalQuantityByProduct(productId);
    return { productId, totalQuantity };
  }

  @ApiOperation({ summary: 'Get total value by order' })
  @Get('order/:orderId/total-value')
  async getTotalValueByOrder(@Param('orderId') orderId: string) {
    const totalValue = await this.orderItemsService.getTotalValueByOrder(orderId);
    return { orderId, totalValue };
  }

  @ApiOperation({ summary: 'Get total value by product' })
  @Get('product/:productId/total-value')
  async getTotalValueByProduct(@Param('productId') productId: string) {
    const totalValue = await this.orderItemsService.getTotalValueByProduct(productId);
    return { productId, totalValue };
  }

  @ApiOperation({ summary: 'Get order item by ID' })
  @Get(':id')
  getById(@Param('id') id: string) {
    return this.orderItemsService.getById(id);
  }

  @ApiOperation({ summary: 'Create order item' })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() data: any) {
    return this.orderItemsService.create(data);
  }

  @ApiOperation({ summary: 'Update quantity' })
  @Put(':id/quantity')
  updateQuantity(@Param('id') id: string, @Query('quantity') quantity: string) {
    return this.orderItemsService.updateQuantity(id, parseInt(quantity, 10));
  }

  @ApiOperation({ summary: 'Update unit price' })
  @Put(':id/unit-price')
  updateUnitPrice(@Param('id') id: string, @Query('unitPrice') unitPrice: string) {
    return this.orderItemsService.updateUnitPrice(id, parseFloat(unitPrice));
  }

  @ApiOperation({ summary: 'Update order item' })
  @Put(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.orderItemsService.update(id, data);
  }

  @ApiOperation({ summary: 'Delete all items from order' })
  @Delete('order/:orderId/all')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteAllFromOrder(@Param('orderId') orderId: string) {
    return this.orderItemsService.deleteAllFromOrder(orderId);
  }

  @ApiOperation({ summary: 'Delete product from order' })
  @Delete('order/:orderId/product/:productId')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteProductFromOrder(
    @Param('orderId') orderId: string,
    @Param('productId') productId: string,
  ) {
    return this.orderItemsService.deleteProductFromOrder(orderId, productId);
  }

  @ApiOperation({ summary: 'Delete order item' })
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@Param('id') id: string) {
    return this.orderItemsService.delete(id);
  }
}
