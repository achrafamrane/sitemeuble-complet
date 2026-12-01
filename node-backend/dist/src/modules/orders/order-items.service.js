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
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderItemsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let OrderItemsService = class OrderItemsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    toOrderItemDTO(item) {
        if (!item)
            return null;
        return {
            id: Number(item.id),
            quantity: item.quantity,
            unitPrice: Number(item.unitPrice),
            totalPrice: Number(item.totalPrice),
            orderId: Number(item.orderId),
            productId: item.productId ? Number(item.productId) : null,
            productName: item.product?.name || null,
            productImage: item.product?.image || null,
            packId: item.packId ? Number(item.packId) : null,
            packName: item.pack?.name || null,
            packImage: item.pack?.image || null,
            selectedColor: item.selectedColor || null,
            product: item.product
                ? {
                    id: Number(item.product.id),
                    name: item.product.name,
                    price: Number(item.product.price),
                    description: item.product.description || '',
                    image: item.product.image || null,
                }
                : null,
            pack: item.pack
                ? {
                    id: Number(item.pack.id),
                    name: item.pack.name,
                    packPrice: Number(item.pack.packPrice),
                    image: item.pack.image || null,
                }
                : null,
        };
    }
    async getAll() {
        const list = await this.prisma.orderItem.findMany({
            include: { product: true, pack: true },
        });
        return list.map((i) => this.toOrderItemDTO(i));
    }
    async getById(id) {
        const item = await this.prisma.orderItem.findUnique({
            where: { id: BigInt(id) },
            include: { product: true, pack: true },
        });
        if (!item)
            throw new common_1.NotFoundException(`OrderItem ${id} not found`);
        return this.toOrderItemDTO(item);
    }
    async getByOrderId(orderId) {
        const list = await this.prisma.orderItem.findMany({
            where: { orderId: BigInt(orderId) },
            include: { product: true, pack: true },
        });
        return list.map((i) => this.toOrderItemDTO(i));
    }
    async getByOrderIdWithDetails(orderId) {
        const list = await this.prisma.orderItem.findMany({
            where: { orderId: BigInt(orderId) },
            include: {
                product: { include: { category: true, images: true, availableColors: true } },
                pack: { include: { deliveryCompany: true } },
            },
        });
        return list.map((i) => this.toOrderItemDTO(i));
    }
    async getByProductId(productId) {
        const list = await this.prisma.orderItem.findMany({
            where: { productId: BigInt(productId) },
            include: { product: true },
        });
        return list.map((i) => this.toOrderItemDTO(i));
    }
    async create(data) {
        const quantity = Number(data.quantity);
        const unitPrice = Number(data.unitPrice);
        const totalPrice = quantity * unitPrice;
        const item = await this.prisma.orderItem.create({
            data: {
                quantity,
                unitPrice,
                totalPrice,
                orderId: BigInt(data.orderId),
                productId: data.productId ? BigInt(data.productId) : null,
                packId: data.packId ? BigInt(data.packId) : null,
                selectedColor: data.selectedColor,
            },
            include: { product: true, pack: true },
        });
        return this.toOrderItemDTO(item);
    }
    async update(id, data) {
        const item = await this.getById(id);
        const quantity = data.quantity !== undefined ? Number(data.quantity) : item.quantity;
        const unitPrice = data.unitPrice !== undefined ? Number(data.unitPrice) : item.unitPrice;
        const totalPrice = quantity * unitPrice;
        const updated = await this.prisma.orderItem.update({
            where: { id: BigInt(id) },
            data: {
                quantity,
                unitPrice,
                totalPrice,
                selectedColor: data.selectedColor !== undefined ? data.selectedColor : item.selectedColor,
            },
            include: { product: true, pack: true },
        });
        return this.toOrderItemDTO(updated);
    }
    async updateQuantity(id, quantity) {
        const item = await this.getById(id);
        const totalPrice = quantity * item.unitPrice;
        const updated = await this.prisma.orderItem.update({
            where: { id: BigInt(id) },
            data: { quantity, totalPrice },
            include: { product: true, pack: true },
        });
        return this.toOrderItemDTO(updated);
    }
    async updateUnitPrice(id, unitPrice) {
        const item = await this.getById(id);
        const totalPrice = item.quantity * unitPrice;
        const updated = await this.prisma.orderItem.update({
            where: { id: BigInt(id) },
            data: { unitPrice, totalPrice },
            include: { product: true, pack: true },
        });
        return this.toOrderItemDTO(updated);
    }
    async delete(id) {
        await this.getById(id);
        await this.prisma.orderItem.delete({
            where: { id: BigInt(id) },
        });
    }
    async deleteAllFromOrder(orderId) {
        await this.prisma.orderItem.deleteMany({
            where: { orderId: BigInt(orderId) },
        });
    }
    async deleteProductFromOrder(orderId, productId) {
        await this.prisma.orderItem.deleteMany({
            where: { orderId: BigInt(orderId), productId: BigInt(productId) },
        });
    }
    async isProductInOrder(orderId, productId) {
        const count = await this.prisma.orderItem.count({
            where: { orderId: BigInt(orderId), productId: BigInt(productId) },
        });
        return count > 0;
    }
    async getCountByOrder(orderId) {
        return this.prisma.orderItem.count({
            where: { orderId: BigInt(orderId) },
        });
    }
    async getTotalQuantityByProduct(productId) {
        const agg = await this.prisma.orderItem.aggregate({
            where: { productId: BigInt(productId) },
            _sum: { quantity: true },
        });
        return agg._sum.quantity || 0;
    }
    async getTotalValueByOrder(orderId) {
        const agg = await this.prisma.orderItem.aggregate({
            where: { orderId: BigInt(orderId) },
            _sum: { totalPrice: true },
        });
        return agg._sum.totalPrice ? Number(agg._sum.totalPrice) : 0;
    }
    async getTotalValueByProduct(productId) {
        const agg = await this.prisma.orderItem.aggregate({
            where: { productId: BigInt(productId) },
            _sum: { totalPrice: true },
        });
        return agg._sum.totalPrice ? Number(agg._sum.totalPrice) : 0;
    }
    async getTopSellingProducts(limit = 5) {
        const items = await this.prisma.orderItem.groupBy({
            by: ['productId'],
            where: { productId: { not: null } },
            _sum: { quantity: true, totalPrice: true },
            orderBy: { _sum: { quantity: 'desc' } },
            take: limit,
        });
        const result = [];
        for (const item of items) {
            if (item.productId) {
                const product = await this.prisma.product.findUnique({
                    where: { id: item.productId },
                });
                result.push({
                    productId: Number(item.productId),
                    productName: product?.name || 'Unknown',
                    image: product?.image || null,
                    totalQuantity: item._sum.quantity || 0,
                    totalRevenue: item._sum.totalPrice ? Number(item._sum.totalPrice) : 0,
                });
            }
        }
        return result;
    }
    async getTopSellingPacks(limit = 5) {
        const items = await this.prisma.orderItem.groupBy({
            by: ['packId'],
            where: { packId: { not: null } },
            _sum: { quantity: true, totalPrice: true },
            orderBy: { _sum: { quantity: 'desc' } },
            take: limit,
        });
        const result = [];
        for (const item of items) {
            if (item.packId) {
                const pack = await this.prisma.pack.findUnique({
                    where: { id: item.packId },
                });
                result.push({
                    packId: Number(item.packId),
                    packName: pack?.name || 'Unknown',
                    image: pack?.image || null,
                    totalQuantity: item._sum.quantity || 0,
                    totalRevenue: item._sum.totalPrice ? Number(item._sum.totalPrice) : 0,
                });
            }
        }
        return result;
    }
};
exports.OrderItemsService = OrderItemsService;
exports.OrderItemsService = OrderItemsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], OrderItemsService);
//# sourceMappingURL=order-items.service.js.map