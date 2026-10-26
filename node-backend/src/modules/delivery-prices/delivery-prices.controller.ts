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
import { DeliveryPricesService } from './delivery-prices.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Delivery Prices')
@Controller('api/delivery-prices')
export class DeliveryPricesController {
  constructor(private readonly deliveryPricesService: DeliveryPricesService) {}

  @ApiOperation({ summary: 'Get active delivery prices' })
  @Get('active')
  getActive(
    @Query('page') page?: string,
    @Query('size') size?: string,
  ) {
    return this.deliveryPricesService.getActive(
      page !== undefined ? parseInt(page, 10) : undefined,
      size !== undefined ? parseInt(size, 10) : undefined,
    );
  }

  @ApiOperation({ summary: 'Get products without delivery prices' })
  @Get('products/without-prices')
  getProductsWithoutPrices() {
    return this.deliveryPricesService.getProductsWithoutDeliveryPrices();
  }

  @ApiOperation({ summary: 'Get packs without delivery prices' })
  @Get('packs/without-prices')
  getPacksWithoutPrices() {
    return this.deliveryPricesService.getPacksWithoutDeliveryPrices();
  }

  @ApiOperation({ summary: 'Get delivery price for product and wilaya' })
  @Get('product/:productId/wilaya/:wilayaId')
  getForProductAndWilaya(
    @Param('productId') productId: string,
    @Param('wilayaId') wilayaId: string,
  ) {
    return this.deliveryPricesService.getForProductAndWilaya(productId, wilayaId);
  }

  @ApiOperation({ summary: 'Get delivery price for product and region' })
  @Get('product/:productId/region/:region')
  getForProductAndRegion(
    @Param('productId') productId: string,
    @Param('region') region: string,
  ) {
    return this.deliveryPricesService.getForProductAndRegion(productId, region);
  }

  @ApiOperation({ summary: 'Get delivery price for pack and wilaya' })
  @Get('pack/:packId/wilaya/:wilayaId')
  getForPackAndWilaya(
    @Param('packId') packId: string,
    @Param('wilayaId') wilayaId: string,
  ) {
    return this.deliveryPricesService.getForPackAndWilaya(packId, wilayaId);
  }

  @ApiOperation({ summary: 'Get delivery price for pack and region' })
  @Get('pack/:packId/region/:region')
  getForPackAndRegion(
    @Param('packId') packId: string,
    @Param('region') region: string,
  ) {
    return this.deliveryPricesService.getForPackAndRegion(packId, region);
  }

  @ApiOperation({ summary: 'Get delivery prices for product' })
  @Get('product/:productId')
  getByProduct(@Param('productId') productId: string) {
    return this.deliveryPricesService.getByProduct(productId);
  }

  @ApiOperation({ summary: 'Get delivery prices for pack' })
  @Get('pack/:packId')
  getByPack(@Param('packId') packId: string) {
    return this.deliveryPricesService.getByPack(packId);
  }

  @ApiOperation({ summary: 'Get delivery prices for wilaya' })
  @Get('wilaya/:wilayaId')
  getByWilaya(@Param('wilayaId') wilayaId: string) {
    return this.deliveryPricesService.getByWilaya(wilayaId);
  }

  @ApiOperation({ summary: 'Get delivery prices for region' })
  @Get('region/:region')
  getByRegion(@Param('region') region: string) {
    return this.deliveryPricesService.getByRegion(region);
  }

  @ApiOperation({ summary: 'Get delivery price by ID' })
  @Get(':id')
  getById(@Param('id') id: string) {
    return this.deliveryPricesService.getById(id);
  }

