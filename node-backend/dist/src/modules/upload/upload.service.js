"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UploadService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const fs = require("fs");
const path = require("path");
let UploadService = class UploadService {
    constructor(configService) {
        this.configService = configService;
        this.uploadDir = this.configService.get('UPLOAD_DIR') || process.env.UPLOAD_DIR || '';
        this.port = this.configService.get('PORT') || 8089;
        const subdirs = ['logos', 'categories', 'icons', 'packs', 'products', 'hero'];
        for (const sub of subdirs) {
            const fullPath = path.resolve(this.uploadDir, sub);
            if (!fs.existsSync(fullPath)) {
                fs.mkdirSync(fullPath, { recursive: true });
            }
        }
    }
    formatFileResponse(file, subfolder) {
        const relPath = `/${subfolder}/${file.filename}`;
        const baseUrl = (this.configService.get('APP_URL') ||
            process.env.APP_URL ||
            process.env.BACKEND_URL ||
            `http://localhost:${this.port}`).replace(/\/+$/, '');
        const fileUrl = `${baseUrl}/uploads${relPath}`;
        return {
            url: fileUrl,
            path: relPath,
            filename: file.originalname,
            size: file.size,
            contentType: file.mimetype,
        };
    }
    deleteFile(filePath) {
        if (!filePath || typeof filePath !== 'string') {
            return { message: 'No file path provided' };
        }
        if (filePath.includes('placeholder') || filePath.startsWith('data:')) {
            return { message: 'Ignored placeholder or data URI' };
        }
        let cleanPath = filePath;
        const uploadsIdx = cleanPath.indexOf('/uploads/');
        if (uploadsIdx !== -1) {
            cleanPath = cleanPath.substring(uploadsIdx + '/uploads/'.length);
        }
        else if (cleanPath.startsWith('uploads/')) {
            cleanPath = cleanPath.substring('uploads/'.length);
        }
        else if (cleanPath.startsWith('/uploads/')) {
            cleanPath = cleanPath.substring('/uploads/'.length);
        }
        else if (cleanPath.startsWith('http://') || cleanPath.startsWith('https://')) {
            return { message: 'External URL not on local server' };
        }
        cleanPath = cleanPath.replace(/^\/+/, '');
        const fullPath = path.resolve(this.uploadDir, cleanPath);
        try {
            if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
                fs.unlinkSync(fullPath);
                return { message: 'File deleted successfully', path: fullPath };
            }
        }
        catch (err) {
            console.error(`Error deleting file at ${fullPath}:`, err);
        }
        return { message: 'File not found on disk, no action taken' };
    }
};
exports.UploadService = UploadService;
exports.UploadService = UploadService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], UploadService);
//# sourceMappingURL=upload.service.js.map