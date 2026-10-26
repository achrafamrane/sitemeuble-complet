import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class UploadService {
  private readonly uploadDir: string;
  private readonly port: number;

  constructor(private readonly configService: ConfigService) {
    this.uploadDir = this.configService.get<string>('UPLOAD_DIR') || process.env.UPLOAD_DIR || '';
    this.port = this.configService.get<number>('PORT') || 8089;

    // Ensure subdirectories exist
    const subdirs = ['logos', 'categories', 'icons', 'packs', 'products', 'hero'];
    for (const sub of subdirs) {
      const fullPath = path.resolve(this.uploadDir, sub);
      if (!fs.existsSync(fullPath)) {
        fs.mkdirSync(fullPath, { recursive: true });
      }
    }
  }

  formatFileResponse(file: Express.Multer.File, subfolder: string) {
    const relPath = `/${subfolder}/${file.filename}`;
    const baseUrl = (
      this.configService.get<string>('APP_URL') ||
      process.env.APP_URL ||
      process.env.BACKEND_URL ||
      `http://localhost:${this.port}`
    ).replace(/\/+$/, '');
    const fileUrl = `${baseUrl}/uploads${relPath}`;

    return {
      url: fileUrl,
      path: relPath,
      filename: file.originalname,
      size: file.size,
      contentType: file.mimetype,
    };
  }

  deleteFile(filePath: string) {
    let cleanPath = filePath;
    if (cleanPath.startsWith('http')) {
      const idx = cleanPath.indexOf('/uploads');
      if (idx !== -1) {
        cleanPath = cleanPath.substring(idx + '/uploads'.length);
      }
    }
    const fullPath = path.resolve(this.uploadDir, cleanPath.replace(/^\//, ''));
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
      return { message: 'File deleted successfully' };
    }
    return { message: 'File not found on disk, no action taken' };
  }
}
