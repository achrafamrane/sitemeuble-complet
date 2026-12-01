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
exports.PacksController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const packs_service_1 = require("./packs.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let PacksController = class PacksController {
    constructor(packsService) {
        this.packsService = packsService;
    }
    getAllPacks() {
        return this.packsService.getAllPacks();
    }
    getPacksPage(page = '0', size = '10') {
        return this.packsService.getPacksPage(parseInt(page, 10), parseInt(size, 10));
    }
    getAvailablePacks() {
        return this.packsService.getAvailablePacks();
    }
    getValidPacks() {
        return this.packsService.getValidPacks();
    }
    getPacksOrderBySavings() {
        return this.packsService.getPacksOrderBySavings();
    }
    searchPacksByName(name) {
        return this.packsService.searchPacksByName(name || '');
    }
    getPackById(id) {
        return this.packsService.getPackById(id);
    }
    createPack(data) {
        return this.packsService.createPack(data);
    }
    updatePack(id, data) {
        return this.packsService.updatePack(id, data);
    }
    deletePack(id) {
        return this.packsService.deletePack(id);
    }
    addProductToPack(id, productId, quantity = '1') {
        return this.packsService.addProductToPack(id, productId, parseInt(quantity, 10));
    }
    removeProductFromPack(id, productId) {
        return this.packsService.removeProductFromPack(id, productId);
    }
    togglePackAvailability(id) {
        return this.packsService.togglePackAvailability(id);
    }
};
exports.PacksController = PacksController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get all packs' }),
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], PacksController.prototype, "getAllPacks", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get packs paged' }),
    (0, common_1.Get)('page'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('size')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], PacksController.prototype, "getPacksPage", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get available packs' }),
    (0, common_1.Get)('available'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], PacksController.prototype, "getAvailablePacks", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get valid packs' }),
    (0, common_1.Get)('valid'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], PacksController.prototype, "getValidPacks", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get packs ordered by savings' }),
    (0, common_1.Get)('savings'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], PacksController.prototype, "getPacksOrderBySavings", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Search packs by name' }),
    (0, common_1.Get)('search'),
    __param(0, (0, common_1.Query)('name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PacksController.prototype, "searchPacksByName", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get pack by ID' }),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PacksController.prototype, "getPackById", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Create pack' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], PacksController.prototype, "createPack", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Update pack' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], PacksController.prototype, "updatePack", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Delete pack' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PacksController.prototype, "deletePack", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Add product to pack' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)(':id/products/:productId'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('productId')),
    __param(2, (0, common_1.Query)('quantity')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", void 0)
], PacksController.prototype, "addProductToPack", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Remove product from pack' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Delete)(':id/products/:productId'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], PacksController.prototype, "removeProductFromPack", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Toggle pack availability' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id/toggle'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PacksController.prototype, "togglePackAvailability", null);
exports.PacksController = PacksController = __decorate([
    (0, swagger_1.ApiTags)('Packs'),
    (0, common_1.Controller)('api/packs'),
    __metadata("design:paramtypes", [packs_service_1.PacksService])
], PacksController);
//# sourceMappingURL=packs.controller.js.map