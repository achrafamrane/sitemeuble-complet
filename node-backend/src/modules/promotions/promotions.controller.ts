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
import { PromotionsService } from './promotions.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Promotions')
@Controller('api/promotions')
export class PromotionsController {
  constructor(private readonly promotionsService: PromotionsService) {}

  @ApiOperation({ summary: 'Get all promotions' })
  @Get()
  getAll() {
    return this.promotionsService.getAll();
  }

  @ApiOperation({ summary: 'Get active promotions' })
  @Get('active')
  getActive() {
    return this.promotionsService.getActive();
  }

  @ApiOperation({ summary: 'Get active promotions count' })
  @Get('active/count')
  async getActiveCount() {
    return this.promotionsService.getActiveCount();
  }

  @ApiOperation({ summary: 'Get expired promotions' })
  @Get('expired')
  getExpired() {
    return this.promotionsService.getExpired();
  }

  @ApiOperation({ summary: 'Get promotion by code' })
  @Get('code/:code')
  getByCode(@Param('code') code: string) {
    return this.promotionsService.getByCode(code);
  }

  @ApiOperation({ summary: 'Get active promotion by code' })
  @Get('active/code/:code')
  getActiveByCode(@Param('code') code: string) {
    return this.promotionsService.getActiveByCode(code);
  }

  @ApiOperation({ summary: 'Get promotions by type' })
  @Get('type/:type')
  getByType(@Param('type') type: string) {
    return this.promotionsService.getByType(type);
  }

  @ApiOperation({ summary: 'Get promotions by scope' })
  @Get('scope/:scope')
  getByScope(@Param('scope') scope: string) {
    return this.promotionsService.getByScope(scope);
  }

  @ApiOperation({ summary: 'Validate promo code' })
  @Post('validate')
  validateCode(@Body() body: { code: string; orderAmount: number }) {
    return this.promotionsService.validateCode(body.code, body.orderAmount || 0);
  }

  @ApiOperation({ summary: 'Calculate discount' })
  @Post('calculate-discount')
  calculateDiscount(@Body() body: { code: string; orderAmount: number }) {
    return this.promotionsService.calculateDiscount(body.code, body.orderAmount || 0);
  }

  @ApiOperation({ summary: 'Get promotion by ID' })
  @Get(':id')
  getById(@Param('id') id: string) {
    return this.promotionsService.getById(id);
  }

  @ApiOperation({ summary: 'Create promotion' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() data: any) {
    return this.promotionsService.create(data);
  }

  @ApiOperation({ summary: 'Create promotion with scope' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('create-with-scope')
  @HttpCode(HttpStatus.CREATED)
  createWithScope(@Body() data: any) {
    return this.promotionsService.create(data);
  }

  @ApiOperation({ summary: 'Toggle promotion active status' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id/toggle')
  toggle(@Param('id') id: string) {
    return this.promotionsService.toggle(id);
  }

  @ApiOperation({ summary: 'Update promotion' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.promotionsService.update(id, data);
  }

  @ApiOperation({ summary: 'Delete promotion' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@Param('id') id: string) {
    return this.promotionsService.delete(id);
  }
}
