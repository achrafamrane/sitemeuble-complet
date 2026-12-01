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
exports.WilayasController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const wilayas_service_1 = require("./wilayas.service");
let WilayasController = class WilayasController {
    constructor(wilayasService) {
        this.wilayasService = wilayasService;
    }
    getAllWilayas() {
        return this.wilayasService.getAllWilayas();
    }
    getAllWilayasOrderedByName() {
        return this.wilayasService.getAllWilayasOrderedByName();
    }
    getAllRegions() {
        return this.wilayasService.getAllRegions();
    }
    getWilayasCount() {
        return this.wilayasService.getWilayasCount();
    }
    searchWilayasByName(name) {
        return this.wilayasService.searchWilayasByName(name || '');
    }
    getCommunesByWilayaCode(code) {
        return this.wilayasService.getCommunesByWilayaCode(code);
    }
    getWilayaByCode(code) {
        return this.wilayasService.getWilayaByCode(code);
    }
    getWilayaByName(name) {
        return this.wilayasService.getWilayaByName(name);
    }
    existsByCode(code) {
        return this.wilayasService.existsByCode(code);
    }
    existsByName(name) {
        return this.wilayasService.existsByName(name);
    }
    getWilayasByRegion(region) {
        return this.wilayasService.getWilayasByRegion(region);
    }
    getWilayasCountByRegion(region) {
        return this.wilayasService.getWilayasCountByRegion(region);
    }
    getWilayaByCodeAndRegion(code, region) {
        return this.wilayasService.getWilayaByCodeAndRegion(code, region);
    }
    getWilayaByNameAndRegion(name, region) {
        return this.wilayasService.getWilayaByNameAndRegion(name, region);
    }
    async testWilayas() {
        const count = await this.wilayasService.getWilayasCount();
        const wilayas = await this.wilayasService.getAllWilayas();
        const regions = await this.wilayasService.getAllRegions();
        return {
            success: true,
            count,
            wilayasCount: wilayas.length,
            regions,
            message: 'Wilayas system is working correctly',
            firstWilaya: wilayas[0] || null,
        };
    }
    getWilayaById(id) {
        return this.wilayasService.getWilayaById(id);
    }
    createWilaya(data) {
        return this.wilayasService.createWilaya(data);
    }
    updateWilaya(id, data) {
        return this.wilayasService.updateWilaya(id, data);
    }
    deleteWilaya(id) {
        return this.wilayasService.deleteWilaya(id);
    }
};
exports.WilayasController = WilayasController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get all wilayas' }),
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], WilayasController.prototype, "getAllWilayas", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get all wilayas ordered by name' }),
    (0, common_1.Get)('ordered-by-name'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], WilayasController.prototype, "getAllWilayasOrderedByName", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get all regions' }),
    (0, common_1.Get)('regions'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], WilayasController.prototype, "getAllRegions", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get wilayas count' }),
    (0, common_1.Get)('count'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], WilayasController.prototype, "getWilayasCount", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Search wilayas by name' }),
    (0, common_1.Get)('search'),
    __param(0, (0, common_1.Query)('name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], WilayasController.prototype, "searchWilayasByName", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get communes by wilaya code' }),
    (0, common_1.Get)(':code/communes'),
    __param(0, (0, common_1.Param)('code')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], WilayasController.prototype, "getCommunesByWilayaCode", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get wilaya by code' }),
    (0, common_1.Get)('code/:code'),
    __param(0, (0, common_1.Param)('code')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], WilayasController.prototype, "getWilayaByCode", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get wilaya by name' }),
    (0, common_1.Get)('name/:name'),
    __param(0, (0, common_1.Param)('name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], WilayasController.prototype, "getWilayaByName", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Check if wilaya exists by code' }),
    (0, common_1.Get)('exists/code/:code'),
    __param(0, (0, common_1.Param)('code')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], WilayasController.prototype, "existsByCode", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Check if wilaya exists by name' }),
    (0, common_1.Get)('exists/name/:name'),
    __param(0, (0, common_1.Param)('name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], WilayasController.prototype, "existsByName", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get wilayas by region' }),
    (0, common_1.Get)('region/:region'),
    __param(0, (0, common_1.Param)('region')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], WilayasController.prototype, "getWilayasByRegion", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get wilayas count by region' }),
    (0, common_1.Get)('region/:region/count'),
    __param(0, (0, common_1.Param)('region')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], WilayasController.prototype, "getWilayasCountByRegion", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get wilaya by code and region' }),
    (0, common_1.Get)('code/:code/region/:region'),
    __param(0, (0, common_1.Param)('code')),
    __param(1, (0, common_1.Param)('region')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], WilayasController.prototype, "getWilayaByCodeAndRegion", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get wilaya by name and region' }),
    (0, common_1.Get)('name/:name/region/:region'),
    __param(0, (0, common_1.Param)('name')),
    __param(1, (0, common_1.Param)('region')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], WilayasController.prototype, "getWilayaByNameAndRegion", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Test endpoint' }),
    (0, common_1.Get)('test'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], WilayasController.prototype, "testWilayas", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get wilaya by ID' }),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], WilayasController.prototype, "getWilayaById", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Create wilaya' }),
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], WilayasController.prototype, "createWilaya", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Update wilaya' }),
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], WilayasController.prototype, "updateWilaya", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Delete wilaya' }),
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], WilayasController.prototype, "deleteWilaya", null);
exports.WilayasController = WilayasController = __decorate([
    (0, swagger_1.ApiTags)('Wilayas'),
    (0, common_1.Controller)('api/wilayas'),
    __metadata("design:paramtypes", [wilayas_service_1.WilayasService])
], WilayasController);
//# sourceMappingURL=wilayas.controller.js.map