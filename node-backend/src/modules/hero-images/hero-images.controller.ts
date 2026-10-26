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
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiConsumes } from '@nestjs/swagger';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { HeroImagesService } from './hero-images.service';
import { diskStorage } from 'multer';
import { extname, resolve } from 'path';
import { existsSync, mkdirSync } from 'fs';

function getHeroStorage() {
  return diskStorage({
    destination: (req, file, cb) => {
      const baseDir = process.env.UPLOAD_DIR || '';
      const dest = resolve(baseDir, 'hero');
      if (!existsSync(dest)) {
        mkdirSync(dest, { recursive: true });
      }
      cb(null, dest);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
    },
  });
}

@ApiTags('Hero Images')
@Controller(['api/hero-image', 'api/hero-images'])
export class HeroImagesController {
  constructor(private readonly heroImagesService: HeroImagesService) {}

  @ApiOperation({ summary: 'Get all hero images' })
  @Get()
  getAll() {
    return this.heroImagesService.getAll();
  }

  @ApiOperation({ summary: 'Get primary hero image' })
  @Get('primary')
  getPrimary() {
    return this.heroImagesService.getPrimary();
  }

  @ApiOperation({ summary: 'Get hero image by ID' })
  @Get(':id')
  getById(@Param('id') id: string) {
    return this.heroImagesService.getById(id);
  }

  @ApiOperation({ summary: 'Create hero image record directly (JSON)' })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  createDirectly(@Body() data: any) {
    if (!data.imageUrl) {
      throw new BadRequestException('Image URL is required');
    }
    const isPrimary = data.isPrimary === true || data.isPrimary === 'true';
    const sortOrder = data.sortOrder !== undefined ? Number(data.sortOrder) : undefined;
    return this.heroImagesService.create(data.imageUrl, isPrimary, sortOrder);
  }

  @ApiOperation({ summary: 'Upload single hero image' })
  @ApiConsumes('multipart/form-data')
  @Post('upload')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: getHeroStorage(),
    }),
  )
  async uploadSingle(
    @UploadedFile() file: Express.Multer.File,
    @Query('isPrimary') queryIsPrimary?: string,
    @Body('isPrimary') bodyIsPrimary?: string | boolean,
    @Query('sortOrder') querySortOrder?: string,
    @Body('sortOrder') bodySortOrder?: string | number,
  ) {
    if (!file) {
      throw new BadRequestException('Please select a file to upload');
    }

    const isPrimary =
      queryIsPrimary !== undefined
        ? queryIsPrimary === 'true'
        : bodyIsPrimary === true || bodyIsPrimary === 'true';

    let sortOrder: number | undefined = undefined;
    if (querySortOrder !== undefined) {
      sortOrder = parseInt(querySortOrder, 10);
    } else if (bodySortOrder !== undefined) {
      sortOrder = parseInt(bodySortOrder.toString(), 10);
    }

    const baseUrl = (process.env.APP_URL || process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 8089}`).replace(/\/+$/, '');
    const url = `${baseUrl}/uploads/hero/${file.filename}`;
    const heroImage = await this.heroImagesService.create(url, isPrimary, sortOrder);

    return {
      message: 'Hero image successfully uploaded',
      heroImage,
      ...heroImage,
    };
  }

  @ApiOperation({ summary: 'Upload multiple hero images' })
  @ApiConsumes('multipart/form-data')
  @Post('upload-multiple')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(
    FilesInterceptor('files', 20, {
      storage: getHeroStorage(),
    }),
  )
  async uploadMultiple(
    @UploadedFiles() files: Array<Express.Multer.File>,
    @Query('setFirstAsPrimary') querySetFirst?: string,
    @Body('setFirstAsPrimary') bodySetFirst?: string | boolean,
  ) {
    if (!files || files.length === 0) {
      throw new BadRequestException('Please select at least one file to upload');
    }

    const setFirstAsPrimary =
      querySetFirst !== undefined
        ? querySetFirst === 'true'
        : bodySetFirst !== undefined
        ? bodySetFirst === true || bodySetFirst === 'true'
        : true;

    // Check if primary image already exists
    const existingPrimary = await this.heroImagesService.getPrimary();
    const hasPrimary = !!existingPrimary;

    const baseUrl = (process.env.APP_URL || process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 8089}`).replace(/\/+$/, '');
    const results = [];
    for (let i = 0; i < files.length; i++) {
      const url = `${baseUrl}/uploads/hero/${files[i].filename}`;
      const shouldBePrimary = i === 0 && setFirstAsPrimary && !hasPrimary;
      const img = await this.heroImagesService.create(url, shouldBePrimary);
      results.push(img);
    }

    return {
      message: `Successfully uploaded ${results.length} hero images`,
      imageCount: results.length,
      images: results,
    };
  }

  @ApiOperation({ summary: 'Reorder hero images' })
  @Put(['reorder', 'sort-order'])
  reorder(@Body() body: any) {
    const items = Array.isArray(body) ? body : body.items || [];
    return this.heroImagesService.reorder(items);
  }

  @ApiOperation({ summary: 'Set hero image as primary' })
  @Put(':id/set-primary')
  setPrimary(@Param('id') id: string) {
    return this.heroImagesService.setPrimary(id);
  }

  @ApiOperation({ summary: 'Update hero image' })
  @Put(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.heroImagesService.update(id, data);
  }

  @ApiOperation({ summary: 'Delete hero image' })
  @Delete(':id')
  async delete(@Param('id') id: string) {
    return await this.heroImagesService.delete(id);
  }

  @ApiOperation({ summary: 'Delete all hero images' })
  @Delete()
  async deleteAll() {
    return await this.heroImagesService.deleteAll();
  }
}
