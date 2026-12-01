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
exports.DeliveryCompaniesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const delivery_companies_service_1 = require("./delivery-companies.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let DeliveryCompaniesController = class DeliveryCompaniesController {
    constructor(deliveryCompaniesService) {
        this.deliveryCompaniesService = deliveryCompaniesService;
    }
    getAll() {
        return this.deliveryCompaniesService.getAll();
    }
    getActive() {
        return this.deliveryCompaniesService.getActive();
    }
    getInactive() {
        return this.deliveryCompaniesService.getInactive();
    }
    search(query) {
        return this.deliveryCompaniesService.search(query || '');
    }
    searchActive(query) {
        return this.deliveryCompaniesService.searchActive(query || '');
    }
    getTimeRange(minDays = '1', maxDays = '30') {
        return this.deliveryCompaniesService.getTimeRange(parseInt(minDays, 10), parseInt(maxDays, 10));
    }
    getActiveTimeRange(minDays = '1', maxDays = '30') {
        return this.deliveryCompaniesService.getActiveTimeRange(parseInt(minDays, 10), parseInt(maxDays, 10));
    }
    getFreeDelivery() {
        return this.deliveryCompaniesService.getFreeDelivery();
    }
    getActiveFreeDelivery() {
        return this.deliveryCompaniesService.getActiveFreeDelivery();
    }
    existsByName(name) {
        return this.deliveryCompaniesService.existsByName(name);
    }
    existsByCode(code) {
        return this.deliveryCompaniesService.existsByCode(code);
    }
    async getCount() {
        const count = await this.deliveryCompaniesService.count();
        return { count };
    }
    async getActiveCount() {
        const activeCount = await this.deliveryCompaniesService.activeCount();
        return { activeCount };
    }
    async getInactiveCount() {
        const inactiveCount = await this.deliveryCompaniesService.inactiveCount();
        return { inactiveCount };
    }
    async testDeliveryCompanies() {
        const count = await this.deliveryCompaniesService.count();
        const companies = await this.deliveryCompaniesService.getAll();
        return {
            success: true,
            count,
            companiesCount: companies.length,
            message: 'Delivery companies system is working correctly',
            firstCompany: companies[0] || null,
        };
    }
    getByName(name) {
        return this.deliveryCompaniesService.getByName(name);
    }
    getByCode(code) {
        return this.deliveryCompaniesService.getByCode(code);
    }
    getById(id) {
        return this.deliveryCompaniesService.getById(id);
    }
    create(data) {
        return this.deliveryCompaniesService.create(data);
    }
    toggleStatus(id) {
        return this.deliveryCompaniesService.toggleStatus(id);
    }
    activate(id) {
        return this.deliveryCompaniesService.activate(id);
    }
    deactivate(id) {
        return this.deliveryCompaniesService.deactivate(id);
    }
    update(id, data) {
        return this.deliveryCompaniesService.update(id, data);
    }
    delete(id) {
        return this.deliveryCompaniesService.delete(id);
    }
};
exports.DeliveryCompaniesController = DeliveryCompaniesController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get all delivery companies' }),
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], DeliveryCompaniesController.prototype, "getAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get active delivery companies' }),
    (0, common_1.Get)('active'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], DeliveryCompaniesController.prototype, "getActive", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get inactive delivery companies' }),
    (0, common_1.Get)('inactive'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], DeliveryCompaniesController.prototype, "getInactive", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Search delivery companies' }),
    (0, common_1.Get)('search'),
    __param(0, (0, common_1.Query)('q')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DeliveryCompaniesController.prototype, "search", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Search active delivery companies' }),
    (0, common_1.Get)('active/search'),
    __param(0, (0, common_1.Query)('q')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DeliveryCompaniesController.prototype, "searchActive", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get delivery companies by time range' }),
    (0, common_1.Get)('time-range'),
    __param(0, (0, common_1.Query)('minDays')),
    __param(1, (0, common_1.Query)('maxDays')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], DeliveryCompaniesController.prototype, "getTimeRange", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get active delivery companies by time range' }),
    (0, common_1.Get)('active/time-range'),
    __param(0, (0, common_1.Query)('minDays')),
    __param(1, (0, common_1.Query)('maxDays')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], DeliveryCompaniesController.prototype, "getActiveTimeRange", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get companies with free delivery' }),
    (0, common_1.Get)('free-delivery'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], DeliveryCompaniesController.prototype, "getFreeDelivery", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get active companies with free delivery' }),
    (0, common_1.Get)('active/free-delivery'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], DeliveryCompaniesController.prototype, "getActiveFreeDelivery", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Check if delivery company exists by name' }),
    (0, common_1.Get)('exists/name/:name'),
    __param(0, (0, common_1.Param)('name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DeliveryCompaniesController.prototype, "existsByName", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Check if delivery company exists by code' }),
    (0, common_1.Get)('exists/code/:code'),
    __param(0, (0, common_1.Param)('code')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DeliveryCompaniesController.prototype, "existsByCode", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get delivery companies count' }),
    (0, common_1.Get)('count'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], DeliveryCompaniesController.prototype, "getCount", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get active count' }),
    (0, common_1.Get)('active/count'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], DeliveryCompaniesController.prototype, "getActiveCount", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get inactive count' }),
    (0, common_1.Get)('inactive/count'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], DeliveryCompaniesController.prototype, "getInactiveCount", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Test delivery companies system' }),
    (0, common_1.Get)('test'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], DeliveryCompaniesController.prototype, "testDeliveryCompanies", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get delivery company by name' }),
    (0, common_1.Get)('name/:name'),
    __param(0, (0, common_1.Param)('name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DeliveryCompaniesController.prototype, "getByName", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get delivery company by code' }),
    (0, common_1.Get)('code/:code'),
    __param(0, (0, common_1.Param)('code')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DeliveryCompaniesController.prototype, "getByCode", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get delivery company by ID' }),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DeliveryCompaniesController.prototype, "getById", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Create delivery company' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], DeliveryCompaniesController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Toggle status' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id/toggle-status'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DeliveryCompaniesController.prototype, "toggleStatus", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Activate delivery company' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id/activate'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DeliveryCompaniesController.prototype, "activate", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Deactivate delivery company' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id/deactivate'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DeliveryCompaniesController.prototype, "deactivate", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Update delivery company' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], DeliveryCompaniesController.prototype, "update", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Delete delivery company' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DeliveryCompaniesController.prototype, "delete", null);
exports.DeliveryCompaniesController = DeliveryCompaniesController = __decorate([
    (0, swagger_1.ApiTags)('Delivery Companies'),
    (0, common_1.Controller)('api/delivery-companies'),
    __metadata("design:paramtypes", [delivery_companies_service_1.DeliveryCompaniesService])
], DeliveryCompaniesController);
//# sourceMappingURL=delivery-companies.controller.js.map