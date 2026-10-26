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
import { PacksService } from './packs.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Packs')
@Controller('api/packs')
export class PacksController {
  constructor(private readonly packsService: PacksService) {}

  @ApiOperation({ summary: 'Get all packs' })
  @Get()
  getAllPacks() {
    return this.packsService.getAllPacks();
  }

  @ApiOperation({ summary: 'Get packs paged' })
  @Get('page')
  getPacksPage(
    @Query('page') page = '0',
    @Query('size') size = '10',
  ) {
    return this.packsService.getPacksPage(parseInt(page, 10), parseInt(size, 10));
  }

  @ApiOperation({ summary: 'Get available packs' })
  @Get('available')
  getAvailablePacks() {
    return this.packsService.getAvailablePacks();
  }

  @ApiOperation({ summary: 'Get valid packs' })
  @Get('valid')
  getValidPacks() {
    return this.packsService.getValidPacks();
  }

  @ApiOperation({ summary: 'Get packs ordered by savings' })
  @Get('savings')
  getPacksOrderBySavings() {
    return this.packsService.getPacksOrderBySavings();
  }

  @ApiOperation({ summary: 'Search packs by name' })
  @Get('search')
  searchPacksByName(@Query('name') name: string) {
    return this.packsService.searchPacksByName(name || '');
  }

  @ApiOperation({ summary: 'Get pack by ID' })
  @Get(':id')
  getPackById(@Param('id') id: string) {
    return this.packsService.getPackById(id);
  }

  @ApiOperation({ summary: 'Create pack' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  createPack(@Body() data: any) {
    return this.packsService.createPack(data);
  }

  @ApiOperation({ summary: 'Update pack' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id')
  updatePack(@Param('id') id: string, @Body() data: any) {
    return this.packsService.updatePack(id, data);
  }

  @ApiOperation({ summary: 'Delete pack' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deletePack(@Param('id') id: string) {
    return this.packsService.deletePack(id);
  }

  @ApiOperation({ summary: 'Add product to pack' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post(':id/products/:productId')
  addProductToPack(
    @Param('id') id: string,
    @Param('productId') productId: string,
    @Query('quantity') quantity = '1',
  ) {
    return this.packsService.addProductToPack(id, productId, parseInt(quantity, 10));
  }

  @ApiOperation({ summary: 'Remove product from pack' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete(':id/products/:productId')
  removeProductFromPack(
    @Param('id') id: string,
    @Param('productId') productId: string,
  ) {
    return this.packsService.removeProductFromPack(id, productId);
  }

  @ApiOperation({ summary: 'Toggle pack availability' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id/toggle')
  togglePackAvailability(@Param('id') id: string) {
    return this.packsService.togglePackAvailability(id);
  }
}
