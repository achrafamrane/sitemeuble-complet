import {
  Controller,
  Post,
  Delete,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  Query,
  Body,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiConsumes } from '@nestjs/swagger';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { UploadService } from './upload.service';
import { diskStorage } from 'multer';
import { extname, resolve } from 'path';
import { existsSync, mkdirSync } from 'fs';

function createMulterStorage(subfolder: string) {
  return diskStorage({
    destination: (req, file, cb) => {
      const baseDir = process.env.UPLOAD_DIR || '';
      const dest = resolve(baseDir, subfolder);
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
    return cb(new BadRequestException('Only image files are allowed'), false);
  }
  cb(null, true);
};

@ApiTags('File Upload')
@Controller('api/upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @ApiOperation({ summary: 'Upload logo' })
  @ApiConsumes('multipart/form-data')
  @Post('logo')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: createMulterStorage('logos'),
      fileFilter,
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  uploadLogo(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file uploaded');
    return this.uploadService.formatFileResponse(file, 'logos');
  }

  @ApiOperation({ summary: 'Upload category image' })
  @ApiConsumes('multipart/form-data')
  @Post('category')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: createMulterStorage('categories'),
      fileFilter,
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  uploadCategory(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file uploaded');
    return this.uploadService.formatFileResponse(file, 'categories');
  }

  @ApiOperation({ summary: 'Upload category icon' })
  @ApiConsumes('multipart/form-data')
  @Post('category/icon')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: createMulterStorage('icons'),
      fileFilter,
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  uploadCategoryIcon(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file uploaded');
    return this.uploadService.formatFileResponse(file, 'icons');
  }

  @ApiOperation({ summary: 'Upload pack image' })
  @ApiConsumes('multipart/form-data')
  @Post('pack')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: createMulterStorage('packs'),
      fileFilter,
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  uploadPack(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file uploaded');
    return this.uploadService.formatFileResponse(file, 'packs');
  }

  @ApiOperation({ summary: 'Upload product image' })
  @ApiConsumes('multipart/form-data')
  @Post('product')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: createMulterStorage('products'),
      fileFilter,
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  uploadProduct(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file uploaded');
    return this.uploadService.formatFileResponse(file, 'products');
  }

  @ApiOperation({ summary: 'Upload multiple product images' })
  @ApiConsumes('multipart/form-data')
  @Post('products')
  @UseInterceptors(
    FilesInterceptor('files', 10, {
      storage: createMulterStorage('products'),
      fileFilter,
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  uploadProducts(@UploadedFiles() files: Array<Express.Multer.File>) {
    if (!files || files.length === 0) throw new BadRequestException('No files uploaded');
    return files.map((f) => this.uploadService.formatFileResponse(f, 'products'));
  }

  @ApiOperation({ summary: 'Delete file' })
  @Delete()
  deleteFile(@Query('path') filePath?: string, @Body('path') bodyPath?: string) {
    const target = filePath || bodyPath;
    if (!target) throw new BadRequestException('Path parameter is required');
    return this.uploadService.deleteFile(target);
  }
}
