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
    getOrdersByDateRange(startDate, endDate) {
        return this.ordersService.getOrdersByDateRange(startDate, endDate);
    }
    getOrderByOrderNumber(orderNumber) {
        return this.ordersService.getOrderByOrderNumber(orderNumber);
    }
    getOrdersByEmailAndStatus(email, status) {
        return this.ordersService.getOrdersByEmailAndStatus(email, status);
    }
    getOrdersByEmail(email, page = '0', size = '5') {
        return this.ordersService.getOrdersByEmail(email, parseInt(page, 10), parseInt(size, 10));
    }
    getOrdersByPhone(phone, page = '0', size = '5') {
        return this.ordersService.getOrdersByPhone(phone, parseInt(page, 10), parseInt(size, 10));
    }
    getOrdersByStatus(status, page = '0', size = '10') {
        return this.ordersService.getOrdersByStatus(status, parseInt(page, 10), parseInt(size, 10));
    }
    async getCountByStatus(status) {
        return this.ordersService.getCountByStatus(status);
    }
    debugProducts() {
        return { message: 'Debug endpoint - check console logs for product list' };
    }
    async debugPhoneNumbers() {
        const allOrders = await this.ordersService.getAllOrders(0, 1000);
        return {
            message: 'Check console for phone numbers debug info',
            count: allOrders.totalElements,
            orders: allOrders.content.map((o) => ({
                id: o.id,
                phone: o.deliveryTelephone,
                email: o.deliveryEmail,
            })),
        };
    }
    async testPhoneSearch(phone) {
        const result = await this.ordersService.getOrdersByPhone(phone, 0, 5);
        return {
            phone,
            totalElements: result.totalElements,
            orders: result.content.map((o) => ({
                id: o.id,
                phone: o.deliveryTelephone,
                email: o.deliveryEmail,
            })),
        };
    }
    async downloadOrdersPdfByEmail(email, res) {
        if (!email || !email.trim()) {
            throw new common_1.BadRequestException('Email parameter is required');
        }
        const orders = await this.ordersService.getOrdersByEmailList(email.trim());
        const pdfBuffer = await this.pdfService.generateOrdersPdf(orders, 'email', email.trim());
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=commandes_${email.trim()}.pdf`);
        res.send(pdfBuffer);
    }
    async downloadOrdersPdfByPhone(phone, res) {
        const cleanPhone = (phone || '').replace(/\D/g, '');
        if (!cleanPhone) {
            throw new common_1.BadRequestException('Valid phone number parameter is required');
        }
        const orders = await this.ordersService.getOrdersByPhoneList(cleanPhone);
        const pdfBuffer = await this.pdfService.generateOrdersPdf(orders, 'telephone', cleanPhone);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=commandes_${cleanPhone}.pdf`);
        res.send(pdfBuffer);
    }
    async downloadOrderPdfByNumber(orderNumber, res) {
        const order = await this.ordersService.getOrderByOrderNumber(orderNumber);
        const pdfBuffer = await this.pdfService.generateOrderPdf(order);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=bon_de_commande_${orderNumber}.pdf`);
        res.send(pdfBuffer);
    }
    async downloadOrdersReport(status, search, res) {
        const pageData = await this.ordersService.getAllOrders(0, 1000, search, status);
        const pdfBuffer = await this.pdfService.generateOrdersPdf(pageData.content, status ? 'statut' : (search ? 'recherche' : 'général'), status || search || 'Toutes les commandes');
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=rapport_commandes.pdf');
        res.send(pdfBuffer);
    }
    async downloadOrderPdfById(id, res) {
        const order = await this.ordersService.getOrderById(id);
        const pdfBuffer = await this.pdfService.generateOrderPdf(order);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=bon_de_commande_${order.orderNumber || id}.pdf`);
        res.send(pdfBuffer);
    }
    getOrderById(id) {
        return this.ordersService.getOrderById(id);
    }
    createOrder(data, req) {
        const rawIp = req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
            req.socket?.remoteAddress ||
            '';
        const clientIp = rawIp.replace(/^::ffff:/, '');
        const userAgent = req.headers['user-agent'] || '';
        const fbp = req.cookies?.['_fbp'] || data?.fbp;
        const rawPixelId = data?.pixelId ||
            data?.pixel ||
            data?.metaPixelId ||
            data?.facebookPixelId;
        const cleanPixelId = rawPixelId && /^\d{10,25}$/.test(String(rawPixelId).trim())
            ? String(rawPixelId).trim()
            : undefined;
        return this.ordersService.createOrder(data, {
            clientIp,
            userAgent,
            fbp,
            fbc: data?.fbc,
            fbclid: data?.fbclid,
            pixelId: cleanPixelId,
            eventSourceUrl: req.headers['referer'] || req.headers['origin'] || undefined,
        });
    }
    updateOrderStatus(id, queryStatus, bodyStatus) {
        const status = queryStatus || bodyStatus || '';
        return this.ordersService.updateOrderStatus(id, status);
    }
    updateOrderDeliveryDays(id, queryDays, bodyDays) {
        const days = queryDays
            ? parseInt(queryDays, 10)
            : typeof bodyDays === 'number'
                ? bodyDays
                : parseInt(bodyDays || '5', 10);
        return this.ordersService.updateOrderDeliveryDays(id, days);
    }
    updateOrder(id, data) {
        return this.ordersService.updateOrder(id, data);
    }
    deleteOrder(id) {
        return this.ordersService.deleteOrder(id);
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
    (0, swagger_1.ApiOperation)({ summary: 'Get orders by date range' }),
    (0, common_1.Get)('date-range'),
    __param(0, (0, common_1.Query)('startDate')),
    __param(1, (0, common_1.Query)('endDate')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "getOrdersByDateRange", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get order by order number' }),
    (0, common_1.Get)('order-number/:orderNumber'),
    __param(0, (0, common_1.Param)('orderNumber')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "getOrderByOrderNumber", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get orders by email and status' }),
    (0, common_1.Get)('email/:email/status/:status'),
    __param(0, (0, common_1.Param)('email')),
    __param(1, (0, common_1.Param)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "getOrdersByEmailAndStatus", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get orders by email with pagination' }),
    (0, common_1.Get)('email/:email'),
    __param(0, (0, common_1.Param)('email')),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('size')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "getOrdersByEmail", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get orders by phone with pagination' }),
    (0, common_1.Get)('phone/:phone'),
    __param(0, (0, common_1.Param)('phone')),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('size')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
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
    (0, swagger_1.ApiOperation)({ summary: 'Debug products list' }),
    (0, common_1.Get)('debug/products'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "debugProducts", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Debug phone numbers' }),
    (0, common_1.Get)('debug/phone-numbers'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "debugPhoneNumbers", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Test phone search' }),
    (0, common_1.Get)('debug/test-phone-search/:phone'),
    __param(0, (0, common_1.Param)('phone')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "testPhoneSearch", null);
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
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Download single order PDF by order number' }),
    (0, common_1.Get)('pdf/order/:orderNumber'),
    __param(0, (0, common_1.Param)('orderNumber')),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "downloadOrderPdfByNumber", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Download orders PDF report' }),
    (0, common_1.Get)('pdf/report'),
    __param(0, (0, common_1.Query)('status')),
    __param(1, (0, common_1.Query)('search')),
    __param(2, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "downloadOrdersReport", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Download single order PDF by ID' }),
    (0, common_1.Get)(':id/pdf'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "downloadOrderPdfById", null);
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
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "createOrder", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Update order status' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id/status'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Query)('status')),
    __param(2, (0, common_1.Body)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "updateOrderStatus", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Update delivery days' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id/delivery-days'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Query)('deliveryDays')),
    __param(2, (0, common_1.Body)('deliveryDays')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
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
exports.OrdersController = OrdersController = __decorate([
    (0, swagger_1.ApiTags)('Orders'),
    (0, common_1.Controller)('api/orders'),
    __metadata("design:paramtypes", [orders_service_1.OrdersService,
        pdf_service_1.PdfService])
], OrdersController);
//# sourceMappingURL=orders.controller.js.map