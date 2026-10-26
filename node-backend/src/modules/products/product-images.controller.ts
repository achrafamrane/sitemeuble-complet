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
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, resolve } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { ProductImagesService } from './product-images.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

function getProductImageStorage() {
  return diskStorage({
    destination: (req, file, cb) => {
      const baseDir = process.env.UPLOAD_DIR || '';
      const dest = resolve(baseDir, 'products');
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

const fileFilter = (req: any, file: any, cb: any) => {
  const allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
  if (!allowed.includes(file.mimetype)) {
    return cb(new BadRequestException('All files must be images (JPG, PNG, GIF, WebP, SVG)'), false);
  }
  cb(null, true);
};

@ApiTags('Product Images')
@Controller('api/product-images')
export class ProductImagesController {
  constructor(private readonly productImagesService: ProductImagesService) {}

  @ApiOperation({ summary: 'Get all product images' })
  @Get()
  getAll() {
    return this.productImagesService.getAll();
  }

  @ApiOperation({ summary: 'Get primary product images' })
  @Get('primary')
  getAllPrimary() {
    return this.productImagesService.getAllPrimary();
  }

  @ApiOperation({ summary: 'Get images for product' })
  @Get('product/:productId')
  getByProductId(@Param('productId') productId: string) {
    return this.productImagesService.getByProductId(productId);
  }

  @ApiOperation({ summary: 'Get ordered images for product' })
  @Get('product/:productId/ordered')
  getOrderedByProductId(@Param('productId') productId: string) {
    return this.productImagesService.getByProductId(productId);
  }

  @ApiOperation({ summary: 'Get primary image for product' })
  @Get('product/:productId/primary')
  getPrimaryByProductId(@Param('productId') productId: string) {
    return this.productImagesService.getPrimaryByProductId(productId);
  }

  @ApiOperation({ summary: 'Get image count for product' })
  @Get('product/:productId/count')
  async countByProductId(@Param('productId') productId: string) {
    const count = await this.productImagesService.countByProductId(productId);
    return { productId: Number(productId), imageCount: count, count };
  }

  @ApiOperation({ summary: 'Upload and associate multiple images to product' })
  @ApiConsumes('multipart/form-data')
  @Post('product/:productId/upload')
  @UseInterceptors(
    FilesInterceptor('files', 10, {
      storage: getProductImageStorage(),
      fileFilter,
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  uploadImages(
    @Param('productId') productId: string,
    @UploadedFiles() files: Array<Express.Multer.File>,
    @Query('setFirstAsPrimary') setFirstAsPrimary = 'true',
  ) {
    const isPrimaryBool = String(setFirstAsPrimary) === 'true';
    return this.productImagesService.uploadImages(productId, files, isPrimaryBool);
  }

  @ApiOperation({ summary: 'Upload and associate single image to product' })
  @ApiConsumes('multipart/form-data')
  @Post('product/:productId/upload-single')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: getProductImageStorage(),
      fileFilter,
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  uploadSingleImage(
    @Param('productId') productId: string,
    @UploadedFile() file: Express.Multer.File,
    @Query('isPrimary') isPrimary = 'false',
    @Query('sortOrder') sortOrder?: string,
  ) {
    const isPrimaryBool = String(isPrimary) === 'true';
    return this.productImagesService.uploadSingleImage(
      productId,
      file,
      isPrimaryBool,
      sortOrder ? parseInt(sortOrder, 10) : undefined,
    );
  }

  @ApiOperation({ summary: 'Update/Replace image file for a product image' })
  @ApiConsumes('multipart/form-data')
  @Put(':id/update-file')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: getProductImageStorage(),
      fileFilter,
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  updateImageFile(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.productImagesService.updateImageFile(id, file);
  }

  @ApiOperation({ summary: 'Replace primary image of a product' })
  @ApiConsumes('multipart/form-data')
  @Put('product/:productId/replace-primary')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: getProductImageStorage(),
      fileFilter,
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  replacePrimaryImage(
    @Param('productId') productId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.productImagesService.replacePrimaryImage(productId, file);
  }

  @ApiOperation({ summary: 'Get image by ID' })
  @Get(':id')
  getById(@Param('id') id: string) {
    return this.productImagesService.getById(id);
  }

  @ApiOperation({ summary: 'Create product image' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() data: any) {
    return this.productImagesService.create(data);
  }

  @ApiOperation({ summary: 'Set image as primary' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id/set-primary')
  setPrimary(@Param('id') id: string) {
    return this.productImagesService.setPrimary(id);
  }

  @ApiOperation({ summary: 'Update product image' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.productImagesService.update(id, data);
  }

  @ApiOperation({ summary: 'Delete product image' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@Param('id') id: string) {
    return this.productImagesService.delete(id);
  }

  @ApiOperation({ summary: 'Delete all images for product' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete('product/:productId')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteByProductId(@Param('productId') productId: string) {
    return this.productImagesService.deleteByProductId(productId);
  }
}
