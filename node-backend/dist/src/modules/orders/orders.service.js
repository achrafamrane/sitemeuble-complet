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
var OrdersService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrdersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const notifications_service_1 = require("../notifications/notifications.service");
const whatsapp_service_1 = require("../whatsapp/whatsapp.service");
const tracking_service_1 = require("../tracking/tracking.service");
const crypto_1 = require("crypto");
let OrdersService = OrdersService_1 = class OrdersService {
    constructor(prisma, notificationsService, whatsAppService, trackingService) {
        this.prisma = prisma;
        this.notificationsService = notificationsService;
        this.whatsAppService = whatsAppService;
        this.trackingService = trackingService;
        this.logger = new common_1.Logger(OrdersService_1.name);
        this.wilayasMap = null;
    }
    generateOrderNumber() {
        return 'AM' + (0, crypto_1.randomBytes)(4).toString('hex').toUpperCase();
    }
    async getWilayasMap() {
        if (!this.wilayasMap) {
            try {
                const wilayas = await this.prisma.wilaya.findMany();
                const map = new Map();
                for (const w of wilayas) {
                    map.set(w.code, w.name);
                    map.set(w.code.toLowerCase(), w.name);
                    map.set(w.name.toLowerCase(), w.name);
                }
                this.wilayasMap = map;
            }
            catch (e) {
                this.logger.warn(`Could not load wilayas map: ${e.message}`);
                this.wilayasMap = new Map();
            }
        }
        return this.wilayasMap;
    }
    toOrderDTO(order, wilayaMap) {
        if (!order)
            return null;
        const items = order.items
            ? order.items.map((item) => ({
                id: Number(item.id),
                quantity: item.quantity,
                unitPrice: Number(item.unitPrice),
                totalPrice: Number(item.totalPrice),
                selectedColor: item.selectedColor,
                productId: item.productId ? Number(item.productId) : null,
                productName: item.product?.name || null,
                productImage: item.product?.image || null,
                packId: item.packId ? Number(item.packId) : null,
                packName: item.pack?.name || null,
                packImage: item.pack?.image || null,
                product: item.product
                    ? {
                        id: Number(item.product.id),
                        name: item.product.name,
                        price: Number(item.product.price),
                        description: item.product.description || '',
                        image: item.product.image || null,
                        category: item.product.category?.slug || item.product.category || '',
                        inStock: item.product.inStock ?? true,
                        rating: item.product.rating ? Number(item.product.rating) : 0,
                    }
                    : null,
                pack: item.pack
                    ? {
                        id: Number(item.pack.id),
                        name: item.pack.name,
                        packPrice: Number(item.pack.packPrice),
                        image: item.pack.image || null,
                        isAvailable: item.pack.isAvailable ?? true,
                    }
                    : null,
            }))
            : [];
        let wilayaName = order.deliveryWilaya;
        if (order.deliveryWilaya && wilayaMap) {
            wilayaName =
                wilayaMap.get(order.deliveryWilaya) ||
                    wilayaMap.get(order.deliveryWilaya.toLowerCase()) ||
                    order.deliveryWilaya;
        }
        return {
            id: Number(order.id),
            orderNumber: order.orderNumber,
            total: Number(order.total),
            shippingCost: Number(order.shippingCost || 0),
            status: order.status,
            deliveryNom: order.deliveryNom,
            deliveryPrenom: order.deliveryPrenom,
            deliveryEmail: order.deliveryEmail,
            deliveryTelephone: order.deliveryTelephone,
            deliveryWilaya: order.deliveryWilaya,
            deliveryWilayaName: wilayaName,
            deliveryCommune: order.deliveryCommune,
            deliveryAdresse: order.deliveryAdresse,
            deliveryDays: order.deliveryDays,
            deliveryCompany: order.deliveryCompany?.name || null,
            deliveryCompanyId: order.deliveryCompanyId ? Number(order.deliveryCompanyId) : null,
            createdAt: order.createdAt,
            updatedAt: order.updatedAt,
            items,
        };
    }
    async getAllOrders(page = 0, size = 10, search, status) {
        const skip = page * size;
        const where = {};
        if (status) {
            where.status = status;
        }
        if (search) {
            where.OR = [
                { orderNumber: { contains: search, mode: 'insensitive' } },
                { deliveryNom: { contains: search, mode: 'insensitive' } },
                { deliveryPrenom: { contains: search, mode: 'insensitive' } },
                { deliveryEmail: { contains: search, mode: 'insensitive' } },
                { deliveryTelephone: { contains: search } },
            ];
        }
        const wilayaMap = await this.getWilayasMap();
        const [content, totalElements] = await Promise.all([
            this.prisma.order.findMany({
                where,
                skip,
                take: size,
                orderBy: { createdAt: 'desc' },
                include: {
                    deliveryCompany: true,
                    items: {
                        include: { product: true, pack: true },
                    },
                },
            }),
            this.prisma.order.count({ where }),
        ]);
        const totalPages = Math.ceil(totalElements / size);
        return {
            content: content.map((o) => this.toOrderDTO(o, wilayaMap)),
            pageable: {
                pageNumber: page,
                pageSize: size,
                sort: 'createdAt: DESC',
            },
            totalElements,
            totalPages,
            size,
            number: page,
            first: page === 0,
            last: page >= totalPages - 1,
            numberOfElements: content.length,
            empty: content.length === 0,
        };
    }
    async getOrderById(id) {
        const wilayaMap = await this.getWilayasMap();
        const order = await this.prisma.order.findUnique({
            where: { id: BigInt(id) },
            include: {
                deliveryCompany: true,
                items: { include: { product: true, pack: true } },
            },
        });
        if (!order)
            throw new common_1.NotFoundException(`Order ${id} not found`);
        return this.toOrderDTO(order, wilayaMap);
    }
    async getOrderByOrderNumber(orderNumber) {
        const wilayaMap = await this.getWilayasMap();
        const order = await this.prisma.order.findUnique({
            where: { orderNumber },
            include: {
                deliveryCompany: true,
                items: { include: { product: true, pack: true } },
            },
        });
        if (!order)
            throw new common_1.NotFoundException(`Order ${orderNumber} not found`);
        return this.toOrderDTO(order, wilayaMap);
    }
    async getOrdersByEmail(email, page = 0, size = 5) {
        if (!email || !email.trim()) {
            return {
                content: [],
                pageable: {
                    pageNumber: page,
                    pageSize: size,
                    sort: 'createdAt: DESC',
                },
                totalElements: 0,
                totalPages: 0,
                size,
                number: page,
                first: true,
                last: true,
                numberOfElements: 0,
                empty: true,
            };
        }
        const skip = page * size;
        const where = { deliveryEmail: { equals: email.trim(), mode: 'insensitive' } };
        const wilayaMap = await this.getWilayasMap();
        const [content, totalElements] = await Promise.all([
            this.prisma.order.findMany({
                where,
                skip,
                take: size,
                include: {
                    deliveryCompany: true,
                    items: { include: { product: true, pack: true } },
                },
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.order.count({ where }),
        ]);
        const totalPages = Math.ceil(totalElements / size);
        return {
            content: content.map((o) => this.toOrderDTO(o, wilayaMap)),
            pageable: {
                pageNumber: page,
                pageSize: size,
                sort: 'createdAt: DESC',
            },
            totalElements,
            totalPages,
            size,
            number: page,
            first: page === 0,
            last: page >= totalPages - 1,
            numberOfElements: content.length,
            empty: content.length === 0,
        };
    }
    async getOrdersByEmailList(email) {
        if (!email || !email.trim()) {
            return [];
        }
        const wilayaMap = await this.getWilayasMap();
        const orders = await this.prisma.order.findMany({
            where: { deliveryEmail: { equals: email.trim(), mode: 'insensitive' } },
            include: {
                deliveryCompany: true,
                items: { include: { product: true, pack: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
        return orders.map((o) => this.toOrderDTO(o, wilayaMap));
    }
    async getOrdersByPhone(phone, page = 0, size = 5) {
        const cleanPhone = (phone || '').replace(/\D/g, '');
        if (!cleanPhone || cleanPhone.trim().length === 0) {
            return {
                content: [],
                pageable: {
                    pageNumber: page,
                    pageSize: size,
                    sort: 'createdAt: DESC',
                },
                totalElements: 0,
                totalPages: 0,
                size,
                number: page,
                first: true,
                last: true,
                numberOfElements: 0,
                empty: true,
            };
        }
        const skip = page * size;
        const where = { deliveryTelephone: { contains: cleanPhone } };
        const wilayaMap = await this.getWilayasMap();
        const [content, totalElements] = await Promise.all([
            this.prisma.order.findMany({
                where,
                skip,
                take: size,
                include: {
                    deliveryCompany: true,
                    items: { include: { product: true, pack: true } },
                },
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.order.count({ where }),
        ]);
        const totalPages = Math.ceil(totalElements / size);
        return {
            content: content.map((o) => this.toOrderDTO(o, wilayaMap)),
            pageable: {
                pageNumber: page,
                pageSize: size,
                sort: 'createdAt: DESC',
            },
            totalElements,
            totalPages,
            size,
            number: page,
            first: page === 0,
            last: page >= totalPages - 1,
            numberOfElements: content.length,
            empty: content.length === 0,
        };
    }
    async getOrdersByPhoneList(phone) {
        const cleanPhone = (phone || '').replace(/\D/g, '');
        if (!cleanPhone || cleanPhone.trim().length === 0) {
            return [];
        }
        const wilayaMap = await this.getWilayasMap();
        const orders = await this.prisma.order.findMany({
            where: { deliveryTelephone: { contains: cleanPhone } },
            include: {
                deliveryCompany: true,
                items: { include: { product: true, pack: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
        return orders.map((o) => this.toOrderDTO(o, wilayaMap));
    }
    async getOrdersByStatus(status, page = 0, size = 10) {
        return this.getAllOrders(page, size, undefined, status);
    }
    async getOrdersByDateRange(startDate, endDate) {
        const wilayaMap = await this.getWilayasMap();
        const start = new Date(startDate);
        const end = new Date(endDate);
        const orders = await this.prisma.order.findMany({
            where: {
                createdAt: {
                    gte: start,
                    lte: end,
                },
            },
            include: {
                deliveryCompany: true,
                items: { include: { product: true, pack: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
        return orders.map((o) => this.toOrderDTO(o, wilayaMap));
    }
    async getOrdersByEmailAndStatus(email, status) {
        if (!email || !email.trim()) {
            return [];
        }
        const wilayaMap = await this.getWilayasMap();
        const orders = await this.prisma.order.findMany({
            where: {
                deliveryEmail: { equals: email.trim(), mode: 'insensitive' },
                status: { equals: status, mode: 'insensitive' },
            },
            include: {
                deliveryCompany: true,
                items: { include: { product: true, pack: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
        return orders.map((o) => this.toOrderDTO(o, wilayaMap));
    }
    async getCountByStatus(status) {
        return this.prisma.order.count({
            where: { status },
        });
    }
    async createOrder(data, clientContext) {
        let orderNumber = this.generateOrderNumber();
        let exists = await this.prisma.order.findUnique({ where: { orderNumber } });
        while (exists) {
            orderNumber = this.generateOrderNumber();
            exists = await this.prisma.order.findUnique({ where: { orderNumber } });
        }
        const itemsData = data.items || [];
        let itemsTotal = 0;
        const resolvedItems = [];
        for (const item of itemsData) {
            const quantity = Number(item.quantity || 1);
            let unitPrice = Number(item.unitPrice || 0);
            let productId = item.productId || item.product?.id;
            let packId = item.packId || item.pack?.id;
            if (productId) {
                const prod = await this.prisma.product.findUnique({
                    where: { id: BigInt(productId) },
                });
                if (prod) {
                    if (!unitPrice) {
                        unitPrice = prod.discountPrice ? Number(prod.discountPrice) : Number(prod.price);
                    }
                }
            }
            else if (packId) {
                const pack = await this.prisma.pack.findUnique({
                    where: { id: BigInt(packId) },
                });
                if (pack) {
                    if (!unitPrice) {
                        unitPrice = Number(pack.packPrice);
                    }
                }
            }
            const totalPrice = quantity * unitPrice;
            itemsTotal += totalPrice;
            resolvedItems.push({
                quantity,
                unitPrice,
                totalPrice,
                productId: productId ? BigInt(productId) : null,
                packId: packId ? BigInt(packId) : null,
                selectedColor: item.selectedColor || null,
            });
        }
        let shippingCost = Number(data.shippingCost || 0);
        const wilayaCode = data.deliveryWilaya || data.wilaya;
        if (shippingCost === 0 && wilayaCode) {
            const wilaya = await this.prisma.wilaya.findFirst({
                where: {
                    OR: [
                        { code: wilayaCode },
                        { name: { equals: wilayaCode, mode: 'insensitive' } },
                    ],
                },
            });
            if (wilaya) {
                for (const item of resolvedItems) {
                    if (item.productId) {
                        const priceW = await this.prisma.deliveryPrice.findFirst({
                            where: { productId: item.productId, wilayaId: wilaya.id, active: true },
                        });
                        if (priceW) {
                            shippingCost += Number(priceW.price);
                        }
                        else {
                            const priceR = await this.prisma.deliveryPrice.findFirst({
                                where: { productId: item.productId, region: wilaya.region, active: true },
                            });
                            if (priceR)
                                shippingCost += Number(priceR.price);
                        }
                    }
                    else if (item.packId) {
                        const priceW = await this.prisma.deliveryPrice.findFirst({
                            where: { packId: item.packId, wilayaId: wilaya.id, active: true },
                        });
                        if (priceW) {
                            shippingCost += Number(priceW.price);
                        }
                        else {
                            const priceR = await this.prisma.deliveryPrice.findFirst({
                                where: { packId: item.packId, region: wilaya.region, active: true },
                            });
                            if (priceR)
                                shippingCost += Number(priceR.price);
                        }
                    }
                }
            }
        }
        const grandTotal = itemsTotal + shippingCost;
        let pixelIdToSave = clientContext?.pixelId ||
            data?.pixelId ||
            data?.pixel ||
            data?.metaPixelId ||
            null;
        if (!pixelIdToSave || !/^\d{10,25}$/.test(String(pixelIdToSave).trim())) {
            try {
                const defaultPixel = await this.prisma.metaPixel.findFirst({
                    where: { isDefault: true, isActive: true },
                    select: { pixelId: true },
                });
                pixelIdToSave = defaultPixel?.pixelId || null;
            }
            catch { }
        }
        const createdOrder = await this.prisma.order.create({
            data: {
                orderNumber,
                total: grandTotal,
                shippingCost,
                status: data.status || 'PENDING',
                deliveryNom: data.deliveryNom || data.nom || '',
                deliveryPrenom: data.deliveryPrenom || data.prenom || '',
                deliveryEmail: data.deliveryEmail || data.email || '',
                deliveryTelephone: data.deliveryTelephone || data.telephone || '',
                deliveryWilaya: data.deliveryWilaya || data.wilaya || '',
                deliveryCommune: data.deliveryCommune || data.commune || '',
                deliveryAdresse: data.deliveryAdresse || data.adresse || '',
                deliveryDays: data.deliveryDays ? Number(data.deliveryDays) : 5,
                deliveryCompanyId: data.deliveryCompanyId ? BigInt(data.deliveryCompanyId) : null,
                metaPixelId: pixelIdToSave ? String(pixelIdToSave).trim() : null,
                items: {
                    create: resolvedItems,
                },
            },
            include: {
                deliveryCompany: true,
                items: { include: { product: true, pack: true } },
            },
        });
        await this.notificationsService.notifyNewOrder(createdOrder);
        this.whatsAppService
            .sendOrderConfirmation(createdOrder)
            .catch((err) => this.logger.error(`Failed to send WhatsApp confirmation: ${err.message}`));
        this.trackingService
            .trackPurchase({
            order: createdOrder,
            clientIp: clientContext?.clientIp,
            userAgent: clientContext?.userAgent,
            pixelId: pixelIdToSave ? String(pixelIdToSave).trim() : undefined,
            fbclid: data.fbclid || clientContext?.fbclid,
            fbc: data.fbc || clientContext?.fbc,
            fbp: data.fbp || clientContext?.fbp,
            eventSourceUrl: data.eventSourceUrl || clientContext?.eventSourceUrl,
        })
            .catch((err) => this.logger.error(`Failed to send server-side tracking: ${err.message}`));
        return {
            success: true,
            message: 'Commande créée avec succès',
            orderNumber: createdOrder.orderNumber,
            orderId: Number(createdOrder.id),
            total: Number(createdOrder.total),
            status: createdOrder.status,
            createdAt: createdOrder.createdAt,
            items: createdOrder.items.map((i) => ({
                id: Number(i.id),
                quantity: i.quantity,
                unitPrice: Number(i.unitPrice),
                totalPrice: Number(i.totalPrice),
                selectedColor: i.selectedColor,
                productId: i.productId ? Number(i.productId) : null,
                productName: i.product?.name || null,
                productImage: i.product?.image || null,
                packId: i.packId ? Number(i.packId) : null,
                packName: i.pack?.name || null,
                packImage: i.pack?.image || null,
                product: i.product
                    ? {
                        id: Number(i.product.id),
                        name: i.product.name,
                        price: Number(i.product.price),
                        image: i.product.image || null,
                    }
                    : null,
                pack: i.pack
                    ? {
                        id: Number(i.pack.id),
                        name: i.pack.name,
                        packPrice: Number(i.pack.packPrice),
                        image: i.pack.image || null,
                    }
                    : null,
            })),
        };
    }
    async updateOrderStatus(id, status) {
        await this.getOrderById(id);
        const updated = await this.prisma.order.update({
            where: { id: BigInt(id) },
            data: { status },
            include: {
                deliveryCompany: true,
                items: { include: { product: true, pack: true } },
            },
        });
        await this.notificationsService.notifyOrderStatusUpdate(updated);
        this.whatsAppService
            .sendOrderStatusUpdate(updated, status)
            .catch((err) => this.logger.error(`Failed to send WhatsApp status update: ${err.message}`));
        const wilayaMap = await this.getWilayasMap();
        return this.toOrderDTO(updated, wilayaMap);
    }
    async updateOrderDeliveryDays(id, deliveryDays) {
        await this.getOrderById(id);
        const updated = await this.prisma.order.update({
            where: { id: BigInt(id) },
            data: { deliveryDays },
            include: {
                deliveryCompany: true,
                items: { include: { product: true, pack: true } },
            },
        });
        const wilayaMap = await this.getWilayasMap();
        return this.toOrderDTO(updated, wilayaMap);
    }
    async updateOrder(id, data) {
        await this.getOrderById(id);
        const updated = await this.prisma.order.update({
            where: { id: BigInt(id) },
            data: {
                deliveryNom: data.deliveryNom,
                deliveryPrenom: data.deliveryPrenom,
                deliveryEmail: data.deliveryEmail,
                deliveryTelephone: data.deliveryTelephone,
                deliveryWilaya: data.deliveryWilaya,
                deliveryCommune: data.deliveryCommune,
                deliveryAdresse: data.deliveryAdresse,
                deliveryDays: data.deliveryDays,
            },
            include: {
                deliveryCompany: true,
                items: { include: { product: true, pack: true } },
            },
        });
        const wilayaMap = await this.getWilayasMap();
        return this.toOrderDTO(updated, wilayaMap);
    }
    async deleteOrder(id) {
        const orderId = BigInt(id);
        await this.getOrderById(id);
        await this.prisma.$transaction(async (tx) => {
            await tx.orderItem.deleteMany({
                where: { orderId },
            });
            await tx.order.delete({
                where: { id: orderId },
            });
        });
    }
    async getTodayStatistics() {
        const now = new Date();
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);
        const [ordersCount, revenueAgg] = await Promise.all([
            this.prisma.order.count({
                where: { createdAt: { gte: startOfDay, lt: endOfDay } },
            }),
            this.prisma.order.aggregate({
                where: { createdAt: { gte: startOfDay, lt: endOfDay } },
                _sum: { total: true },
            }),
        ]);
        return {
            ordersCount,
            revenue: revenueAgg._sum.total ? Number(revenueAgg._sum.total) : 0,
            trendPercentage: 0,
            isPositive: true,
        };
    }
    async getMonthStatistics() {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
        const [ordersCount, revenueAgg] = await Promise.all([
            this.prisma.order.count({
                where: {
                    status: 'CONFIRMED',
                    createdAt: { gte: startOfMonth, lt: endOfMonth },
                },
            }),
            this.prisma.order.aggregate({
                where: {
                    status: 'CONFIRMED',
                    createdAt: { gte: startOfMonth, lt: endOfMonth },
                },
                _sum: { total: true },
            }),
        ]);
        return {
            ordersCount,
            revenue: revenueAgg._sum.total ? Number(revenueAgg._sum.total) : 0,
            trendPercentage: 0,
            isPositive: true,
        };
    }
    async getYearStatistics() {
        const now = new Date();
        const startOfYear = new Date(now.getFullYear(), 0, 1);
        const endOfYear = new Date(now.getFullYear() + 1, 0, 1);
        const [ordersCount, revenueAgg] = await Promise.all([
            this.prisma.order.count({
                where: {
                    status: 'CONFIRMED',
                    createdAt: { gte: startOfYear, lt: endOfYear },
                },
            }),
            this.prisma.order.aggregate({
                where: {
                    status: 'CONFIRMED',
                    createdAt: { gte: startOfYear, lt: endOfYear },
                },
                _sum: { total: true },
            }),
        ]);
        return {
            ordersCount,
            revenue: revenueAgg._sum.total ? Number(revenueAgg._sum.total) : 0,
            trendPercentage: 0,
            isPositive: true,
        };
    }
    async getMonthlySales(monthsCount = 6) {
        const monthNames = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
        const now = new Date();
        const results = [];
        for (let i = monthsCount - 1; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const nextD = new Date(d.getFullYear(), d.getMonth() + 1, 1);
            const agg = await this.prisma.order.aggregate({
                where: {
                    status: 'CONFIRMED',
                    createdAt: { gte: d, lt: nextD },
                },
                _sum: { total: true },
            });
            results.push({
                year: d.getFullYear(),
                month: d.getMonth() + 1,
                monthName: monthNames[d.getMonth()],
                sales: agg._sum.total ? Number(agg._sum.total) : 0,
            });
        }
        return results;
    }
    async getWeeklyOrdersStatistics() {
        const dayNames = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
        const now = new Date();
        const results = [];
        for (let i = 6; i >= 0; i--) {
            const targetDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
            const nextDate = new Date(targetDate.getTime() + 24 * 60 * 60 * 1000);
            const count = await this.prisma.order.count({
                where: {
                    createdAt: { gte: targetDate, lt: nextDate },
                },
            });
            results.push({
                day: dayNames[targetDate.getDay()],
                orders: count,
                date: targetDate.toISOString().split('T')[0],
            });
        }
        return results;
    }
    async getDeliveriesByRegion() {
        const regions = ['Nord', 'Sud', 'Est', 'Ouest'];
        const results = [];
        for (const r of regions) {
            const wilayas = await this.prisma.wilaya.findMany({
                where: { region: { equals: r, mode: 'insensitive' } },
                select: { code: true, name: true },
            });
            const codes = wilayas.map((w) => w.code);
            const names = wilayas.map((w) => w.name);
            const total = await this.prisma.order.count({
                where: {
                    OR: [
                        { deliveryWilaya: { in: codes } },
                        { deliveryWilaya: { in: names } },
                    ],
                },
            });
            results.push({
                region: r,
                total,
            });
        }
        return results;
    }
    async getConfirmedOrdersByWilaya() {
        const orders = await this.prisma.order.groupBy({
            by: ['deliveryWilaya'],
            where: { status: 'CONFIRMED' },
            _count: { id: true },
            orderBy: { _count: { id: 'desc' } },
        });
        return orders.map((o) => ({
            wilaya: o.deliveryWilaya || 'Inconnu',
            count: o._count.id,
        }));
    }
};
exports.OrdersService = OrdersService;
exports.OrdersService = OrdersService = OrdersService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        notifications_service_1.NotificationsService,
        whatsapp_service_1.WhatsAppService,
        tracking_service_1.TrackingService])
], OrdersService);
//# sourceMappingURL=orders.service.js.map