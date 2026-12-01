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
exports.CategoriesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const categories_service_1 = require("./categories.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let CategoriesController = class CategoriesController {
    constructor(categoriesService) {
        this.categoriesService = categoriesService;
    }
    getAllCategories() {
        return this.categoriesService.getAllCategories();
    }
    getPopularCategories() {
        return this.categoriesService.getCategoriesOrderedByProductCount();
    }
    getActiveCategories() {
        return this.categoriesService.getActiveCategories();
    }
    getInactiveCategories() {
        return this.categoriesService.getInactiveCategories();
    }
    getActivePopularCategories() {
        return this.categoriesService.getActiveCategoriesOrderedByProductCount();
    }
    getActiveCategoryBySlug(slug) {
        return this.categoriesService.getActiveCategoryBySlug(slug);
    }
    searchActiveCategories(query) {
        return this.categoriesService.searchActiveCategories(query || '');
    }
    async getActiveCategoriesCount() {
        const activeCount = await this.categoriesService.getActiveCategoriesCount();
        return { activeCount };
    }
    async getInactiveCategoriesCount() {
        const inactiveCount = await this.categoriesService.getInactiveCategoriesCount();
        return { inactiveCount };
    }
    async getCategoriesCount() {
        const count = await this.categoriesService.getCategoriesCount();
        return { count };
    }
    async testCategories() {
        const count = await this.categoriesService.getCategoriesCount();
        const categories = await this.categoriesService.getAllCategories();
        return {
            success: true,
            count,
            categoriesCount: categories.length,
            message: 'Categories system is working correctly',
            firstCategory: categories[0] || null,
        };
    }
    searchCategories(query) {
        return this.categoriesService.searchCategories(query || '');
    }
    getCategoryBySlug(slug) {
        return this.categoriesService.getCategoryBySlug(slug);
    }
    getCategoryById(id) {
        return this.categoriesService.getCategoryById(id);
    }
    createCategory(data) {
        return this.categoriesService.createCategory(data);
    }
    async recalculateCounts() {
        await this.categoriesService.updateAllCategoryProductCounts();
        return { message: 'Successfully recalculated product counts for all categories' };
    }
    toggleCategoryStatus(id) {
        return this.categoriesService.toggleCategoryStatus(id);
    }
    activateCategory(id) {
        return this.categoriesService.activateCategory(id);
    }
    deactivateCategory(id) {
        return this.categoriesService.deactivateCategory(id);
    }
    updateCategory(id, data) {
        return this.categoriesService.updateCategory(id, data);
    }
    deleteCategory(id) {
        return this.categoriesService.deleteCategory(id);
    }
};
exports.CategoriesController = CategoriesController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get all categories' }),
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], CategoriesController.prototype, "getAllCategories", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get popular categories' }),
    (0, common_1.Get)('popular'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], CategoriesController.prototype, "getPopularCategories", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get active categories' }),
    (0, common_1.Get)('active'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], CategoriesController.prototype, "getActiveCategories", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get inactive categories' }),
    (0, common_1.Get)('inactive'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], CategoriesController.prototype, "getInactiveCategories", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get active popular categories' }),
    (0, common_1.Get)('active/popular'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], CategoriesController.prototype, "getActivePopularCategories", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get active category by slug' }),
    (0, common_1.Get)('active/slug/:slug'),
    __param(0, (0, common_1.Param)('slug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CategoriesController.prototype, "getActiveCategoryBySlug", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Search active categories' }),
    (0, common_1.Get)('active/search'),
    __param(0, (0, common_1.Query)('q')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CategoriesController.prototype, "searchActiveCategories", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get active categories count' }),
    (0, common_1.Get)('active/count'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CategoriesController.prototype, "getActiveCategoriesCount", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get inactive categories count' }),
    (0, common_1.Get)('inactive/count'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CategoriesController.prototype, "getInactiveCategoriesCount", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get categories count' }),
    (0, common_1.Get)('count'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CategoriesController.prototype, "getCategoriesCount", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Test categories endpoint' }),
    (0, common_1.Get)('test'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CategoriesController.prototype, "testCategories", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Search categories' }),
    (0, common_1.Get)('search'),
    __param(0, (0, common_1.Query)('q')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CategoriesController.prototype, "searchCategories", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get category by slug' }),
    (0, common_1.Get)('slug/:slug'),
    __param(0, (0, common_1.Param)('slug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CategoriesController.prototype, "getCategoryBySlug", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get category by ID' }),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CategoriesController.prototype, "getCategoryById", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Create category' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], CategoriesController.prototype, "createCategory", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Recalculate product counts' }),
    (0, common_1.Post)('recalculate-counts'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CategoriesController.prototype, "recalculateCounts", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Toggle category status' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id/toggle-status'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CategoriesController.prototype, "toggleCategoryStatus", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Activate category' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id/activate'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CategoriesController.prototype, "activateCategory", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Deactivate category' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id/deactivate'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CategoriesController.prototype, "deactivateCategory", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Update category' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], CategoriesController.prototype, "updateCategory", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Delete category' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CategoriesController.prototype, "deleteCategory", null);
exports.CategoriesController = CategoriesController = __decorate([
    (0, swagger_1.ApiTags)('Categories'),
    (0, common_1.Controller)('api/categories'),
    __metadata("design:paramtypes", [categories_service_1.CategoriesService])
], CategoriesController);
//# sourceMappingURL=categories.controller.js.map