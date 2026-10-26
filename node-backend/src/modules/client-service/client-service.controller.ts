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
import { ClientServiceService } from './client-service.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Client Service')
@Controller('api/client-service')
export class ClientServiceController {
  constructor(private readonly clientServiceService: ClientServiceService) {}

  @ApiOperation({ summary: 'Get all client services' })
  @Get()
  getAll() {
    return this.clientServiceService.getAll();
  }

  @ApiOperation({ summary: 'Get active client service' })
  @Get('active')
  getActive() {
    return this.clientServiceService.getActive();
  }

  @ApiOperation({ summary: 'Search client services' })
  @Get('search')
  search(@Query('q') query: string) {
    return this.clientServiceService.search(query || '');
  }

  @ApiOperation({ summary: 'Get by company name' })
  @Get('company/:companyName')
  getByCompany(@Param('companyName') companyName: string) {
    return this.clientServiceService.getByCompany(companyName);
  }

  @ApiOperation({ summary: 'Get by experience years' })
  @Get('experience/:experienceYears')
  getByExperience(@Param('experienceYears') experienceYears: string) {
    return this.clientServiceService.getByExperience(parseInt(experienceYears, 10));
  }

  @ApiOperation({ summary: 'Get client service by ID' })
  @Get(':id')
  getById(@Param('id') id: string) {
    return this.clientServiceService.getById(id);
  }

  @ApiOperation({ summary: 'Create client service' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() data: any) {
    return this.clientServiceService.create(data);
  }

  @ApiOperation({ summary: 'Deactivate client service' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id/deactivate')
  deactivate(@Param('id') id: string) {
    return this.clientServiceService.deactivate(id);
  }

  @ApiOperation({ summary: 'Activate client service' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id/activate')
  activate(@Param('id') id: string) {
    return this.clientServiceService.activate(id);
  }

  @ApiOperation({ summary: 'Update client service' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.clientServiceService.update(id, data);
  }

  @ApiOperation({ summary: 'Delete client service' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@Param('id') id: string) {
    return this.clientServiceService.delete(id);
  }
}
