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
exports.ProductImagesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const platform_express_1 = require("@nestjs/platform-express");
const multer_1 = require("multer");
const path_1 = require("path");
const fs_1 = require("fs");
const product_images_service_1 = require("./product-images.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
function getProductImageStorage() {
    return (0, multer_1.diskStorage)({
        destination: (req, file, cb) => {
            const baseDir = process.env.UPLOAD_DIR || '';
            const dest = (0, path_1.resolve)(baseDir, 'products');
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
const fileFilter = (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
    if (!allowed.includes(file.mimetype)) {
        return cb(new common_1.BadRequestException('All files must be images (JPG, PNG, GIF, WebP, SVG)'), false);
    }
    cb(null, true);
};
let ProductImagesController = class ProductImagesController {
    constructor(productImagesService) {
        this.productImagesService = productImagesService;
    }
    getAll() {
        return this.productImagesService.getAll();
    }
    getAllPrimary() {
        return this.productImagesService.getAllPrimary();
    }
    getByProductId(productId) {
        return this.productImagesService.getByProductId(productId);
    }
    getOrderedByProductId(productId) {
        return this.productImagesService.getByProductId(productId);
    }
    getPrimaryByProductId(productId) {
        return this.productImagesService.getPrimaryByProductId(productId);
    }
    async countByProductId(productId) {
        const count = await this.productImagesService.countByProductId(productId);
        return { productId: Number(productId), imageCount: count, count };
    }
    uploadImages(productId, files, setFirstAsPrimary = 'true') {
        const isPrimaryBool = String(setFirstAsPrimary) === 'true';
        return this.productImagesService.uploadImages(productId, files, isPrimaryBool);
    }
    uploadSingleImage(productId, file, isPrimary = 'false', sortOrder) {
        const isPrimaryBool = String(isPrimary) === 'true';
        return this.productImagesService.uploadSingleImage(productId, file, isPrimaryBool, sortOrder ? parseInt(sortOrder, 10) : undefined);
    }
    updateImageFile(id, file) {
        return this.productImagesService.updateImageFile(id, file);
    }
    replacePrimaryImage(productId, file) {
        return this.productImagesService.replacePrimaryImage(productId, file);
    }
    getById(id) {
        return this.productImagesService.getById(id);
    }
    create(data) {
        return this.productImagesService.create(data);
    }
    setPrimary(id) {
        return this.productImagesService.setPrimary(id);
    }
    update(id, data) {
        return this.productImagesService.update(id, data);
    }
    delete(id) {
        return this.productImagesService.delete(id);
    }
    deleteByProductId(productId) {
        return this.productImagesService.deleteByProductId(productId);
    }
};
exports.ProductImagesController = ProductImagesController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get all product images' }),
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ProductImagesController.prototype, "getAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get primary product images' }),
    (0, common_1.Get)('primary'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ProductImagesController.prototype, "getAllPrimary", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get images for product' }),
    (0, common_1.Get)('product/:productId'),
    __param(0, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductImagesController.prototype, "getByProductId", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get ordered images for product' }),
    (0, common_1.Get)('product/:productId/ordered'),
    __param(0, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductImagesController.prototype, "getOrderedByProductId", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get primary image for product' }),
    (0, common_1.Get)('product/:productId/primary'),
    __param(0, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductImagesController.prototype, "getPrimaryByProductId", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get image count for product' }),
    (0, common_1.Get)('product/:productId/count'),
    __param(0, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ProductImagesController.prototype, "countByProductId", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Upload and associate multiple images to product' }),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, common_1.Post)('product/:productId/upload'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FilesInterceptor)('files', 10, {
        storage: getProductImageStorage(),
        fileFilter,
        limits: { fileSize: 5 * 1024 * 1024 },
    })),
    __param(0, (0, common_1.Param)('productId')),
    __param(1, (0, common_1.UploadedFiles)()),
    __param(2, (0, common_1.Query)('setFirstAsPrimary')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Array, Object]),
    __metadata("design:returntype", void 0)
], ProductImagesController.prototype, "uploadImages", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Upload and associate single image to product' }),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, common_1.Post)('product/:productId/upload-single'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', {
        storage: getProductImageStorage(),
        fileFilter,
        limits: { fileSize: 5 * 1024 * 1024 },
    })),
    __param(0, (0, common_1.Param)('productId')),
    __param(1, (0, common_1.UploadedFile)()),
    __param(2, (0, common_1.Query)('isPrimary')),
    __param(3, (0, common_1.Query)('sortOrder')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, String]),
    __metadata("design:returntype", void 0)
], ProductImagesController.prototype, "uploadSingleImage", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Update/Replace image file for a product image' }),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, common_1.Put)(':id/update-file'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', {
        storage: getProductImageStorage(),
        fileFilter,
        limits: { fileSize: 5 * 1024 * 1024 },
    })),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ProductImagesController.prototype, "updateImageFile", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Replace primary image of a product' }),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, common_1.Put)('product/:productId/replace-primary'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', {
        storage: getProductImageStorage(),
        fileFilter,
        limits: { fileSize: 5 * 1024 * 1024 },
    })),
    __param(0, (0, common_1.Param)('productId')),
    __param(1, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ProductImagesController.prototype, "replacePrimaryImage", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get image by ID' }),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductImagesController.prototype, "getById", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Create product image' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ProductImagesController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Set image as primary' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id/set-primary'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductImagesController.prototype, "setPrimary", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Update product image' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ProductImagesController.prototype, "update", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Delete product image' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductImagesController.prototype, "delete", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Delete all images for product' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Delete)('product/:productId'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductImagesController.prototype, "deleteByProductId", null);
exports.ProductImagesController = ProductImagesController = __decorate([
    (0, swagger_1.ApiTags)('Product Images'),
    (0, common_1.Controller)('api/product-images'),
    __metadata("design:paramtypes", [product_images_service_1.ProductImagesService])
], ProductImagesController);
//# sourceMappingURL=product-images.controller.js.map