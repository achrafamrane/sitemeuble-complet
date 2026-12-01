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
exports.PromotionsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const promotions_service_1 = require("./promotions.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let PromotionsController = class PromotionsController {
    constructor(promotionsService) {
        this.promotionsService = promotionsService;
    }
    getAll() {
        return this.promotionsService.getAll();
    }
    getActive() {
        return this.promotionsService.getActive();
    }
    async getActiveCount() {
        return this.promotionsService.getActiveCount();
    }
    getExpired() {
        return this.promotionsService.getExpired();
    }
    getByCode(code) {
        return this.promotionsService.getByCode(code);
    }
    getActiveByCode(code) {
        return this.promotionsService.getActiveByCode(code);
    }
    getByType(type) {
        return this.promotionsService.getByType(type);
    }
    getByScope(scope) {
        return this.promotionsService.getByScope(scope);
    }
    validateCode(body) {
        return this.promotionsService.validateCode(body.code, body.orderAmount || 0);
    }
    calculateDiscount(body) {
        return this.promotionsService.calculateDiscount(body.code, body.orderAmount || 0);
    }
    getById(id) {
        return this.promotionsService.getById(id);
    }
    create(data) {
        return this.promotionsService.create(data);
    }
    createWithScope(data) {
        return this.promotionsService.create(data);
    }
    toggle(id) {
        return this.promotionsService.toggle(id);
    }
    update(id, data) {
        return this.promotionsService.update(id, data);
    }
    delete(id) {
        return this.promotionsService.delete(id);
    }
};
exports.PromotionsController = PromotionsController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get all promotions' }),
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], PromotionsController.prototype, "getAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get active promotions' }),
    (0, common_1.Get)('active'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], PromotionsController.prototype, "getActive", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get active promotions count' }),
    (0, common_1.Get)('active/count'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PromotionsController.prototype, "getActiveCount", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get expired promotions' }),
    (0, common_1.Get)('expired'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], PromotionsController.prototype, "getExpired", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get promotion by code' }),
    (0, common_1.Get)('code/:code'),
    __param(0, (0, common_1.Param)('code')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PromotionsController.prototype, "getByCode", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get active promotion by code' }),
    (0, common_1.Get)('active/code/:code'),
    __param(0, (0, common_1.Param)('code')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PromotionsController.prototype, "getActiveByCode", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get promotions by type' }),
    (0, common_1.Get)('type/:type'),
    __param(0, (0, common_1.Param)('type')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PromotionsController.prototype, "getByType", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get promotions by scope' }),
    (0, common_1.Get)('scope/:scope'),
    __param(0, (0, common_1.Param)('scope')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PromotionsController.prototype, "getByScope", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Validate promo code' }),
    (0, common_1.Post)('validate'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], PromotionsController.prototype, "validateCode", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Calculate discount' }),
    (0, common_1.Post)('calculate-discount'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], PromotionsController.prototype, "calculateDiscount", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get promotion by ID' }),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PromotionsController.prototype, "getById", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Create promotion' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], PromotionsController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Create promotion with scope' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)('create-with-scope'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], PromotionsController.prototype, "createWithScope", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Toggle promotion active status' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id/toggle'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PromotionsController.prototype, "toggle", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Update promotion' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], PromotionsController.prototype, "update", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Delete promotion' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PromotionsController.prototype, "delete", null);
exports.PromotionsController = PromotionsController = __decorate([
    (0, swagger_1.ApiTags)('Promotions'),
    (0, common_1.Controller)('api/promotions'),
    __metadata("design:paramtypes", [promotions_service_1.PromotionsService])
], PromotionsController);
//# sourceMappingURL=promotions.controller.js.map