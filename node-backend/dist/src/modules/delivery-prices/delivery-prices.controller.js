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
exports.DeliveryPricesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const delivery_prices_service_1 = require("./delivery-prices.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let DeliveryPricesController = class DeliveryPricesController {
    constructor(deliveryPricesService) {
        this.deliveryPricesService = deliveryPricesService;
    }
    getActive(page, size) {
        return this.deliveryPricesService.getActive(page !== undefined ? parseInt(page, 10) : undefined, size !== undefined ? parseInt(size, 10) : undefined);
    }
    getProductsWithoutPrices() {
        return this.deliveryPricesService.getProductsWithoutDeliveryPrices();
    }
    getPacksWithoutPrices() {
        return this.deliveryPricesService.getPacksWithoutDeliveryPrices();
    }
    getForProductAndWilaya(productId, wilayaId) {
        return this.deliveryPricesService.getForProductAndWilaya(productId, wilayaId);
    }
    getForProductAndRegion(productId, region) {
        return this.deliveryPricesService.getForProductAndRegion(productId, region);
    }
    getForPackAndWilaya(packId, wilayaId) {
        return this.deliveryPricesService.getForPackAndWilaya(packId, wilayaId);
    }
    getForPackAndRegion(packId, region) {
        return this.deliveryPricesService.getForPackAndRegion(packId, region);
    }
    getByProduct(productId) {
        return this.deliveryPricesService.getByProduct(productId);
    }
    getByPack(packId) {
        return this.deliveryPricesService.getByPack(packId);
    }
    getByWilaya(wilayaId) {
        return this.deliveryPricesService.getByWilaya(wilayaId);
    }
    getByRegion(region) {
        return this.deliveryPricesService.getByRegion(region);
    }
    getById(id) {
        return this.deliveryPricesService.getById(id);
    }
    createForProductAndWilaya(productId, wilayaId, price, minDays, maxDays, body) {
        const finalPrice = price !== undefined ? price : body?.price;
        const finalMin = minDays !== undefined ? minDays : body?.estimationMinDays;
        const finalMax = maxDays !== undefined ? maxDays : body?.estimationMaxDays;
        return this.deliveryPricesService.createForProductAndWilaya(productId, wilayaId, parseFloat(finalPrice), finalMin !== undefined ? parseInt(finalMin, 10) : undefined, finalMax !== undefined ? parseInt(finalMax, 10) : undefined);
    }
    createForProductAndRegion(productId, region, price, minDays, maxDays, body) {
        const finalPrice = price !== undefined ? price : body?.price;
        const finalMin = minDays !== undefined ? minDays : body?.estimationMinDays;
        const finalMax = maxDays !== undefined ? maxDays : body?.estimationMaxDays;
        return this.deliveryPricesService.createForProductAndRegion(productId, region, parseFloat(finalPrice), finalMin !== undefined ? parseInt(finalMin, 10) : undefined, finalMax !== undefined ? parseInt(finalMax, 10) : undefined);
    }
    createForPackAndWilaya(packId, wilayaId, price, minDays, maxDays, body) {
        const finalPrice = price !== undefined ? price : body?.price;
        const finalMin = minDays !== undefined ? minDays : body?.estimationMinDays;
        const finalMax = maxDays !== undefined ? maxDays : body?.estimationMaxDays;
        return this.deliveryPricesService.createForPackAndWilaya(packId, wilayaId, parseFloat(finalPrice), finalMin !== undefined ? parseInt(finalMin, 10) : undefined, finalMax !== undefined ? parseInt(finalMax, 10) : undefined);
    }
    createForPackAndRegion(packId, region, price, minDays, maxDays, body) {
        const finalPrice = price !== undefined ? price : body?.price;
        const finalMin = minDays !== undefined ? minDays : body?.estimationMinDays;
        const finalMax = maxDays !== undefined ? maxDays : body?.estimationMaxDays;
        return this.deliveryPricesService.createForPackAndRegion(packId, region, parseFloat(finalPrice), finalMin !== undefined ? parseInt(finalMin, 10) : undefined, finalMax !== undefined ? parseInt(finalMax, 10) : undefined);
    }
    async calculate(wilayaCode, productIds, packIds) {
        const pIds = Array.isArray(productIds) ? productIds : [productIds].filter(Boolean);
        const pkIds = packIds ? (Array.isArray(packIds) ? packIds : [packIds]) : [];
        const totalDeliveryCost = await this.deliveryPricesService.calculateCost(wilayaCode, pIds.map((id) => Number(id)), pkIds.map((id) => Number(id)));
        return {
            wilayaCode,
            productIds: pIds.map(Number),
            packIds: pkIds.map(Number),
            totalDeliveryCost,
        };
    }
    async calculateBody(body) {
        const wilayaCode = body.wilayaCode;
        const pIds = (body.productIds || []).map((id) => Number(id));
        const pkIds = (body.packIds || []).map((id) => Number(id));
        const totalDeliveryCost = await this.deliveryPricesService.calculateCost(wilayaCode, pIds, pkIds);
        return {
            wilayaCode,
            productIds: pIds,
            packIds: pkIds,
            totalDeliveryCost,
        };
    }
    updatePrice(id, price, minDays, maxDays, body) {
        const finalPrice = price !== undefined ? price : body?.price;
        const finalMin = minDays !== undefined ? minDays : body?.estimationMinDays;
        const finalMax = maxDays !== undefined ? maxDays : body?.estimationMaxDays;
        return this.deliveryPricesService.updatePrice(id, parseFloat(finalPrice), finalMin !== undefined ? parseInt(finalMin, 10) : undefined, finalMax !== undefined ? parseInt(finalMax, 10) : undefined);
    }
    deactivate(id) {
        return this.deliveryPricesService.deactivate(id);
    }
    activate(id) {
        return this.deliveryPricesService.activate(id);
    }
    delete(id) {
        return this.deliveryPricesService.delete(id);
    }
};
exports.DeliveryPricesController = DeliveryPricesController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get active delivery prices' }),
    (0, common_1.Get)('active'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('size')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], DeliveryPricesController.prototype, "getActive", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get products without delivery prices' }),
    (0, common_1.Get)('products/without-prices'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], DeliveryPricesController.prototype, "getProductsWithoutPrices", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get packs without delivery prices' }),
    (0, common_1.Get)('packs/without-prices'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], DeliveryPricesController.prototype, "getPacksWithoutPrices", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get delivery price for product and wilaya' }),
    (0, common_1.Get)('product/:productId/wilaya/:wilayaId'),
    __param(0, (0, common_1.Param)('productId')),
    __param(1, (0, common_1.Param)('wilayaId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], DeliveryPricesController.prototype, "getForProductAndWilaya", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get delivery price for product and region' }),
    (0, common_1.Get)('product/:productId/region/:region'),
    __param(0, (0, common_1.Param)('productId')),
    __param(1, (0, common_1.Param)('region')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], DeliveryPricesController.prototype, "getForProductAndRegion", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get delivery price for pack and wilaya' }),
    (0, common_1.Get)('pack/:packId/wilaya/:wilayaId'),
    __param(0, (0, common_1.Param)('packId')),
    __param(1, (0, common_1.Param)('wilayaId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], DeliveryPricesController.prototype, "getForPackAndWilaya", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get delivery price for pack and region' }),
    (0, common_1.Get)('pack/:packId/region/:region'),
    __param(0, (0, common_1.Param)('packId')),
    __param(1, (0, common_1.Param)('region')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], DeliveryPricesController.prototype, "getForPackAndRegion", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get delivery prices for product' }),
    (0, common_1.Get)('product/:productId'),
    __param(0, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DeliveryPricesController.prototype, "getByProduct", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get delivery prices for pack' }),
    (0, common_1.Get)('pack/:packId'),
    __param(0, (0, common_1.Param)('packId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DeliveryPricesController.prototype, "getByPack", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get delivery prices for wilaya' }),
    (0, common_1.Get)('wilaya/:wilayaId'),
    __param(0, (0, common_1.Param)('wilayaId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DeliveryPricesController.prototype, "getByWilaya", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get delivery prices for region' }),
    (0, common_1.Get)('region/:region'),
    __param(0, (0, common_1.Param)('region')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DeliveryPricesController.prototype, "getByRegion", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get delivery price by ID' }),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DeliveryPricesController.prototype, "getById", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Create delivery price for product and wilaya' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)('product/:productId/wilaya/:wilayaId'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Param)('productId')),
    __param(1, (0, common_1.Param)('wilayaId')),
    __param(2, (0, common_1.Query)('price')),
    __param(3, (0, common_1.Query)('estimationMinDays')),
    __param(4, (0, common_1.Query)('estimationMaxDays')),
    __param(5, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String, Object]),
    __metadata("design:returntype", void 0)
], DeliveryPricesController.prototype, "createForProductAndWilaya", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Create delivery price for product and region' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)('product/:productId/region/:region'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Param)('productId')),
    __param(1, (0, common_1.Param)('region')),
    __param(2, (0, common_1.Query)('price')),
    __param(3, (0, common_1.Query)('estimationMinDays')),
    __param(4, (0, common_1.Query)('estimationMaxDays')),
    __param(5, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String, Object]),
    __metadata("design:returntype", void 0)
], DeliveryPricesController.prototype, "createForProductAndRegion", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Create delivery price for pack and wilaya' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)('pack/:packId/wilaya/:wilayaId'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Param)('packId')),
    __param(1, (0, common_1.Param)('wilayaId')),
    __param(2, (0, common_1.Query)('price')),
    __param(3, (0, common_1.Query)('estimationMinDays')),
    __param(4, (0, common_1.Query)('estimationMaxDays')),
    __param(5, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String, Object]),
    __metadata("design:returntype", void 0)
], DeliveryPricesController.prototype, "createForPackAndWilaya", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Create delivery price for pack and region' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)('pack/:packId/region/:region'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Param)('packId')),
    __param(1, (0, common_1.Param)('region')),
    __param(2, (0, common_1.Query)('price')),
    __param(3, (0, common_1.Query)('estimationMinDays')),
    __param(4, (0, common_1.Query)('estimationMaxDays')),
    __param(5, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String, Object]),
    __metadata("design:returntype", void 0)
], DeliveryPricesController.prototype, "createForPackAndRegion", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Calculate delivery cost (query params)' }),
    (0, common_1.Post)('calculate'),
    __param(0, (0, common_1.Query)('wilayaCode')),
    __param(1, (0, common_1.Query)('productIds')),
    __param(2, (0, common_1.Query)('packIds')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], DeliveryPricesController.prototype, "calculate", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Calculate delivery cost (body)' }),
    (0, common_1.Post)('calculate-body'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DeliveryPricesController.prototype, "calculateBody", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Update delivery price' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Query)('price')),
    __param(2, (0, common_1.Query)('estimationMinDays')),
    __param(3, (0, common_1.Query)('estimationMaxDays')),
    __param(4, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, Object]),
    __metadata("design:returntype", void 0)
], DeliveryPricesController.prototype, "updatePrice", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Deactivate delivery price' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id/deactivate'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DeliveryPricesController.prototype, "deactivate", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Activate delivery price' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id/activate'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DeliveryPricesController.prototype, "activate", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Delete delivery price' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DeliveryPricesController.prototype, "delete", null);
exports.DeliveryPricesController = DeliveryPricesController = __decorate([
    (0, swagger_1.ApiTags)('Delivery Prices'),
    (0, common_1.Controller)('api/delivery-prices'),
    __metadata("design:paramtypes", [delivery_prices_service_1.DeliveryPricesService])
], DeliveryPricesController);
//# sourceMappingURL=delivery-prices.controller.js.map