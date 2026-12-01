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
exports.MetaPixelsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const meta_pixels_service_1 = require("./meta-pixels.service");
const create_meta_pixel_dto_1 = require("./dto/create-meta-pixel.dto");
const update_meta_pixel_dto_1 = require("./dto/update-meta-pixel.dto");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let MetaPixelsController = class MetaPixelsController {
    constructor(metaPixelsService) {
        this.metaPixelsService = metaPixelsService;
    }
    findAll() {
        return this.metaPixelsService.findAll();
    }
    findOne(id) {
        return this.metaPixelsService.findOne(id);
    }
    create(dto) {
        return this.metaPixelsService.create(dto);
    }
    update(id, dto) {
        return this.metaPixelsService.update(id, dto);
    }
    toggleActive(id) {
        return this.metaPixelsService.toggleActive(id);
    }
    toggleDefault(id) {
        return this.metaPixelsService.toggleDefault(id);
    }
    delete(id) {
        return this.metaPixelsService.delete(id);
    }
};
exports.MetaPixelsController = MetaPixelsController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'List all Meta pixels (tokens masked)' }),
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], MetaPixelsController.prototype, "findAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get single Meta pixel details' }),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], MetaPixelsController.prototype, "findOne", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Register a new Meta pixel with encrypted access token' }),
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_meta_pixel_dto_1.CreateMetaPixelDto]),
    __metadata("design:returntype", void 0)
], MetaPixelsController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Update Meta pixel metadata or token' }),
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, update_meta_pixel_dto_1.UpdateMetaPixelDto]),
    __metadata("design:returntype", void 0)
], MetaPixelsController.prototype, "update", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Toggle pixel active status' }),
    (0, common_1.Patch)(':id/toggle'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], MetaPixelsController.prototype, "toggleActive", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Toggle pixel default status (only one can be default)' }),
    (0, common_1.Patch)(':id/toggle-default'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], MetaPixelsController.prototype, "toggleDefault", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Delete a Meta pixel configuration' }),
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], MetaPixelsController.prototype, "delete", null);
exports.MetaPixelsController = MetaPixelsController = __decorate([
    (0, swagger_1.ApiTags)('Meta Pixels'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Controller)('api/meta-pixels'),
    __metadata("design:paramtypes", [meta_pixels_service_1.MetaPixelsService])
], MetaPixelsController);
//# sourceMappingURL=meta-pixels.controller.js.map