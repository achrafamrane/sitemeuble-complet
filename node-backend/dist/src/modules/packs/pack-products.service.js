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
exports.PackProductsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let PackProductsService = class PackProductsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getAllPackProducts() {
        return this.prisma.packProduct.findMany({
            include: { product: true, pack: true },
        });
    }
    async getPackProductById(id) {
        const pp = await this.prisma.packProduct.findUnique({
            where: { id: BigInt(id) },
            include: { product: true, pack: true },
        });
        if (!pp)
            throw new common_1.NotFoundException(`PackProduct ${id} not found`);
        return pp;
    }
    async getProductsByPackId(packId) {
        return this.prisma.packProduct.findMany({
            where: { packId: BigInt(packId) },
            include: { product: true },
        });
    }
    async getProductsByPackIdWithDetails(packId) {
        return this.prisma.packProduct.findMany({
            where: { packId: BigInt(packId) },
            include: {
                product: {
                    include: { category: true, images: true, availableColors: true },
                },
            },
        });
    }
    async getPacksByProductId(productId) {
        return this.prisma.packProduct.findMany({
            where: { productId: BigInt(productId) },
            include: { pack: true },
        });
    }
    async getPacksByProductIdWithDetails(productId) {
        return this.prisma.packProduct.findMany({
            where: { productId: BigInt(productId) },
            include: {
                pack: {
                    include: { deliveryCompany: true },
                },
            },
        });
    }
    async createPackProduct(data) {
        return this.prisma.packProduct.create({
            data: {
                packId: BigInt(data.packId || data.pack?.id),
                productId: BigInt(data.productId || data.product?.id),
                quantity: data.quantity || 1,
            },
            include: { product: true, pack: true },
        });
    }
    async updatePackProduct(id, data) {
        await this.getPackProductById(id);
        return this.prisma.packProduct.update({
            where: { id: BigInt(id) },
            data: {
                quantity: data.quantity,
            },
            include: { product: true, pack: true },
        });
    }
    async deletePackProduct(id) {
        await this.getPackProductById(id);
        await this.prisma.packProduct.delete({
            where: { id: BigInt(id) },
        });
    }
    async deleteAllProductsFromPack(packId) {
        await this.prisma.packProduct.deleteMany({
            where: { packId: BigInt(packId) },
        });
    }
    async deleteProductFromPack(packId, productId) {
        await this.prisma.packProduct.deleteMany({
            where: {
                packId: BigInt(packId),
                productId: BigInt(productId),
            },
        });
    }
    async isProductInPack(packId, productId) {
        const count = await this.prisma.packProduct.count({
            where: {
                packId: BigInt(packId),
                productId: BigInt(productId),
            },
        });
        return count > 0;
    }
    async getProductCountInPack(packId) {
        return this.prisma.packProduct.count({
            where: { packId: BigInt(packId) },
        });
    }
    async getPackCountForProduct(productId) {
        return this.prisma.packProduct.count({
            where: { productId: BigInt(productId) },
        });
    }
};
exports.PackProductsService = PackProductsService;
exports.PackProductsService = PackProductsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PackProductsService);
//# sourceMappingURL=pack-products.service.js.map