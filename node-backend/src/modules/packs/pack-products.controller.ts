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
import { PackProductsService } from './pack-products.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Pack Products')
@Controller('api/pack-products')
export class PackProductsController {
  constructor(private readonly packProductsService: PackProductsService) {}

  @ApiOperation({ summary: 'Get all pack products' })
  @Get()
  getAllPackProducts() {
    return this.packProductsService.getAllPackProducts();
  }

  @ApiOperation({ summary: 'Get products by pack ID' })
  @Get('pack/:packId')
  getProductsByPackId(@Param('packId') packId: string) {
    return this.packProductsService.getProductsByPackId(packId);
  }

  @ApiOperation({ summary: 'Get products by pack ID with details' })
  @Get('pack/:packId/with-details')
  getProductsByPackIdWithDetails(@Param('packId') packId: string) {
    return this.packProductsService.getProductsByPackIdWithDetails(packId);
  }

  @ApiOperation({ summary: 'Get packs by product ID' })
  @Get('product/:productId')
  getPacksByProductId(@Param('productId') productId: string) {
    return this.packProductsService.getPacksByProductId(productId);
  }

  @ApiOperation({ summary: 'Get packs by product ID with details' })
  @Get('product/:productId/with-details')
  getPacksByProductIdWithDetails(@Param('productId') productId: string) {
    return this.packProductsService.getPacksByProductIdWithDetails(productId);
  }

  @ApiOperation({ summary: 'Check if product is in pack' })
  @Get('pack/:packId/product/:productId/exists')
  async isProductInPack(
    @Param('packId') packId: string,
    @Param('productId') productId: string,
  ) {
    const exists = await this.packProductsService.isProductInPack(packId, productId);
    return { packId, productId, exists };
  }

  @ApiOperation({ summary: 'Get product count in pack' })
  @Get('pack/:packId/count')
  async getProductCountInPack(@Param('packId') packId: string) {
    const productCount = await this.packProductsService.getProductCountInPack(packId);
    return { packId, productCount };
  }

  @ApiOperation({ summary: 'Get pack count for product' })
  @Get('product/:productId/count')
  async getPackCountForProduct(@Param('productId') productId: string) {
    const packCount = await this.packProductsService.getPackCountForProduct(productId);
    return { productId, packCount };
  }

  @ApiOperation({ summary: 'Get pack product by ID' })
  @Get(':id')
  getPackProductById(@Param('id') id: string) {
    return this.packProductsService.getPackProductById(id);
  }

  @ApiOperation({ summary: 'Create pack product' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  createPackProduct(@Body() data: any) {
    return this.packProductsService.createPackProduct(data);
  }

  @ApiOperation({ summary: 'Update pack product' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id')
  updatePackProduct(@Param('id') id: string, @Body() data: any) {
    return this.packProductsService.updatePackProduct(id, data);
  }

  @ApiOperation({ summary: 'Delete pack product' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deletePackProduct(@Param('id') id: string) {
    return this.packProductsService.deletePackProduct(id);
  }

  @ApiOperation({ summary: 'Delete all products from pack' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete('pack/:packId/all')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteAllProductsFromPack(@Param('packId') packId: string) {
    return this.packProductsService.deleteAllProductsFromPack(packId);
  }

  @ApiOperation({ summary: 'Delete specific product from pack' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete('pack/:packId/product/:productId')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteProductFromPack(
    @Param('packId') packId: string,
    @Param('productId') productId: string,
  ) {
    return this.packProductsService.deleteProductFromPack(packId, productId);
  }
}
