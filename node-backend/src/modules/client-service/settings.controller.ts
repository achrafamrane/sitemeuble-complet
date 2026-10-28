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
import { ClientServiceService } from './client-service.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Settings')
@Controller('api/settings')
export class SettingsController {
  constructor(private readonly clientServiceService: ClientServiceService) {}

  @ApiOperation({ summary: 'Get current settings' })
  @Get()
  async getSettings() {
    const active = await this.clientServiceService.getActive();
    return active || this.clientServiceService.getDefaultSettings();
  }

  @ApiOperation({ summary: 'Get active settings' })
  @Get('active')
  async getActive() {
    const active = await this.clientServiceService.getActive();
    return active || this.clientServiceService.getDefaultSettings();
  }

  @ApiOperation({ summary: 'Get all settings' })
  @Get('all')
  getAll() {
    return this.clientServiceService.getAll();
  }

  @ApiOperation({ summary: 'Get settings by ID' })
  @Get(':id')
  getById(@Param('id') id: string) {
    return this.clientServiceService.getById(id);
  }

  @ApiOperation({ summary: 'Create settings' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() data: any) {
    return this.clientServiceService.create(data);
  }

  @ApiOperation({ summary: 'Update active settings' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put()
  async updateActive(@Body() data: any) {
    const active = await this.clientServiceService.getActive();
    if (active && active.id) {
      return this.clientServiceService.update(active.id, data);
    }
    return this.clientServiceService.create(data);
  }

  @ApiOperation({ summary: 'Update settings by ID' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.clientServiceService.update(id, data);
  }

  @ApiOperation({ summary: 'Activate settings' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id/activate')
  activate(@Param('id') id: string) {
    return this.clientServiceService.activate(id);
  }

  @ApiOperation({ summary: 'Deactivate settings' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id/deactivate')
  deactivate(@Param('id') id: string) {
    return this.clientServiceService.deactivate(id);
  }

  @ApiOperation({ summary: 'Delete settings' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@Param('id') id: string) {
    return this.clientServiceService.delete(id);
  }
}
