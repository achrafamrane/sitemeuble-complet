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
exports.ClientServiceController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const client_service_service_1 = require("./client-service.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let ClientServiceController = class ClientServiceController {
    constructor(clientServiceService) {
        this.clientServiceService = clientServiceService;
    }
    getAll() {
        return this.clientServiceService.getAll();
    }
    getActive() {
        return this.clientServiceService.getActive();
    }
    search(query) {
        return this.clientServiceService.search(query || '');
    }
    getByCompany(companyName) {
        return this.clientServiceService.getByCompany(companyName);
    }
    getByExperience(experienceYears) {
        return this.clientServiceService.getByExperience(parseInt(experienceYears, 10));
    }
    getById(id) {
        return this.clientServiceService.getById(id);
    }
    create(data) {
        return this.clientServiceService.create(data);
    }
    deactivate(id) {
        return this.clientServiceService.deactivate(id);
    }
    activate(id) {
        return this.clientServiceService.activate(id);
    }
    update(id, data) {
        return this.clientServiceService.update(id, data);
    }
    delete(id) {
        return this.clientServiceService.delete(id);
    }
};
exports.ClientServiceController = ClientServiceController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get all client services' }),
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ClientServiceController.prototype, "getAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get active client service' }),
    (0, common_1.Get)('active'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ClientServiceController.prototype, "getActive", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Search client services' }),
    (0, common_1.Get)('search'),
    __param(0, (0, common_1.Query)('q')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ClientServiceController.prototype, "search", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get by company name' }),
    (0, common_1.Get)('company/:companyName'),
    __param(0, (0, common_1.Param)('companyName')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ClientServiceController.prototype, "getByCompany", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get by experience years' }),
    (0, common_1.Get)('experience/:experienceYears'),
    __param(0, (0, common_1.Param)('experienceYears')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ClientServiceController.prototype, "getByExperience", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get client service by ID' }),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ClientServiceController.prototype, "getById", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Create client service' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ClientServiceController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Deactivate client service' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id/deactivate'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ClientServiceController.prototype, "deactivate", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Activate client service' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id/activate'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ClientServiceController.prototype, "activate", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Update client service' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ClientServiceController.prototype, "update", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Delete client service' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ClientServiceController.prototype, "delete", null);
exports.ClientServiceController = ClientServiceController = __decorate([
    (0, swagger_1.ApiTags)('Client Service'),
    (0, common_1.Controller)('api/client-service'),
    __metadata("design:paramtypes", [client_service_service_1.ClientServiceService])
], ClientServiceController);
//# sourceMappingURL=client-service.controller.js.map