  @ApiOperation({ summary: 'Create delivery price for product and wilaya' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('product/:productId/wilaya/:wilayaId')
  @HttpCode(HttpStatus.CREATED)
  createForProductAndWilaya(
    @Param('productId') productId: string,
    @Param('wilayaId') wilayaId: string,
    @Query('price') price?: string,
    @Query('estimationMinDays') minDays?: string,
    @Query('estimationMaxDays') maxDays?: string,
    @Body() body?: any,
  ) {
    const finalPrice = price !== undefined ? price : body?.price;
    const finalMin = minDays !== undefined ? minDays : body?.estimationMinDays;
    const finalMax = maxDays !== undefined ? maxDays : body?.estimationMaxDays;
    return this.deliveryPricesService.createForProductAndWilaya(
      productId,
      wilayaId,
      parseFloat(finalPrice),
      finalMin !== undefined ? parseInt(finalMin, 10) : undefined,
      finalMax !== undefined ? parseInt(finalMax, 10) : undefined,
    );
  }

  @ApiOperation({ summary: 'Create delivery price for product and region' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('product/:productId/region/:region')
  @HttpCode(HttpStatus.CREATED)
  createForProductAndRegion(
    @Param('productId') productId: string,
    @Param('region') region: string,
    @Query('price') price?: string,
    @Query('estimationMinDays') minDays?: string,
    @Query('estimationMaxDays') maxDays?: string,
    @Body() body?: any,
  ) {
    const finalPrice = price !== undefined ? price : body?.price;
    const finalMin = minDays !== undefined ? minDays : body?.estimationMinDays;
    const finalMax = maxDays !== undefined ? maxDays : body?.estimationMaxDays;
    return this.deliveryPricesService.createForProductAndRegion(
      productId,
      region,
      parseFloat(finalPrice),
      finalMin !== undefined ? parseInt(finalMin, 10) : undefined,
      finalMax !== undefined ? parseInt(finalMax, 10) : undefined,
    );
  }

  @ApiOperation({ summary: 'Create delivery price for pack and wilaya' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('pack/:packId/wilaya/:wilayaId')
  @HttpCode(HttpStatus.CREATED)
  createForPackAndWilaya(
    @Param('packId') packId: string,
    @Param('wilayaId') wilayaId: string,
    @Query('price') price?: string,
    @Query('estimationMinDays') minDays?: string,
    @Query('estimationMaxDays') maxDays?: string,
    @Body() body?: any,
  ) {
    const finalPrice = price !== undefined ? price : body?.price;
    const finalMin = minDays !== undefined ? minDays : body?.estimationMinDays;
    const finalMax = maxDays !== undefined ? maxDays : body?.estimationMaxDays;
    return this.deliveryPricesService.createForPackAndWilaya(
      packId,
      wilayaId,
      parseFloat(finalPrice),
      finalMin !== undefined ? parseInt(finalMin, 10) : undefined,
      finalMax !== undefined ? parseInt(finalMax, 10) : undefined,
    );
  }

  @ApiOperation({ summary: 'Create delivery price for pack and region' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('pack/:packId/region/:region')
  @HttpCode(HttpStatus.CREATED)
  createForPackAndRegion(
    @Param('packId') packId: string,
    @Param('region') region: string,
    @Query('price') price?: string,
    @Query('estimationMinDays') minDays?: string,
    @Query('estimationMaxDays') maxDays?: string,
    @Body() body?: any,
  ) {
    const finalPrice = price !== undefined ? price : body?.price;
    const finalMin = minDays !== undefined ? minDays : body?.estimationMinDays;
    const finalMax = maxDays !== undefined ? maxDays : body?.estimationMaxDays;
    return this.deliveryPricesService.createForPackAndRegion(
      packId,
      region,
      parseFloat(finalPrice),
      finalMin !== undefined ? parseInt(finalMin, 10) : undefined,
      finalMax !== undefined ? parseInt(finalMax, 10) : undefined,
    );
  }

  @ApiOperation({ summary: 'Calculate delivery cost (query params)' })
  @Post('calculate')
  async calculate(
    @Query('wilayaCode') wilayaCode: string,
    @Query('productIds') productIds: string | string[],
    @Query('packIds') packIds?: string | string[],
  ) {
    const pIds = Array.isArray(productIds) ? productIds : [productIds].filter(Boolean);
    const pkIds = packIds ? (Array.isArray(packIds) ? packIds : [packIds]) : [];

    const totalDeliveryCost = await this.deliveryPricesService.calculateCost(
      wilayaCode,
      pIds.map((id) => Number(id)),
      pkIds.map((id) => Number(id)),
    );

    return {
      wilayaCode,
      productIds: pIds.map(Number),
      packIds: pkIds.map(Number),
      totalDeliveryCost,
    };
  }

  @ApiOperation({ summary: 'Calculate delivery cost (body)' })
  @Post('calculate-body')
  async calculateBody(@Body() body: any) {
    const wilayaCode = body.wilayaCode;
    const pIds = (body.productIds || []).map((id: any) => Number(id));
    const pkIds = (body.packIds || []).map((id: any) => Number(id));

    const totalDeliveryCost = await this.deliveryPricesService.calculateCost(
      wilayaCode,
      pIds,
      pkIds,
    );

    return {
      wilayaCode,
      productIds: pIds,
      packIds: pkIds,
      totalDeliveryCost,
    };
  }

  @ApiOperation({ summary: 'Update delivery price' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id')
  updatePrice(
    @Param('id') id: string,
    @Query('price') price?: string,
    @Query('estimationMinDays') minDays?: string,
    @Query('estimationMaxDays') maxDays?: string,
    @Body() body?: any,
  ) {
    const finalPrice = price !== undefined ? price : body?.price;
    const finalMin = minDays !== undefined ? minDays : body?.estimationMinDays;
    const finalMax = maxDays !== undefined ? maxDays : body?.estimationMaxDays;
    return this.deliveryPricesService.updatePrice(
      id,
      parseFloat(finalPrice),
      finalMin !== undefined ? parseInt(finalMin, 10) : undefined,
      finalMax !== undefined ? parseInt(finalMax, 10) : undefined,
    );
  }

  @ApiOperation({ summary: 'Deactivate delivery price' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id/deactivate')
  deactivate(@Param('id') id: string) {
    return this.deliveryPricesService.deactivate(id);
  }

  @ApiOperation({ summary: 'Activate delivery price' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id/activate')
  activate(@Param('id') id: string) {
    return this.deliveryPricesService.activate(id);
  }

  @ApiOperation({ summary: 'Delete delivery price' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@Param('id') id: string) {
    return this.deliveryPricesService.delete(id);
  }
}
