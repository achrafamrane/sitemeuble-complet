import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { MetaPixelsService } from './meta-pixels.service';
import { CreateMetaPixelDto } from './dto/create-meta-pixel.dto';
import { UpdateMetaPixelDto } from './dto/update-meta-pixel.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Meta Pixels')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/meta-pixels')
export class MetaPixelsController {
  constructor(private readonly metaPixelsService: MetaPixelsService) {}

  @ApiOperation({ summary: 'List all Meta pixels (tokens masked)' })
  @Get()
  findAll() {
    return this.metaPixelsService.findAll();
  }

  @ApiOperation({ summary: 'Get single Meta pixel details' })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.metaPixelsService.findOne(id);
  }

  @ApiOperation({ summary: 'Register a new Meta pixel with encrypted access token' })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateMetaPixelDto) {
    return this.metaPixelsService.create(dto);
  }

  @ApiOperation({ summary: 'Update Meta pixel metadata or token' })
  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMetaPixelDto,
  ) {
    return this.metaPixelsService.update(id, dto);
  }

  @ApiOperation({ summary: 'Toggle pixel active status' })
  @Patch(':id/toggle')
  toggleActive(@Param('id', ParseIntPipe) id: number) {
    return this.metaPixelsService.toggleActive(id);
  }

  @ApiOperation({ summary: 'Toggle pixel default status (only one can be default)' })
  @Patch(':id/toggle-default')
  toggleDefault(@Param('id', ParseIntPipe) id: number) {
    return this.metaPixelsService.toggleDefault(id);
  }

  @ApiOperation({ summary: 'Delete a Meta pixel configuration' })
  @Delete(':id')
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.metaPixelsService.delete(id);
  }
}
