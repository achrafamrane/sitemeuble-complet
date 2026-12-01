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
exports.PackProductsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const pack_products_service_1 = require("./pack-products.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let PackProductsController = class PackProductsController {
    constructor(packProductsService) {
        this.packProductsService = packProductsService;
    }
    getAllPackProducts() {
        return this.packProductsService.getAllPackProducts();
    }
    getProductsByPackId(packId) {
        return this.packProductsService.getProductsByPackId(packId);
    }
    getProductsByPackIdWithDetails(packId) {
        return this.packProductsService.getProductsByPackIdWithDetails(packId);
    }
    getPacksByProductId(productId) {
        return this.packProductsService.getPacksByProductId(productId);
    }
    getPacksByProductIdWithDetails(productId) {
        return this.packProductsService.getPacksByProductIdWithDetails(productId);
    }
    async isProductInPack(packId, productId) {
        const exists = await this.packProductsService.isProductInPack(packId, productId);
        return { packId, productId, exists };
    }
    async getProductCountInPack(packId) {
        const productCount = await this.packProductsService.getProductCountInPack(packId);
        return { packId, productCount };
    }
    async getPackCountForProduct(productId) {
        const packCount = await this.packProductsService.getPackCountForProduct(productId);
        return { productId, packCount };
    }
    getPackProductById(id) {
        return this.packProductsService.getPackProductById(id);
    }
    createPackProduct(data) {
        return this.packProductsService.createPackProduct(data);
    }
    updatePackProduct(id, data) {
        return this.packProductsService.updatePackProduct(id, data);
    }
    deletePackProduct(id) {
        return this.packProductsService.deletePackProduct(id);
    }
    deleteAllProductsFromPack(packId) {
        return this.packProductsService.deleteAllProductsFromPack(packId);
    }
    deleteProductFromPack(packId, productId) {
        return this.packProductsService.deleteProductFromPack(packId, productId);
    }
};
exports.PackProductsController = PackProductsController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get all pack products' }),
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], PackProductsController.prototype, "getAllPackProducts", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get products by pack ID' }),
    (0, common_1.Get)('pack/:packId'),
    __param(0, (0, common_1.Param)('packId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PackProductsController.prototype, "getProductsByPackId", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get products by pack ID with details' }),
    (0, common_1.Get)('pack/:packId/with-details'),
    __param(0, (0, common_1.Param)('packId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PackProductsController.prototype, "getProductsByPackIdWithDetails", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get packs by product ID' }),
    (0, common_1.Get)('product/:productId'),
    __param(0, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PackProductsController.prototype, "getPacksByProductId", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get packs by product ID with details' }),
    (0, common_1.Get)('product/:productId/with-details'),
    __param(0, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PackProductsController.prototype, "getPacksByProductIdWithDetails", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Check if product is in pack' }),
    (0, common_1.Get)('pack/:packId/product/:productId/exists'),
    __param(0, (0, common_1.Param)('packId')),
    __param(1, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], PackProductsController.prototype, "isProductInPack", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get product count in pack' }),
    (0, common_1.Get)('pack/:packId/count'),
    __param(0, (0, common_1.Param)('packId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PackProductsController.prototype, "getProductCountInPack", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get pack count for product' }),
    (0, common_1.Get)('product/:productId/count'),
    __param(0, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PackProductsController.prototype, "getPackCountForProduct", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get pack product by ID' }),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PackProductsController.prototype, "getPackProductById", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Create pack product' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], PackProductsController.prototype, "createPackProduct", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Update pack product' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], PackProductsController.prototype, "updatePackProduct", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Delete pack product' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PackProductsController.prototype, "deletePackProduct", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Delete all products from pack' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Delete)('pack/:packId/all'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('packId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PackProductsController.prototype, "deleteAllProductsFromPack", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Delete specific product from pack' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Delete)('pack/:packId/product/:productId'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('packId')),
    __param(1, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], PackProductsController.prototype, "deleteProductFromPack", null);
exports.PackProductsController = PackProductsController = __decorate([
    (0, swagger_1.ApiTags)('Pack Products'),
    (0, common_1.Controller)('api/pack-products'),
    __metadata("design:paramtypes", [pack_products_service_1.PackProductsService])
], PackProductsController);
//# sourceMappingURL=pack-products.controller.js.map