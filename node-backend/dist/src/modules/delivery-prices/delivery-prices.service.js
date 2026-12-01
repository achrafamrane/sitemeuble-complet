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
exports.DeliveryPricesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let DeliveryPricesService = class DeliveryPricesService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    toDeliveryPriceDTO(dp) {
        if (!dp)
            return null;
        return {
            id: Number(dp.id),
            productId: dp.productId ? Number(dp.productId) : null,
            productName: dp.product?.name || null,
            packId: dp.packId ? Number(dp.packId) : null,
            packName: dp.pack?.name || null,
            wilayaId: dp.wilayaId ? Number(dp.wilayaId) : null,
            wilayaCode: dp.wilaya?.code || null,
            wilayaName: dp.wilaya?.name || null,
            region: dp.region || null,
            price: dp.price ? Number(dp.price) : 0,
            active: dp.active,
            estimationMinDays: dp.estimationMinDays,
            estimationMaxDays: dp.estimationMaxDays,
        };
    }
    async getActive(page, size) {
        const where = { active: true };
        if (page !== undefined && size !== undefined) {
            const skip = page * size;
            const [content, totalElements] = await Promise.all([
                this.prisma.deliveryPrice.findMany({
                    where,
                    skip,
                    take: size,
                    orderBy: { id: 'asc' },
                    include: { product: true, pack: true, wilaya: true },
                }),
                this.prisma.deliveryPrice.count({ where }),
            ]);
            const totalPages = Math.ceil(totalElements / size);
            return {
                content: content.map((dp) => this.toDeliveryPriceDTO(dp)),
                totalElements,
                totalPages,
                size,
                number: page,
                first: page === 0,
                last: page >= totalPages - 1,
                empty: content.length === 0,
            };
        }
        const list = await this.prisma.deliveryPrice.findMany({
            where,
            orderBy: { id: 'asc' },
            include: { product: true, pack: true, wilaya: true },
        });
        return list.map((dp) => this.toDeliveryPriceDTO(dp));
    }
    async getById(id) {
        const dp = await this.prisma.deliveryPrice.findUnique({
            where: { id: BigInt(id) },
            include: { product: true, pack: true, wilaya: true },
        });
        if (!dp)
            throw new common_1.NotFoundException(`Delivery price ${id} not found`);
        return this.toDeliveryPriceDTO(dp);
    }
    async createForProductAndWilaya(productId, wilayaId, price, minDays, maxDays) {
        const dp = await this.prisma.deliveryPrice.create({
            data: {
                productId: BigInt(productId),
                wilayaId: BigInt(wilayaId),
                price,
                estimationMinDays: minDays,
                estimationMaxDays: maxDays,
                active: true,
            },
            include: { product: true, wilaya: true },
        });
        return this.toDeliveryPriceDTO(dp);
    }
    async createForProductAndRegion(productId, region, price, minDays, maxDays) {
        const dp = await this.prisma.deliveryPrice.create({
            data: {
                productId: BigInt(productId),
                region,
                price,
                estimationMinDays: minDays,
                estimationMaxDays: maxDays,
                active: true,
            },
            include: { product: true },
        });
        return this.toDeliveryPriceDTO(dp);
    }
    async createForPackAndWilaya(packId, wilayaId, price, minDays, maxDays) {
        const dp = await this.prisma.deliveryPrice.create({
            data: {
                packId: BigInt(packId),
                wilayaId: BigInt(wilayaId),
                price,
                estimationMinDays: minDays,
                estimationMaxDays: maxDays,
                active: true,
            },
            include: { pack: true, wilaya: true },
        });
        return this.toDeliveryPriceDTO(dp);
    }
    async createForPackAndRegion(packId, region, price, minDays, maxDays) {
        const dp = await this.prisma.deliveryPrice.create({
            data: {
                packId: BigInt(packId),
                region,
                price,
                estimationMinDays: minDays,
                estimationMaxDays: maxDays,
                active: true,
            },
            include: { pack: true },
        });
        return this.toDeliveryPriceDTO(dp);
    }
    async getForProductAndWilaya(productId, wilayaId) {
        const dp = await this.prisma.deliveryPrice.findFirst({
            where: {
                productId: BigInt(productId),
                wilayaId: BigInt(wilayaId),
                active: true,
            },
            include: { product: true, wilaya: true },
        });
        if (!dp)
            throw new common_1.NotFoundException('Delivery price not found');
        return this.toDeliveryPriceDTO(dp);
    }
    async getForProductAndRegion(productId, region) {
        const dp = await this.prisma.deliveryPrice.findFirst({
            where: {
                productId: BigInt(productId),
                region: { equals: region, mode: 'insensitive' },
                active: true,
            },
            include: { product: true },
        });
        if (!dp)
            throw new common_1.NotFoundException('Delivery price not found');
        return this.toDeliveryPriceDTO(dp);
    }
    async getForPackAndWilaya(packId, wilayaId) {
        const dp = await this.prisma.deliveryPrice.findFirst({
            where: {
                packId: BigInt(packId),
                wilayaId: BigInt(wilayaId),
                active: true,
            },
            include: { pack: true, wilaya: true },
        });
        if (!dp)
            throw new common_1.NotFoundException('Delivery price not found');
        return this.toDeliveryPriceDTO(dp);
    }
    async getForPackAndRegion(packId, region) {
        const dp = await this.prisma.deliveryPrice.findFirst({
            where: {
                packId: BigInt(packId),
                region: { equals: region, mode: 'insensitive' },
                active: true,
            },
            include: { pack: true },
        });
        if (!dp)
            throw new common_1.NotFoundException('Delivery price not found');
        return this.toDeliveryPriceDTO(dp);
    }
    async getByProduct(productId) {
        const list = await this.prisma.deliveryPrice.findMany({
            where: { productId: BigInt(productId) },
            include: { product: true, wilaya: true },
        });
        return list.map((dp) => this.toDeliveryPriceDTO(dp));
    }
    async getByPack(packId) {
        const list = await this.prisma.deliveryPrice.findMany({
            where: { packId: BigInt(packId) },
            include: { pack: true, wilaya: true },
        });
        return list.map((dp) => this.toDeliveryPriceDTO(dp));
    }
    async getByWilaya(wilayaId) {
        const list = await this.prisma.deliveryPrice.findMany({
            where: { wilayaId: BigInt(wilayaId) },
            include: { product: true, pack: true, wilaya: true },
        });
        return list.map((dp) => this.toDeliveryPriceDTO(dp));
    }
    async getByRegion(region) {
        const list = await this.prisma.deliveryPrice.findMany({
            where: { region: { equals: region, mode: 'insensitive' } },
            include: { product: true, pack: true },
        });
        return list.map((dp) => this.toDeliveryPriceDTO(dp));
    }
    async updatePrice(id, price, minDays, maxDays) {
        await this.getById(id);
        const updated = await this.prisma.deliveryPrice.update({
            where: { id: BigInt(id) },
            data: {
                price,
                estimationMinDays: minDays,
                estimationMaxDays: maxDays,
            },
            include: { product: true, pack: true, wilaya: true },
        });
        return this.toDeliveryPriceDTO(updated);
    }
    async deactivate(id) {
        await this.getById(id);
        await this.prisma.deliveryPrice.update({
            where: { id: BigInt(id) },
            data: { active: false },
        });
        return { message: 'Delivery price deactivated successfully' };
    }
    async activate(id) {
        await this.getById(id);
        await this.prisma.deliveryPrice.update({
            where: { id: BigInt(id) },
            data: { active: true },
        });
        return { message: 'Delivery price activated successfully' };
    }
    async delete(id) {
        await this.getById(id);
        await this.prisma.deliveryPrice.delete({
            where: { id: BigInt(id) },
        });
    }
    async calculateCost(wilayaCode, productIds = [], packIds = []) {
        const wilaya = await this.prisma.wilaya.findUnique({
            where: { code: wilayaCode },
        });
        if (!wilaya) {
            return 0;
        }
        let total = 0;
        for (const pId of productIds) {
            const priceWilaya = await this.prisma.deliveryPrice.findFirst({
                where: { productId: BigInt(pId), wilayaId: wilaya.id, active: true },
            });
            if (priceWilaya) {
                total += Number(priceWilaya.price);
            }
            else {
                const priceRegion = await this.prisma.deliveryPrice.findFirst({
                    where: { productId: BigInt(pId), region: wilaya.region, active: true },
                });
                if (priceRegion) {
                    total += Number(priceRegion.price);
                }
            }
        }
        for (const pkId of packIds) {
            const priceWilaya = await this.prisma.deliveryPrice.findFirst({
                where: { packId: BigInt(pkId), wilayaId: wilaya.id, active: true },
            });
            if (priceWilaya) {
                total += Number(priceWilaya.price);
            }
            else {
                const priceRegion = await this.prisma.deliveryPrice.findFirst({
                    where: { packId: BigInt(pkId), region: wilaya.region, active: true },
                });
                if (priceRegion) {
                    total += Number(priceRegion.price);
                }
            }
        }
        return total;
    }
    async getProductsWithoutDeliveryPrices() {
        const products = await this.prisma.product.findMany({
            where: {
                deliveryPrices: {
                    none: {},
                },
            },
            select: {
                id: true,
                name: true,
            },
            orderBy: { id: 'asc' },
        });
        return products.map((p) => ({
            id: Number(p.id),
            name: p.name,
        }));
    }
    async getPacksWithoutDeliveryPrices() {
        const packs = await this.prisma.pack.findMany({
            where: {
                deliveryPrices: {
                    none: {},
                },
            },
            select: {
                id: true,
                name: true,
            },
            orderBy: { id: 'asc' },
        });
        return packs.map((p) => ({
            id: Number(p.id),
            name: p.name,
        }));
    }
};
exports.DeliveryPricesService = DeliveryPricesService;
exports.DeliveryPricesService = DeliveryPricesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], DeliveryPricesService);
//# sourceMappingURL=delivery-prices.service.js.map