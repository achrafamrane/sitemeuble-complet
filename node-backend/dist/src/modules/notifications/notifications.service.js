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
var NotificationsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const notifications_gateway_1 = require("./notifications.gateway");
let NotificationsService = NotificationsService_1 = class NotificationsService {
    constructor(prisma, gateway) {
        this.prisma = prisma;
        this.gateway = gateway;
        this.logger = new common_1.Logger(NotificationsService_1.name);
    }
    async getAllNotifications(page = 0, size = 50) {
        const skip = page * size;
        const [content, totalElements, unreadCount] = await Promise.all([
            this.prisma.notification.findMany({
                skip,
                take: size,
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.notification.count(),
            this.getUnreadCount(),
        ]);
        const totalPages = Math.ceil(totalElements / size);
        return {
            content,
            totalElements,
            totalPages,
            currentPage: page,
            number: page,
            size,
            unreadCount,
            first: page === 0,
            last: page >= totalPages - 1,
            empty: content.length === 0,
        };
    }
    async getAll() {
        const [content, unreadCount] = await Promise.all([
            this.prisma.notification.findMany({
                orderBy: { createdAt: 'desc' },
            }),
            this.getUnreadCount(),
        ]);
        return {
            content,
            totalElements: content.length,
            unreadCount,
            success: true,
        };
    }
    async getByType(type, page = 0, size = 50) {
        const skip = page * size;
        const [content, totalElements] = await Promise.all([
            this.prisma.notification.findMany({
                where: { type },
                skip,
                take: size,
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.notification.count({ where: { type } }),
        ]);
        const totalPages = Math.ceil(totalElements / size);
        return {
            content,
            totalElements,
            totalPages,
            currentPage: page,
            number: page,
            size,
            first: page === 0,
            last: page >= totalPages - 1,
            empty: content.length === 0,
        };
    }
    async getUnreadNotifications(page = 0, size = 50) {
        const skip = page * size;
        const [content, totalElements] = await Promise.all([
            this.prisma.notification.findMany({
                where: { read: false },
                skip,
                take: size,
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.notification.count({ where: { read: false } }),
        ]);
        const totalPages = Math.ceil(totalElements / size);
        return {
            content,
            totalElements,
            totalPages,
            currentPage: page,
            number: page,
            size,
            first: page === 0,
            last: page >= totalPages - 1,
            empty: content.length === 0,
        };
    }
    async getUnreadCount() {
        return this.prisma.notification.count({
            where: { read: false },
        });
    }
    async markAsRead(id) {
        const notif = await this.prisma.notification.findUnique({
            where: { id: BigInt(id) },
        });
        if (!notif)
            throw new common_1.NotFoundException(`Notification with ID ${id} not found`);
        return this.prisma.notification.update({
            where: { id: BigInt(id) },
            data: { read: true },
        });
    }
    async markAllAsRead() {
        await this.prisma.notification.updateMany({
            where: { read: false },
            data: { read: true },
        });
        return { message: 'All notifications marked as read' };
    }
    async deleteNotification(id) {
        await this.prisma.notification.delete({
            where: { id: BigInt(id) },
        });
    }
    async notifyNewOrder(order) {
        try {
            const message = `Nouvelle commande reçue: ${order.orderNumber} - ${order.deliveryNom} ${order.deliveryPrenom} - ${Number(order.total).toFixed(2)} DA`;
            const title = 'Nouvelle commande';
            const notif = await this.prisma.notification.create({
                data: {
                    type: 'NEW_ORDER',
                    title,
                    message,
                    orderId: BigInt(order.id),
                    orderNumber: order.orderNumber,
                    total: order.total,
                    shippingCost: order.shippingCost,
                    status: order.status,
                    deliveryNom: order.deliveryNom,
                    deliveryPrenom: order.deliveryPrenom,
                    deliveryEmail: order.deliveryEmail,
                    deliveryTelephone: order.deliveryTelephone,
                    deliveryWilaya: order.deliveryWilaya,
                    deliveryCommune: order.deliveryCommune,
                    deliveryDays: order.deliveryDays,
                    read: false,
                },
            });
            const payload = {
                id: Number(notif.id),
                type: 'NEW_ORDER',
                title,
                message,
                orderId: Number(order.id),
                orderNumber: order.orderNumber,
                total: Number(order.total),
                shippingCost: Number(order.shippingCost || 0),
                status: order.status,
                customerName: `${order.deliveryNom} ${order.deliveryPrenom}`,
                deliveryEmail: order.deliveryEmail,
                deliveryTelephone: order.deliveryTelephone,
                deliveryWilaya: order.deliveryWilaya,
                deliveryCommune: order.deliveryCommune,
                deliveryDays: order.deliveryDays,
                createdAt: new Date().toISOString(),
            };
            this.gateway.notifyNewOrder(payload);
        }
        catch (e) {
            this.logger.error(`Error notifying new order: ${e.message}`, e.stack);
        }
    }
    async notifyOrderStatusUpdate(order) {
        try {
            const message = `Statut de la commande ${order.orderNumber} mis à jour: ${order.status}`;
            const title = 'Commande mise à jour';
            await this.prisma.notification.create({
                data: {
                    type: 'ORDER_UPDATED',
                    title,
                    message,
                    orderId: BigInt(order.id),
                    orderNumber: order.orderNumber,
                    total: order.total,
                    shippingCost: order.shippingCost,
                    status: order.status,
                    deliveryNom: order.deliveryNom,
                    deliveryPrenom: order.deliveryPrenom,
                    deliveryEmail: order.deliveryEmail,
                    deliveryTelephone: order.deliveryTelephone,
                    deliveryWilaya: order.deliveryWilaya,
                    deliveryCommune: order.deliveryCommune,
                    deliveryDays: order.deliveryDays,
                    read: false,
                },
            });
            const payload = {
                type: 'ORDER_UPDATED',
                title,
                message,
                orderId: Number(order.id),
                orderNumber: order.orderNumber,
                status: order.status,
                createdAt: new Date().toISOString(),
            };
            this.gateway.notifyOrderStatusUpdate(payload);
        }
        catch (e) {
            this.logger.error(`Error notifying order status update: ${e.message}`, e.stack);
        }
    }
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = NotificationsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        notifications_gateway_1.NotificationsGateway])
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map