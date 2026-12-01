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
exports.ProductColorsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let ProductColorsService = class ProductColorsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getAll() {
        return this.prisma.productColor.findMany();
    }
    async getById(id) {
        const color = await this.prisma.productColor.findUnique({
            where: { id: BigInt(id) },
        });
        if (!color)
            throw new common_1.NotFoundException(`Product color ${id} not found`);
        return color;
    }
    async getByProductId(productId) {
        return this.prisma.productColor.findMany({
            where: { productId: BigInt(productId) },
        });
    }
    async create(data) {
        return this.prisma.productColor.create({
            data: {
                name: data.name,
                hex: data.hex,
                productId: BigInt(data.productId),
            },
        });
    }
    async update(id, data) {
        await this.getById(id);
        return this.prisma.productColor.update({
            where: { id: BigInt(id) },
            data: {
                name: data.name,
                hex: data.hex,
            },
        });
    }
    async delete(id) {
        await this.getById(id);
        await this.prisma.productColor.delete({
            where: { id: BigInt(id) },
        });
    }
    async deleteByProductId(productId) {
        await this.prisma.productColor.deleteMany({
            where: { productId: BigInt(productId) },
        });
    }
    async countByProductId(productId) {
        return this.prisma.productColor.count({
            where: { productId: BigInt(productId) },
        });
    }
};
exports.ProductColorsService = ProductColorsService;
exports.ProductColorsService = ProductColorsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ProductColorsService);
//# sourceMappingURL=product-colors.service.js.map