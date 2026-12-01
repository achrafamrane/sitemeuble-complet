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
exports.ProductColorsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const product_colors_service_1 = require("./product-colors.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let ProductColorsController = class ProductColorsController {
    constructor(productColorsService) {
        this.productColorsService = productColorsService;
    }
    getAll() {
        return this.productColorsService.getAll();
    }
    getByProductId(productId) {
        return this.productColorsService.getByProductId(productId);
    }
    async countByProductId(productId) {
        const count = await this.productColorsService.countByProductId(productId);
        return { productId: Number(productId), colorCount: count, count };
    }
    getById(id) {
        return this.productColorsService.getById(id);
    }
    create(data) {
        return this.productColorsService.create(data);
    }
    update(id, data) {
        return this.productColorsService.update(id, data);
    }
    delete(id) {
        return this.productColorsService.delete(id);
    }
    deleteByProductId(productId) {
        return this.productColorsService.deleteByProductId(productId);
    }
};
exports.ProductColorsController = ProductColorsController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get all product colors' }),
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ProductColorsController.prototype, "getAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get colors for product' }),
    (0, common_1.Get)('product/:productId'),
    __param(0, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductColorsController.prototype, "getByProductId", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get color count for product' }),
    (0, common_1.Get)('product/:productId/count'),
    __param(0, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ProductColorsController.prototype, "countByProductId", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get color by ID' }),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductColorsController.prototype, "getById", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Create product color' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ProductColorsController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Update product color' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ProductColorsController.prototype, "update", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Delete product color' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductColorsController.prototype, "delete", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Delete all colors for product' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Delete)('product/:productId'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductColorsController.prototype, "deleteByProductId", null);
exports.ProductColorsController = ProductColorsController = __decorate([
    (0, swagger_1.ApiTags)('Product Colors'),
    (0, common_1.Controller)('api/product-colors'),
    __metadata("design:paramtypes", [product_colors_service_1.ProductColorsService])
], ProductColorsController);
//# sourceMappingURL=product-colors.controller.js.map