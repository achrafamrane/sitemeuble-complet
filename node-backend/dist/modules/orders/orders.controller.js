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
exports.OrdersController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const orders_service_1 = require("./orders.service");
const pdf_service_1 = require("../pdf/pdf.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let OrdersController = class OrdersController {
    constructor(ordersService, pdfService) {
        this.ordersService = ordersService;
        this.pdfService = pdfService;
    }
    getAllOrders(page = '0', size = '10', search, status) {
        return this.ordersService.getAllOrders(parseInt(page, 10), parseInt(size, 10), search, status);
    }
    getTodayStatistics() {
        return this.ordersService.getTodayStatistics();
    }
    getMonthStatistics() {
        return this.ordersService.getMonthStatistics();
    }
    getYearStatistics() {
        return this.ordersService.getYearStatistics();
    }
    getMonthlySales(monthsCount = '6') {
        return this.ordersService.getMonthlySales(parseInt(monthsCount, 10));
    }
    getDeliveriesByRegion() {
        return this.ordersService.getDeliveriesByRegion();
    }
    getWeeklyOrdersStatistics() {
        return this.ordersService.getWeeklyOrdersStatistics();
    }
    getConfirmedOrdersByWilaya() {
        return this.ordersService.getConfirmedOrdersByWilaya();
    }
    getOrderByOrderNumber(orderNumber) {
        return this.ordersService.getOrderByOrderNumber(orderNumber);
    }
    getOrdersByEmail(email) {
        return this.ordersService.getOrdersByEmail(email);
    }
    getOrdersByPhone(phone) {
        return this.ordersService.getOrdersByPhone(phone);
    }
    getOrdersByStatus(status, page = '0', size = '10') {
        return this.ordersService.getOrdersByStatus(status, parseInt(page, 10), parseInt(size, 10));
    }
    async getCountByStatus(status) {
        return this.ordersService.getCountByStatus(status);
    }
    getOrderById(id) {
        return this.ordersService.getOrderById(id);
    }
    createOrder(data) {
        return this.ordersService.createOrder(data);
    }
    updateOrderStatus(id, status) {
        return this.ordersService.updateOrderStatus(id, status);
    }
    updateOrderDeliveryDays(id, deliveryDays) {
        return this.ordersService.updateOrderDeliveryDays(id, parseInt(deliveryDays, 10));
    }
    updateOrder(id, data) {
        return this.ordersService.updateOrder(id, data);
    }
    deleteOrder(id) {
        return this.ordersService.deleteOrder(id);
    }
    async downloadOrdersPdfByEmail(email, res) {
        const orders = await this.ordersService.getOrdersByEmail(email);
        const pdfBuffer = await this.pdfService.generateOrdersPdf(orders, 'email', email);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=commandes_${email}.pdf`);
        res.send(pdfBuffer);
    }
    async downloadOrdersPdfByPhone(phone, res) {
        const orders = await this.ordersService.getOrdersByPhone(phone);
        const pdfBuffer = await this.pdfService.generateOrdersPdf(orders, 'telephone', phone);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=commandes_${phone}.pdf`);
        res.send(pdfBuffer);
    }
};
exports.OrdersController = OrdersController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get all orders paged' }),
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('size')),
    __param(2, (0, common_1.Query)('search')),
    __param(3, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, String, String]),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "getAllOrders", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get today orders statistics' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('statistics/today'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "getTodayStatistics", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get month orders statistics' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('statistics/month'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "getMonthStatistics", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get year orders statistics' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('statistics/year'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "getYearStatistics", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get monthly sales statistics' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('statistics/monthly-sales'),
    __param(0, (0, common_1.Query)('monthsCount')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "getMonthlySales", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get deliveries by region' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('statistics/deliveries-by-region'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "getDeliveriesByRegion", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get weekly orders statistics' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('statistics/weekly-orders'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "getWeeklyOrdersStatistics", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get confirmed orders by wilaya' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('statistics/confirmed-by-wilaya'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "getConfirmedOrdersByWilaya", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get order by order number' }),
    (0, common_1.Get)('order-number/:orderNumber'),
    __param(0, (0, common_1.Param)('orderNumber')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "getOrderByOrderNumber", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get orders by email' }),
    (0, common_1.Get)('email/:email'),
    __param(0, (0, common_1.Param)('email')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "getOrdersByEmail", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get orders by phone' }),
    (0, common_1.Get)('phone/:phone'),
    __param(0, (0, common_1.Param)('phone')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "getOrdersByPhone", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get orders by status' }),
    (0, common_1.Get)('status/:status'),
    __param(0, (0, common_1.Param)('status')),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('size')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "getOrdersByStatus", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get orders count by status' }),
    (0, common_1.Get)('count/status/:status'),
    __param(0, (0, common_1.Param)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "getCountByStatus", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get order by ID' }),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "getOrderById", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Create new order' }),
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "createOrder", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Update order status' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id/status'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "updateOrderStatus", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Update delivery days' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id/delivery-days'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Query)('deliveryDays')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "updateOrderDeliveryDays", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Update order details' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "updateOrder", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Delete order' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "deleteOrder", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Download orders PDF by email' }),
    (0, common_1.Get)('pdf/email/:email'),
    __param(0, (0, common_1.Param)('email')),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "downloadOrdersPdfByEmail", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Download orders PDF by phone' }),
    (0, common_1.Get)('pdf/phone/:phone'),
    __param(0, (0, common_1.Param)('phone')),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "downloadOrdersPdfByPhone", null);
exports.OrdersController = OrdersController = __decorate([
    (0, swagger_1.ApiTags)('Orders'),
    (0, common_1.Controller)('api/orders'),
    __metadata("design:paramtypes", [orders_service_1.OrdersService,
        pdf_service_1.PdfService])
], OrdersController);
//# sourceMappingURL=orders.controller.js.map