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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HeroImagesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const platform_express_1 = require("@nestjs/platform-express");
const hero_images_service_1 = require("./hero-images.service");
const multer_1 = require("multer");
const path_1 = require("path");
const fs_1 = require("fs");
function getHeroStorage() {
    return (0, multer_1.diskStorage)({
        destination: (req, file, cb) => {
            const baseDir = process.env.UPLOAD_DIR || '';
            const dest = (0, path_1.resolve)(baseDir, 'hero');
            if (!(0, fs_1.existsSync)(dest)) {
                (0, fs_1.mkdirSync)(dest, { recursive: true });
            }
            cb(null, dest);
        },
        filename: (req, file, cb) => {
            const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
            cb(null, `${uniqueSuffix}${(0, path_1.extname)(file.originalname)}`);
        },
    });
}
let HeroImagesController = class HeroImagesController {
    constructor(heroImagesService) {
        this.heroImagesService = heroImagesService;
    }
    getAll() {
        return this.heroImagesService.getAll();
    }
    getPrimary() {
        return this.heroImagesService.getPrimary();
    }
    getById(id) {
        return this.heroImagesService.getById(id);
    }
    createDirectly(data) {
        if (!data.imageUrl) {
            throw new common_1.BadRequestException('Image URL is required');
        }
        const isPrimary = data.isPrimary === true || data.isPrimary === 'true';
        const sortOrder = data.sortOrder !== undefined ? Number(data.sortOrder) : undefined;
        return this.heroImagesService.create(data.imageUrl, isPrimary, sortOrder);
    }
    async uploadSingle(file, queryIsPrimary, bodyIsPrimary, querySortOrder, bodySortOrder) {
        if (!file) {
            throw new common_1.BadRequestException('Please select a file to upload');
        }
        const isPrimary = queryIsPrimary !== undefined
            ? queryIsPrimary === 'true'
            : bodyIsPrimary === true || bodyIsPrimary === 'true';
        let sortOrder = undefined;
        if (querySortOrder !== undefined) {
            sortOrder = parseInt(querySortOrder, 10);
        }
        else if (bodySortOrder !== undefined) {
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
    async uploadMultiple(files, querySetFirst, bodySetFirst) {
        if (!files || files.length === 0) {
            throw new common_1.BadRequestException('Please select at least one file to upload');
        }
        const setFirstAsPrimary = querySetFirst !== undefined
            ? querySetFirst === 'true'
            : bodySetFirst !== undefined
                ? bodySetFirst === true || bodySetFirst === 'true'
                : true;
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
    reorder(body) {
        const items = Array.isArray(body) ? body : body.items || [];
        return this.heroImagesService.reorder(items);
    }
    setPrimary(id) {
        return this.heroImagesService.setPrimary(id);
    }
    update(id, data) {
        return this.heroImagesService.update(id, data);
    }
    async delete(id) {
        return await this.heroImagesService.delete(id);
    }
    async deleteAll() {
        return await this.heroImagesService.deleteAll();
    }
};
exports.HeroImagesController = HeroImagesController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get all hero images' }),
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], HeroImagesController.prototype, "getAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get primary hero image' }),
    (0, common_1.Get)('primary'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], HeroImagesController.prototype, "getPrimary", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get hero image by ID' }),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], HeroImagesController.prototype, "getById", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Create hero image record directly (JSON)' }),
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], HeroImagesController.prototype, "createDirectly", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Upload single hero image' }),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, common_1.Post)('upload'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', {
        storage: getHeroStorage(),
    })),
    __param(0, (0, common_1.UploadedFile)()),
    __param(1, (0, common_1.Query)('isPrimary')),
    __param(2, (0, common_1.Body)('isPrimary')),
    __param(3, (0, common_1.Query)('sortOrder')),
    __param(4, (0, common_1.Body)('sortOrder')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object, String, Object]),
    __metadata("design:returntype", Promise)
], HeroImagesController.prototype, "uploadSingle", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Upload multiple hero images' }),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, common_1.Post)('upload-multiple'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    (0, common_1.UseInterceptors)((0, platform_express_1.FilesInterceptor)('files', 20, {
        storage: getHeroStorage(),
    })),
    __param(0, (0, common_1.UploadedFiles)()),
    __param(1, (0, common_1.Query)('setFirstAsPrimary')),
    __param(2, (0, common_1.Body)('setFirstAsPrimary')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Array, String, Object]),
    __metadata("design:returntype", Promise)
], HeroImagesController.prototype, "uploadMultiple", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Reorder hero images' }),
    (0, common_1.Put)(['reorder', 'sort-order']),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], HeroImagesController.prototype, "reorder", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Set hero image as primary' }),
    (0, common_1.Put)(':id/set-primary'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], HeroImagesController.prototype, "setPrimary", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Update hero image' }),
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], HeroImagesController.prototype, "update", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Delete hero image' }),
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], HeroImagesController.prototype, "delete", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Delete all hero images' }),
    (0, common_1.Delete)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], HeroImagesController.prototype, "deleteAll", null);
exports.HeroImagesController = HeroImagesController = __decorate([
    (0, swagger_1.ApiTags)('Hero Images'),
    (0, common_1.Controller)(['api/hero-image', 'api/hero-images']),
    __metadata("design:paramtypes", [hero_images_service_1.HeroImagesService])
], HeroImagesController);
//# sourceMappingURL=hero-images.controller.js.map