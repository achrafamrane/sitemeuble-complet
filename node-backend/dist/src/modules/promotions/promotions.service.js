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
exports.PromotionsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let PromotionsService = class PromotionsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    toPromotionDTO(p) {
        if (!p)
            return null;
        return {
            id: Number(p.id),
            name: p.name,
            description: p.description,
            type: p.type,
            discount: p.discount ? Number(p.discount) : 0,
            code: p.code,
            validFrom: p.validFrom,
            validUntil: p.validUntil,
            isActive: p.isActive,
            minOrderAmount: p.minOrderAmount ? Number(p.minOrderAmount) : null,
            scope: p.scope,
            applicableCategories: p.applicableCategories
                ? p.applicableCategories.map((c) => c.category?.slug || c.category?.name || c.categoryId)
                : [],
            applicableProducts: p.applicableProducts
                ? p.applicableProducts.map((pr) => pr.product?.name || pr.productId)
                : [],
        };
    }
    async getAll() {
        const list = await this.prisma.promotion.findMany({
            include: {
                applicableCategories: { include: { category: true } },
                applicableProducts: { include: { product: true } },
            },
            orderBy: { id: 'desc' },
        });
        return list.map((p) => this.toPromotionDTO(p));
    }
    async getActive() {
        const now = new Date();
        const list = await this.prisma.promotion.findMany({
            where: {
                isActive: true,
                validFrom: { lte: now },
                validUntil: { gte: now },
            },
            include: {
                applicableCategories: { include: { category: true } },
                applicableProducts: { include: { product: true } },
            },
            orderBy: { id: 'desc' },
        });
        return list.map((p) => this.toPromotionDTO(p));
    }
    async getActiveCount() {
        const now = new Date();
        return this.prisma.promotion.count({
            where: {
                isActive: true,
                validFrom: { lte: now },
                validUntil: { gte: now },
            },
        });
    }
    async getById(id) {
        const p = await this.prisma.promotion.findUnique({
            where: { id: BigInt(id) },
            include: {
                applicableCategories: { include: { category: true } },
                applicableProducts: { include: { product: true } },
            },
        });
        if (!p)
            throw new common_1.NotFoundException(`Promotion ${id} not found`);
        return this.toPromotionDTO(p);
    }
    async getByCode(code) {
        const p = await this.prisma.promotion.findUnique({
            where: { code },
            include: {
                applicableCategories: { include: { category: true } },
                applicableProducts: { include: { product: true } },
            },
        });
        if (!p)
            throw new common_1.NotFoundException(`Promotion with code ${code} not found`);
        return this.toPromotionDTO(p);
    }
    async getActiveByCode(code) {
        const now = new Date();
        const p = await this.prisma.promotion.findFirst({
            where: {
                code,
                isActive: true,
                validFrom: { lte: now },
                validUntil: { gte: now },
            },
            include: {
                applicableCategories: { include: { category: true } },
                applicableProducts: { include: { product: true } },
            },
        });
        if (!p)
            throw new common_1.NotFoundException(`Active promotion with code ${code} not found`);
        return this.toPromotionDTO(p);
    }
    async getByType(type) {
        const list = await this.prisma.promotion.findMany({
            where: { type },
            include: {
                applicableCategories: { include: { category: true } },
                applicableProducts: { include: { product: true } },
            },
        });
        return list.map((p) => this.toPromotionDTO(p));
    }
    async getExpired() {
        const now = new Date();
        const list = await this.prisma.promotion.findMany({
            where: { validUntil: { lt: now } },
            include: {
                applicableCategories: { include: { category: true } },
                applicableProducts: { include: { product: true } },
            },
        });
        return list.map((p) => this.toPromotionDTO(p));
    }
    async create(data) {
        const promotion = await this.prisma.promotion.create({
            data: {
                title: data.title || data.name,
                description: data.description,
                type: data.type,
                discount: data.discount,
                code: data.code,
                validFrom: new Date(data.validFrom),
                validUntil: new Date(data.validUntil),
                isActive: data.isActive !== undefined ? data.isActive : true,
                minOrderAmount: data.minOrderAmount,
                scope: data.scope,
            },
        });
        if (data.categoryIds && Array.isArray(data.categoryIds)) {
            for (const catId of data.categoryIds) {
                await this.prisma.promotionCategory.create({
                    data: {
                        promotionId: promotion.id,
                        categoryId: BigInt(catId),
                    },
                });
            }
        }
        if (data.productIds && Array.isArray(data.productIds)) {
            for (const prodId of data.productIds) {
                await this.prisma.promotionProduct.create({
                    data: {
                        promotionId: promotion.id,
                        productId: BigInt(prodId),
                    },
                });
            }
        }
        return this.getById(promotion.id);
    }
    async update(id, data) {
        await this.getById(id);
        await this.prisma.promotion.update({
            where: { id: BigInt(id) },
            data: {
                title: data.title || data.name,
                description: data.description,
                type: data.type,
                discount: data.discount,
                code: data.code,
                validFrom: data.validFrom ? new Date(data.validFrom) : undefined,
                validUntil: data.validUntil ? new Date(data.validUntil) : undefined,
                isActive: data.isActive,
                minOrderAmount: data.minOrderAmount,
                scope: data.scope,
            },
        });
        return this.getById(id);
    }
    async delete(id) {
        await this.getById(id);
        await this.prisma.promotion.delete({
            where: { id: BigInt(id) },
        });
    }
    async toggle(id) {
        const p = await this.getById(id);
        await this.prisma.promotion.update({
            where: { id: BigInt(id) },
            data: { isActive: !p.isActive },
        });
        return this.getById(id);
    }
    async validateCode(code, orderAmount) {
        const promo = await this.getActiveByCode(code);
        if (promo.minOrderAmount && orderAmount < promo.minOrderAmount) {
            throw new common_1.BadRequestException(`Order amount must be at least ${promo.minOrderAmount} to apply this promo code`);
        }
        return {
            valid: true,
            promotion: promo,
        };
    }
    async calculateDiscount(code, orderAmount) {
        const promo = await this.getActiveByCode(code);
        let discountAmount = 0;
        if (promo.type === 'PERCENTAGE') {
            discountAmount = (orderAmount * promo.discount) / 100;
        }
        else if (promo.type === 'FIXED_AMOUNT') {
            discountAmount = Math.min(promo.discount, orderAmount);
        }
        else if (promo.type === 'FREE_SHIPPING') {
            discountAmount = 0;
        }
        const finalAmount = Math.max(0, orderAmount - discountAmount);
        return {
            discountAmount,
            finalAmount,
            promotion: promo,
        };
    }
    async getByScope(scope) {
        const list = await this.prisma.promotion.findMany({
            where: { scope },
            include: {
                applicableCategories: { include: { category: true } },
                applicableProducts: { include: { product: true } },
            },
        });
        return list.map((p) => this.toPromotionDTO(p));
    }
};
exports.PromotionsService = PromotionsService;
exports.PromotionsService = PromotionsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PromotionsService);
//# sourceMappingURL=promotions.service.js.map