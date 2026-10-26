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
import { DeliveryCompaniesService } from './delivery-companies.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Delivery Companies')
@Controller('api/delivery-companies')
export class DeliveryCompaniesController {
  constructor(private readonly deliveryCompaniesService: DeliveryCompaniesService) {}

  @ApiOperation({ summary: 'Get all delivery companies' })
  @Get()
  getAll() {
    return this.deliveryCompaniesService.getAll();
  }

  @ApiOperation({ summary: 'Get active delivery companies' })
  @Get('active')
  getActive() {
    return this.deliveryCompaniesService.getActive();
  }

  @ApiOperation({ summary: 'Get inactive delivery companies' })
  @Get('inactive')
  getInactive() {
    return this.deliveryCompaniesService.getInactive();
  }

  @ApiOperation({ summary: 'Search delivery companies' })
  @Get('search')
  search(@Query('q') query: string) {
    return this.deliveryCompaniesService.search(query || '');
  }

  @ApiOperation({ summary: 'Search active delivery companies' })
  @Get('active/search')
  searchActive(@Query('q') query: string) {
    return this.deliveryCompaniesService.searchActive(query || '');
  }

  @ApiOperation({ summary: 'Get delivery companies by time range' })
  @Get('time-range')
  getTimeRange(
    @Query('minDays') minDays = '1',
    @Query('maxDays') maxDays = '30',
  ) {
    return this.deliveryCompaniesService.getTimeRange(parseInt(minDays, 10), parseInt(maxDays, 10));
  }

  @ApiOperation({ summary: 'Get active delivery companies by time range' })
  @Get('active/time-range')
  getActiveTimeRange(
    @Query('minDays') minDays = '1',
    @Query('maxDays') maxDays = '30',
  ) {
    return this.deliveryCompaniesService.getActiveTimeRange(parseInt(minDays, 10), parseInt(maxDays, 10));
  }

  @ApiOperation({ summary: 'Get companies with free delivery' })
  @Get('free-delivery')
  getFreeDelivery() {
    return this.deliveryCompaniesService.getFreeDelivery();
  }

  @ApiOperation({ summary: 'Get active companies with free delivery' })
  @Get('active/free-delivery')
  getActiveFreeDelivery() {
    return this.deliveryCompaniesService.getActiveFreeDelivery();
  }

  @ApiOperation({ summary: 'Check if delivery company exists by name' })
  @Get('exists/name/:name')
  existsByName(@Param('name') name: string) {
    return this.deliveryCompaniesService.existsByName(name);
  }

  @ApiOperation({ summary: 'Check if delivery company exists by code' })
  @Get('exists/code/:code')
  existsByCode(@Param('code') code: string) {
    return this.deliveryCompaniesService.existsByCode(code);
  }

  @ApiOperation({ summary: 'Get delivery companies count' })
  @Get('count')
  async getCount() {
    const count = await this.deliveryCompaniesService.count();
    return { count };
  }

  @ApiOperation({ summary: 'Get active count' })
  @Get('active/count')
  async getActiveCount() {
    const activeCount = await this.deliveryCompaniesService.activeCount();
    return { activeCount };
  }

  @ApiOperation({ summary: 'Get inactive count' })
  @Get('inactive/count')
  async getInactiveCount() {
    const inactiveCount = await this.deliveryCompaniesService.inactiveCount();
    return { inactiveCount };
  }

  @ApiOperation({ summary: 'Test delivery companies system' })
  @Get('test')
  async testDeliveryCompanies() {
    const count = await this.deliveryCompaniesService.count();
    const companies = await this.deliveryCompaniesService.getAll();
    return {
      success: true,
      count,
      companiesCount: companies.length,
      message: 'Delivery companies system is working correctly',
      firstCompany: companies[0] || null,
    };
  }

  @ApiOperation({ summary: 'Get delivery company by name' })
  @Get('name/:name')
  getByName(@Param('name') name: string) {
    return this.deliveryCompaniesService.getByName(name);
  }

  @ApiOperation({ summary: 'Get delivery company by code' })
  @Get('code/:code')
  getByCode(@Param('code') code: string) {
    return this.deliveryCompaniesService.getByCode(code);
  }

  @ApiOperation({ summary: 'Get delivery company by ID' })
  @Get(':id')
  getById(@Param('id') id: string) {
    return this.deliveryCompaniesService.getById(id);
  }

  @ApiOperation({ summary: 'Create delivery company' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() data: any) {
    return this.deliveryCompaniesService.create(data);
  }

  @ApiOperation({ summary: 'Toggle status' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id/toggle-status')
  toggleStatus(@Param('id') id: string) {
    return this.deliveryCompaniesService.toggleStatus(id);
  }

  @ApiOperation({ summary: 'Activate delivery company' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id/activate')
  activate(@Param('id') id: string) {
    return this.deliveryCompaniesService.activate(id);
  }

  @ApiOperation({ summary: 'Deactivate delivery company' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id/deactivate')
  deactivate(@Param('id') id: string) {
    return this.deliveryCompaniesService.deactivate(id);
  }

  @ApiOperation({ summary: 'Update delivery company' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.deliveryCompaniesService.update(id, data);
  }

  @ApiOperation({ summary: 'Delete delivery company' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@Param('id') id: string) {
    return this.deliveryCompaniesService.delete(id);
  }
}
