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
exports.PacksService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const upload_service_1 = require("../upload/upload.service");
let PacksService = class PacksService {
    constructor(prisma, uploadService) {
        this.prisma = prisma;
        this.uploadService = uploadService;
    }
    toPackDTO(pack) {
        if (!pack)
            return null;
        const products = pack.products
            ? pack.products.map((pp) => pp.product?.name).filter(Boolean)
            : [];
        let features = [];
        if (pack.features) {
            features = pack.features.split('\n').filter(Boolean);
        }
        const originalPrice = pack.originalPrice ? Number(pack.originalPrice) : 0;
        const packPrice = pack.packPrice ? Number(pack.packPrice) : 0;
        const computedSavings = originalPrice > packPrice ? originalPrice - packPrice : 0;
        const savings = pack.savings !== null && pack.savings !== undefined && Number(pack.savings) > 0
            ? Number(pack.savings)
            : computedSavings;
        return {
            id: Number(pack.id),
            name: pack.name,
            description: pack.description,
            image: pack.image,
            originalPrice,
            packPrice,
            savings,
            features,
            isAvailable: pack.isAvailable,
            validUntil: pack.validUntil,
            deliveryCompany: pack.deliveryCompany?.name || null,
            deliveryCompanyId: pack.deliveryCompanyId ? Number(pack.deliveryCompanyId) : null,
            products,
            hasPromotion: false,
        };
    }
    async getAllPacks() {
        const packs = await this.prisma.pack.findMany({
            include: {
                deliveryCompany: true,
                products: { include: { product: true } },
            },
            orderBy: { id: 'desc' },
        });
        return packs.map((p) => this.toPackDTO(p));
    }
    async getPacksPage(page = 0, size = 10) {
        const skip = page * size;
        const [content, totalElements] = await Promise.all([
            this.prisma.pack.findMany({
                skip,
                take: size,
                include: {
                    deliveryCompany: true,
                    products: { include: { product: true } },
                },
                orderBy: { id: 'desc' },
            }),
            this.prisma.pack.count(),
        ]);
        const totalPages = Math.ceil(totalElements / size);
        return {
            content: content.map((p) => this.toPackDTO(p)),
            totalElements,
            totalPages,
            size,
            number: page,
            first: page === 0,
            last: page >= totalPages - 1,
            empty: content.length === 0,
        };
    }
    async getAvailablePacks() {
        const packs = await this.prisma.pack.findMany({
            where: { isAvailable: true },
            include: {
                deliveryCompany: true,
                products: { include: { product: true } },
            },
        });
        return packs.map((p) => this.toPackDTO(p));
    }
    async getValidPacks() {
        const packs = await this.prisma.pack.findMany({
            where: {
                isAvailable: true,
                OR: [
                    { validUntil: null },
                    { validUntil: { gte: new Date() } },
                ],
            },
            include: {
                deliveryCompany: true,
                products: { include: { product: true } },
            },
        });
        return packs.map((p) => this.toPackDTO(p));
    }
    async getPacksOrderBySavings() {
        const packs = await this.prisma.pack.findMany({
            where: { isAvailable: true },
            orderBy: { savings: 'desc' },
            include: {
                deliveryCompany: true,
                products: { include: { product: true } },
            },
        });
        return packs.map((p) => this.toPackDTO(p));
    }
    async searchPacksByName(name) {
        const packs = await this.prisma.pack.findMany({
            where: { name: { contains: name, mode: 'insensitive' } },
            include: {
                deliveryCompany: true,
                products: { include: { product: true } },
            },
        });
        return packs.map((p) => this.toPackDTO(p));
    }
    async getPackById(id) {
        const pack = await this.prisma.pack.findUnique({
            where: { id: BigInt(id) },
            include: {
                deliveryCompany: true,
                products: { include: { product: true } },
            },
        });
        if (!pack)
            throw new common_1.NotFoundException(`Pack with ID ${id} not found`);
        return this.toPackDTO(pack);
    }
    async createPack(data) {
        const originalPrice = Number(data.originalPrice) || 0;
        const packPrice = Number(data.packPrice) || 0;
        const computedSavings = originalPrice > packPrice ? originalPrice - packPrice : 0;
        const savings = data.savings !== undefined && Number(data.savings) > 0
            ? Number(data.savings)
            : computedSavings;
        const features = Array.isArray(data.features) ? data.features.join('\n') : data.features;
        const pack = await this.prisma.pack.create({
            data: {
                name: data.name,
                description: data.description,
                image: data.image,
                originalPrice,
                packPrice,
                savings,
                features,
                isAvailable: data.isAvailable !== undefined ? data.isAvailable : true,
                validUntil: data.validUntil ? new Date(data.validUntil) : null,
                deliveryCompanyId: data.deliveryCompanyId ? BigInt(data.deliveryCompanyId) : null,
            },
            include: {
                deliveryCompany: true,
                products: { include: { product: true } },
            },
        });
        if (data.productIds && Array.isArray(data.productIds)) {
            for (const prodId of data.productIds) {
                await this.prisma.packProduct.create({
                    data: {
                        packId: pack.id,
                        productId: BigInt(prodId),
                        quantity: 1,
                    },
                });
            }
        }
        return this.getPackById(pack.id);
    }
    async updatePack(id, data) {
        const existing = await this.getPackById(id);
        const updateData = {};
        if (data.name !== undefined)
            updateData.name = data.name;
        if (data.description !== undefined)
            updateData.description = data.description;
        if (data.image !== undefined)
            updateData.image = data.image;
        if (data.originalPrice !== undefined)
            updateData.originalPrice = Number(data.originalPrice);
        if (data.packPrice !== undefined)
            updateData.packPrice = Number(data.packPrice);
        const origPrice = data.originalPrice !== undefined ? Number(data.originalPrice) : Number(existing.originalPrice || 0);
        const pPrice = data.packPrice !== undefined ? Number(data.packPrice) : Number(existing.packPrice || 0);
        const autoSavings = origPrice > pPrice ? origPrice - pPrice : 0;
        updateData.savings = data.savings !== undefined && Number(data.savings) > 0 ? Number(data.savings) : autoSavings;
        if (data.features !== undefined) {
            updateData.features = Array.isArray(data.features) ? data.features.join('\n') : data.features;
        }
        if (data.isAvailable !== undefined)
            updateData.isAvailable = data.isAvailable;
        if (data.validUntil !== undefined) {
            updateData.validUntil = data.validUntil ? new Date(data.validUntil) : null;
        }
        if (data.deliveryCompanyId !== undefined) {
            updateData.deliveryCompanyId = data.deliveryCompanyId ? BigInt(data.deliveryCompanyId) : null;
        }
        await this.prisma.pack.update({
            where: { id: BigInt(id) },
            data: updateData,
        });
        if (data.image !== undefined && existing.image && existing.image !== data.image) {
            try {
                this.uploadService.deleteFile(existing.image);
            }
            catch (err) { }
        }
        return this.getPackById(id);
    }
    async deletePack(id) {
        const pack = await this.getPackById(id);
        await this.prisma.packProduct
            .deleteMany({
            where: { packId: BigInt(id) },
        })
            .catch(() => { });
        await this.prisma.deliveryPrice
            .deleteMany({
            where: { packId: BigInt(id) },
        })
            .catch(() => { });
        await this.prisma.pack.delete({
            where: { id: BigInt(id) },
        });
        if (pack.image) {
            try {
                this.uploadService.deleteFile(pack.image);
            }
            catch (err) {
                console.error(`Failed to delete pack image file ${pack.image}:`, err);
            }
        }
    }
    async addProductToPack(packId, productId, quantity = 1) {
        await this.prisma.packProduct.upsert({
            where: {
                packId_productId: {
                    packId: BigInt(packId),
                    productId: BigInt(productId),
                },
            },
            update: { quantity },
            create: {
                packId: BigInt(packId),
                productId: BigInt(productId),
                quantity,
            },
        });
        return this.getPackById(packId);
    }
    async removeProductFromPack(packId, productId) {
        await this.prisma.packProduct.deleteMany({
            where: {
                packId: BigInt(packId),
                productId: BigInt(productId),
            },
        });
        return this.getPackById(packId);
    }
    async togglePackAvailability(id) {
        const pack = await this.getPackById(id);
        await this.prisma.pack.update({
            where: { id: BigInt(id) },
            data: { isAvailable: !pack.isAvailable },
        });
        return this.getPackById(id);
    }
};
exports.PacksService = PacksService;
exports.PacksService = PacksService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        upload_service_1.UploadService])
], PacksService);
//# sourceMappingURL=packs.service.js.map