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
exports.OrderItemsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const order_items_service_1 = require("./order-items.service");
let OrderItemsController = class OrderItemsController {
    constructor(orderItemsService) {
        this.orderItemsService = orderItemsService;
    }
    getAll() {
        return this.orderItemsService.getAll();
    }
    getTopSelling(limit = '5') {
        return this.orderItemsService.getTopSellingProducts(parseInt(limit, 10));
    }
    getTopSellingPacks(limit = '5') {
        return this.orderItemsService.getTopSellingPacks(parseInt(limit, 10));
    }
    getByOrderId(orderId) {
        return this.orderItemsService.getByOrderId(orderId);
    }
    getByOrderIdWithDetails(orderId) {
        return this.orderItemsService.getByOrderIdWithDetails(orderId);
    }
    getByProductId(productId) {
        return this.orderItemsService.getByProductId(productId);
    }
    async isProductInOrder(orderId, productId) {
        const exists = await this.orderItemsService.isProductInOrder(orderId, productId);
        return { orderId, productId, exists };
    }
    async getCountByOrder(orderId) {
        const count = await this.orderItemsService.getCountByOrder(orderId);
        return { orderId, count, itemCount: count };
    }
    async getTotalQuantityByProduct(productId) {
        const totalQuantity = await this.orderItemsService.getTotalQuantityByProduct(productId);
        return { productId, totalQuantity };
    }
    async getTotalValueByOrder(orderId) {
        const totalValue = await this.orderItemsService.getTotalValueByOrder(orderId);
        return { orderId, totalValue };
    }
    async getTotalValueByProduct(productId) {
        const totalValue = await this.orderItemsService.getTotalValueByProduct(productId);
        return { productId, totalValue };
    }
    getById(id) {
        return this.orderItemsService.getById(id);
    }
    create(data) {
        return this.orderItemsService.create(data);
    }
    updateQuantity(id, quantity) {
        return this.orderItemsService.updateQuantity(id, parseInt(quantity, 10));
    }
    updateUnitPrice(id, unitPrice) {
        return this.orderItemsService.updateUnitPrice(id, parseFloat(unitPrice));
    }
    update(id, data) {
        return this.orderItemsService.update(id, data);
    }
    deleteAllFromOrder(orderId) {
        return this.orderItemsService.deleteAllFromOrder(orderId);
    }
    deleteProductFromOrder(orderId, productId) {
        return this.orderItemsService.deleteProductFromOrder(orderId, productId);
    }
    delete(id) {
        return this.orderItemsService.delete(id);
    }
};
exports.OrderItemsController = OrderItemsController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get all order items' }),
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], OrderItemsController.prototype, "getAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get top selling products' }),
    (0, common_1.Get)('top-selling'),
    __param(0, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], OrderItemsController.prototype, "getTopSelling", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get top selling packs' }),
    (0, common_1.Get)('top-selling-packs'),
    __param(0, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], OrderItemsController.prototype, "getTopSellingPacks", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get order items by order ID' }),
    (0, common_1.Get)('order/:orderId'),
    __param(0, (0, common_1.Param)('orderId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], OrderItemsController.prototype, "getByOrderId", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get order items by order ID with details' }),
    (0, common_1.Get)('order/:orderId/with-details'),
    __param(0, (0, common_1.Param)('orderId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], OrderItemsController.prototype, "getByOrderIdWithDetails", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get order items by product ID' }),
    (0, common_1.Get)('product/:productId'),
    __param(0, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], OrderItemsController.prototype, "getByProductId", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Check if product is in order' }),
    (0, common_1.Get)('order/:orderId/product/:productId/exists'),
    __param(0, (0, common_1.Param)('orderId')),
    __param(1, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], OrderItemsController.prototype, "isProductInOrder", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get count by order' }),
    (0, common_1.Get)('order/:orderId/count'),
    __param(0, (0, common_1.Param)('orderId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], OrderItemsController.prototype, "getCountByOrder", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get total quantity by product' }),
    (0, common_1.Get)('product/:productId/total-quantity'),
    __param(0, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], OrderItemsController.prototype, "getTotalQuantityByProduct", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get total value by order' }),
    (0, common_1.Get)('order/:orderId/total-value'),
    __param(0, (0, common_1.Param)('orderId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], OrderItemsController.prototype, "getTotalValueByOrder", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get total value by product' }),
    (0, common_1.Get)('product/:productId/total-value'),
    __param(0, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], OrderItemsController.prototype, "getTotalValueByProduct", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get order item by ID' }),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], OrderItemsController.prototype, "getById", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Create order item' }),
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], OrderItemsController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Update quantity' }),
    (0, common_1.Put)(':id/quantity'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Query)('quantity')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], OrderItemsController.prototype, "updateQuantity", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Update unit price' }),
    (0, common_1.Put)(':id/unit-price'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Query)('unitPrice')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], OrderItemsController.prototype, "updateUnitPrice", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Update order item' }),
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], OrderItemsController.prototype, "update", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Delete all items from order' }),
    (0, common_1.Delete)('order/:orderId/all'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('orderId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], OrderItemsController.prototype, "deleteAllFromOrder", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Delete product from order' }),
    (0, common_1.Delete)('order/:orderId/product/:productId'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('orderId')),
    __param(1, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], OrderItemsController.prototype, "deleteProductFromOrder", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Delete order item' }),
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], OrderItemsController.prototype, "delete", null);
exports.OrderItemsController = OrderItemsController = __decorate([
    (0, swagger_1.ApiTags)('Order Items'),
    (0, common_1.Controller)('api/order-items'),
    __metadata("design:paramtypes", [order_items_service_1.OrderItemsService])
], OrderItemsController);
//# sourceMappingURL=order-items.controller.js.map