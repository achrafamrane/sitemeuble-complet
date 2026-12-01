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
exports.ProductsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const products_service_1 = require("./products.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let ProductsController = class ProductsController {
    constructor(productsService) {
        this.productsService = productsService;
    }
    getAllProducts(page = '0', size = '10', sortBy = 'id', sortDir = 'asc') {
        return this.productsService.getAllProducts(parseInt(page, 10), parseInt(size, 10), sortBy, sortDir);
    }
    getFeaturedProducts() {
        return this.productsService.getFeaturedProducts();
    }
    getInStockProducts(page = '0', size = '10') {
        return this.productsService.getInStockProducts(parseInt(page, 10), parseInt(size, 10));
    }
    getProductsByCategory(categorySlug, page = '0', size = '10') {
        return this.productsService.getProductsByCategory(categorySlug, parseInt(page, 10), parseInt(size, 10));
    }
    searchProducts(search, category, minPrice, maxPrice, inStock, page = '0', size = '10', sortBy = 'name', sortDir = 'asc') {
        return this.productsService.searchProducts(search, category, minPrice ? parseFloat(minPrice) : undefined, maxPrice ? parseFloat(maxPrice) : undefined, inStock !== undefined ? inStock === 'true' : undefined, parseInt(page, 10), parseInt(size, 10), sortBy, sortDir);
    }
    getTopRatedProducts(page = '0', size = '10') {
        return this.productsService.getTopRatedProducts(parseInt(page, 10), parseInt(size, 10));
    }
    getDiscountedProducts() {
        return this.productsService.getDiscountedProducts();
    }
    getProductStatistics() {
        return this.productsService.getProductStatistics();
    }
    async getActiveProductsCount() {
        return this.productsService.getActiveProductsCount();
    }
    async getInactiveProductsCount() {
        return this.productsService.getInactiveProductsCount();
    }
    getActiveProducts(page = '0', size = '10', sortBy = 'id', sortDir = 'asc') {
        return this.productsService.getActiveProducts(parseInt(page, 10), parseInt(size, 10), sortBy, sortDir);
    }
    getInactiveProducts(page = '0', size = '10', sortBy = 'id', sortDir = 'asc') {
        return this.productsService.getInactiveProducts(parseInt(page, 10), parseInt(size, 10), sortBy, sortDir);
    }
    getActiveProductsByCategory(categorySlug, page = '0', size = '10') {
        return this.productsService.getActiveProductsByCategory(categorySlug, parseInt(page, 10), parseInt(size, 10));
    }
    getActiveFeaturedProducts() {
        return this.productsService.getActiveFeaturedProducts();
    }
    getActiveInStockProducts(page = '0', size = '10') {
        return this.productsService.getActiveInStockProducts(parseInt(page, 10), parseInt(size, 10));
    }
    searchActiveProducts(search, category, minPrice, maxPrice, inStock, page = '0', size = '10', sortBy = 'name', sortDir = 'asc') {
        return this.productsService.searchActiveProducts(search, category, minPrice ? parseFloat(minPrice) : undefined, maxPrice ? parseFloat(maxPrice) : undefined, inStock !== undefined ? inStock === 'true' : undefined, parseInt(page, 10), parseInt(size, 10), sortBy, sortDir);
    }
    getActiveTopRatedProducts(page = '0', size = '10') {
        return this.productsService.getActiveTopRatedProducts(parseInt(page, 10), parseInt(size, 10));
    }
    getActiveDiscountedProducts() {
        return this.productsService.getActiveDiscountedProducts();
    }
    getSimilarByCategory(productId, categoryId) {
        return this.productsService.getSimilarProducts(productId, categoryId);
    }
    getSimilarByCategorySlug(productId, categorySlug) {
        return this.productsService.getSimilarProducts(productId, categorySlug);
    }
    getProductsByDeliveryCompany(deliveryCompanyName) {
        return this.productsService.getProductsByDeliveryCompany(deliveryCompanyName);
    }
    getProductsWithNoDeliveryCompany() {
        return this.productsService.getProductsWithNoDeliveryCompany();
    }
    getProductsByDeliveryCompanyId(deliveryCompanyId) {
        return this.productsService.getProductsByDeliveryCompanyId(deliveryCompanyId);
    }
    getProductByName(name) {
        return this.productsService.getProductByName(name || '');
    }
    getProductById(id) {
        return this.productsService.getProductById(id);
    }
    createProduct(data) {
        return this.productsService.createProduct(data);
    }
    toggleProductStatus(id) {
        return this.productsService.toggleProductStatus(id);
    }
    activateProduct(id) {
        return this.productsService.activateProduct(id);
    }
    deactivateProduct(id) {
        return this.productsService.deactivateProduct(id);
    }
    setDeliveryCompany(id, deliveryCompanyId) {
        return this.productsService.setDeliveryCompany(id, deliveryCompanyId);
    }
    removeDeliveryCompany(id) {
        return this.productsService.removeDeliveryCompany(id);
    }
    updateProduct(id, data) {
        return this.productsService.updateProduct(id, data);
    }
    deleteProduct(id) {
        return this.productsService.deleteProduct(id);
    }
    addImageToProduct(id, image) {
        return this.productsService.addImageToProduct(id, image);
    }
    addColorToProduct(id, color) {
        return this.productsService.addColorToProduct(id, color);
    }
    removeImageFromProduct(id, imageId) {
        return this.productsService.removeImageFromProduct(id, imageId);
    }
    removeColorFromProduct(id, colorId) {
        return this.productsService.removeColorFromProduct(id, colorId);
    }
    getProductsByPromotionId(promotionId) {
        return this.productsService.getProductsByPromotionId(promotionId);
    }
    testProductsWithDeliveryCompanies() {
        return this.productsService.testProductsWithDeliveryCompanies();
    }
    testProductDeliveryCompany(id) {
        return this.productsService.testProductDeliveryCompany(id);
    }
};
exports.ProductsController = ProductsController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get all products paged' }),
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('size')),
    __param(2, (0, common_1.Query)('sortBy')),
    __param(3, (0, common_1.Query)('sortDir')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object, Object]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "getAllProducts", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get featured products' }),
    (0, common_1.Get)('featured'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "getFeaturedProducts", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get in stock products' }),
    (0, common_1.Get)('in-stock'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('size')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "getInStockProducts", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get products by category' }),
    (0, common_1.Get)('category/:categorySlug'),
    __param(0, (0, common_1.Param)('categorySlug')),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('size')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "getProductsByCategory", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Search products' }),
    (0, common_1.Get)('search'),
    __param(0, (0, common_1.Query)('search')),
    __param(1, (0, common_1.Query)('category')),
    __param(2, (0, common_1.Query)('minPrice')),
    __param(3, (0, common_1.Query)('maxPrice')),
    __param(4, (0, common_1.Query)('inStock')),
    __param(5, (0, common_1.Query)('page')),
    __param(6, (0, common_1.Query)('size')),
    __param(7, (0, common_1.Query)('sortBy')),
    __param(8, (0, common_1.Query)('sortDir')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String, Object, Object, Object, Object]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "searchProducts", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get top rated products' }),
    (0, common_1.Get)('top-rated'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('size')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "getTopRatedProducts", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get discounted products' }),
    (0, common_1.Get)('discounted'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "getDiscountedProducts", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get product statistics' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('statistics'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "getProductStatistics", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get active products count' }),
    (0, common_1.Get)('active/count'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ProductsController.prototype, "getActiveProductsCount", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get inactive products count' }),
    (0, common_1.Get)('inactive/count'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ProductsController.prototype, "getInactiveProductsCount", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get active products' }),
    (0, common_1.Get)('active'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('size')),
    __param(2, (0, common_1.Query)('sortBy')),
    __param(3, (0, common_1.Query)('sortDir')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object, Object]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "getActiveProducts", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get inactive products' }),
    (0, common_1.Get)('inactive'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('size')),
    __param(2, (0, common_1.Query)('sortBy')),
    __param(3, (0, common_1.Query)('sortDir')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object, Object]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "getInactiveProducts", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get active products by category' }),
    (0, common_1.Get)('active/category/:categorySlug'),
    __param(0, (0, common_1.Param)('categorySlug')),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('size')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "getActiveProductsByCategory", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get active featured products' }),
    (0, common_1.Get)('active/featured'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "getActiveFeaturedProducts", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get active in-stock products' }),
    (0, common_1.Get)('active/in-stock'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('size')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "getActiveInStockProducts", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Search active products' }),
    (0, common_1.Get)('active/search'),
    __param(0, (0, common_1.Query)('search')),
    __param(1, (0, common_1.Query)('category')),
    __param(2, (0, common_1.Query)('minPrice')),
    __param(3, (0, common_1.Query)('maxPrice')),
    __param(4, (0, common_1.Query)('inStock')),
    __param(5, (0, common_1.Query)('page')),
    __param(6, (0, common_1.Query)('size')),
    __param(7, (0, common_1.Query)('sortBy')),
    __param(8, (0, common_1.Query)('sortDir')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String, Object, Object, Object, Object]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "searchActiveProducts", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get active top rated products' }),
    (0, common_1.Get)('active/top-rated'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('size')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "getActiveTopRatedProducts", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get active discounted products' }),
    (0, common_1.Get)('active/discounted'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "getActiveDiscountedProducts", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get similar products by category ID' }),
    (0, common_1.Get)(':productId/similar/category/:categoryId'),
    __param(0, (0, common_1.Param)('productId')),
    __param(1, (0, common_1.Param)('categoryId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "getSimilarByCategory", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get similar products by category slug' }),
    (0, common_1.Get)(':productId/similar/category-slug/:categorySlug'),
    __param(0, (0, common_1.Param)('productId')),
    __param(1, (0, common_1.Param)('categorySlug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "getSimilarByCategorySlug", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get products by delivery company' }),
    (0, common_1.Get)('delivery-company/:deliveryCompanyName'),
    __param(0, (0, common_1.Param)('deliveryCompanyName')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "getProductsByDeliveryCompany", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get products with no delivery company' }),
    (0, common_1.Get)('no-delivery-company'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "getProductsWithNoDeliveryCompany", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get products by delivery company ID' }),
    (0, common_1.Get)('delivery-company-id/:deliveryCompanyId'),
    __param(0, (0, common_1.Param)('deliveryCompanyId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "getProductsByDeliveryCompanyId", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Search product by name' }),
    (0, common_1.Get)('search/name'),
    __param(0, (0, common_1.Query)('name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "getProductByName", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get product by ID' }),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "getProductById", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Create product' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "createProduct", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Toggle product status' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id/toggle-status'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "toggleProductStatus", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Activate product' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id/activate'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "activateProduct", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Deactivate product' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id/deactivate'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "deactivateProduct", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Set delivery company on product' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id/delivery-company/:deliveryCompanyId'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('deliveryCompanyId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "setDeliveryCompany", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Remove delivery company from product' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Delete)(':id/delivery-company'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "removeDeliveryCompany", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Update product' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "updateProduct", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Delete product' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "deleteProduct", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Add image to product' }),
    (0, common_1.Post)(':id/images'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "addImageToProduct", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Add color to product' }),
    (0, common_1.Post)(':id/colors'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "addColorToProduct", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Remove image from product' }),
    (0, common_1.Delete)(':id/images/:imageId'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('imageId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "removeImageFromProduct", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Remove color from product' }),
    (0, common_1.Delete)(':id/colors/:colorId'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('colorId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "removeColorFromProduct", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get products by promotion ID' }),
    (0, common_1.Get)('promotion/:promotionId'),
    __param(0, (0, common_1.Param)('promotionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "getProductsByPromotionId", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Test products with delivery companies' }),
    (0, common_1.Get)('test-delivery-companies'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "testProductsWithDeliveryCompanies", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Test product delivery company' }),
    (0, common_1.Get)('test-delivery-company/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "testProductDeliveryCompany", null);
exports.ProductsController = ProductsController = __decorate([
    (0, swagger_1.ApiTags)('Products'),
    (0, common_1.Controller)('api/products'),
    __metadata("design:paramtypes", [products_service_1.ProductsService])
], ProductsController);
//# sourceMappingURL=products.controller.js.map