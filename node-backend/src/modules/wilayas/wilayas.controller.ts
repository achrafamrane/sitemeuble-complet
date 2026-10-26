import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { WilayasService } from './wilayas.service';

@ApiTags('Wilayas')
@Controller('api/wilayas')
export class WilayasController {
  constructor(private readonly wilayasService: WilayasService) {}

  @ApiOperation({ summary: 'Get all wilayas' })
  @Get()
  getAllWilayas() {
    return this.wilayasService.getAllWilayas();
  }

  @ApiOperation({ summary: 'Get all wilayas ordered by name' })
  @Get('ordered-by-name')
  getAllWilayasOrderedByName() {
    return this.wilayasService.getAllWilayasOrderedByName();
  }

  @ApiOperation({ summary: 'Get all regions' })
  @Get('regions')
  getAllRegions() {
    return this.wilayasService.getAllRegions();
  }

  @ApiOperation({ summary: 'Get wilayas count' })
  @Get('count')
  getWilayasCount() {
    return this.wilayasService.getWilayasCount();
  }

  @ApiOperation({ summary: 'Search wilayas by name' })
  @Get('search')
  searchWilayasByName(@Query('name') name: string) {
    return this.wilayasService.searchWilayasByName(name || '');
  }

  @ApiOperation({ summary: 'Get communes by wilaya code' })
  @Get(':code/communes')
  getCommunesByWilayaCode(@Param('code') code: string) {
    return this.wilayasService.getCommunesByWilayaCode(code);
  }

  @ApiOperation({ summary: 'Get wilaya by code' })
  @Get('code/:code')
  getWilayaByCode(@Param('code') code: string) {
    return this.wilayasService.getWilayaByCode(code);
  }

  @ApiOperation({ summary: 'Get wilaya by name' })
  @Get('name/:name')
  getWilayaByName(@Param('name') name: string) {
    return this.wilayasService.getWilayaByName(name);
  }

  @ApiOperation({ summary: 'Check if wilaya exists by code' })
  @Get('exists/code/:code')
  existsByCode(@Param('code') code: string) {
    return this.wilayasService.existsByCode(code);
  }

  @ApiOperation({ summary: 'Check if wilaya exists by name' })
  @Get('exists/name/:name')
  existsByName(@Param('name') name: string) {
    return this.wilayasService.existsByName(name);
  }

  @ApiOperation({ summary: 'Get wilayas by region' })
  @Get('region/:region')
  getWilayasByRegion(@Param('region') region: string) {
    return this.wilayasService.getWilayasByRegion(region);
  }

  @ApiOperation({ summary: 'Get wilayas count by region' })
  @Get('region/:region/count')
  getWilayasCountByRegion(@Param('region') region: string) {
    return this.wilayasService.getWilayasCountByRegion(region);
  }

  @ApiOperation({ summary: 'Get wilaya by code and region' })
  @Get('code/:code/region/:region')
  getWilayaByCodeAndRegion(
    @Param('code') code: string,
    @Param('region') region: string,
  ) {
    return this.wilayasService.getWilayaByCodeAndRegion(code, region);
  }

  @ApiOperation({ summary: 'Get wilaya by name and region' })
  @Get('name/:name/region/:region')
  getWilayaByNameAndRegion(
    @Param('name') name: string,
    @Param('region') region: string,
  ) {
    return this.wilayasService.getWilayaByNameAndRegion(name, region);
  }

  @ApiOperation({ summary: 'Test endpoint' })
  @Get('test')
  async testWilayas() {
    const count = await this.wilayasService.getWilayasCount();
    const wilayas = await this.wilayasService.getAllWilayas();
    const regions = await this.wilayasService.getAllRegions();
    return {
      success: true,
      count,
      wilayasCount: wilayas.length,
      regions,
      message: 'Wilayas system is working correctly',
      firstWilaya: wilayas[0] || null,
    };
  }

  @ApiOperation({ summary: 'Get wilaya by ID' })
  @Get(':id')
  getWilayaById(@Param('id') id: string) {
    return this.wilayasService.getWilayaById(id);
  }

  @ApiOperation({ summary: 'Create wilaya' })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  createWilaya(@Body() data: any) {
    return this.wilayasService.createWilaya(data);
  }

  @ApiOperation({ summary: 'Update wilaya' })
  @Put(':id')
  updateWilaya(@Param('id') id: string, @Body() data: any) {
    return this.wilayasService.updateWilaya(id, data);
  }

  @ApiOperation({ summary: 'Delete wilaya' })
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteWilaya(@Param('id') id: string) {
    return this.wilayasService.deleteWilaya(id);
  }
}
