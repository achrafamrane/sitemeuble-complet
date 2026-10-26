import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ProductColorsService } from './product-colors.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Product Colors')
@Controller('api/product-colors')
export class ProductColorsController {
  constructor(private readonly productColorsService: ProductColorsService) {}

  @ApiOperation({ summary: 'Get all product colors' })
  @Get()
  getAll() {
    return this.productColorsService.getAll();
  }

  @ApiOperation({ summary: 'Get colors for product' })
  @Get('product/:productId')
  getByProductId(@Param('productId') productId: string) {
    return this.productColorsService.getByProductId(productId);
  }

  @ApiOperation({ summary: 'Get color count for product' })
  @Get('product/:productId/count')
  async countByProductId(@Param('productId') productId: string) {
    const count = await this.productColorsService.countByProductId(productId);
    return { productId: Number(productId), colorCount: count, count };
  }

  @ApiOperation({ summary: 'Get color by ID' })
  @Get(':id')
  getById(@Param('id') id: string) {
    return this.productColorsService.getById(id);
  }

  @ApiOperation({ summary: 'Create product color' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() data: any) {
    return this.productColorsService.create(data);
  }

  @ApiOperation({ summary: 'Update product color' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.productColorsService.update(id, data);
  }

  @ApiOperation({ summary: 'Delete product color' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@Param('id') id: string) {
    return this.productColorsService.delete(id);
  }

  @ApiOperation({ summary: 'Delete all colors for product' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete('product/:productId')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteByProductId(@Param('productId') productId: string) {
    return this.productColorsService.deleteByProductId(productId);
  }
}
