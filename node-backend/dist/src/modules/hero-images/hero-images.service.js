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
exports.HeroImagesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const fs_1 = require("fs");
const path_1 = require("path");
let HeroImagesService = class HeroImagesService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    toHeroImageDTO(img) {
        if (!img)
            return null;
        let url = img.imageUrl;
        if (url && !url.startsWith('http://') && !url.startsWith('https://')) {
            const baseUrl = (process.env.APP_URL || process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 8089}`).replace(/\/+$/, '');
            const clean = url.startsWith('/') ? url : `/${url}`;
            url = `${baseUrl}${clean}`;
        }
        return {
            id: Number(img.id),
            imageUrl: url,
            isPrimary: Boolean(img.isPrimary),
            sortOrder: img.sortOrder ?? 0,
            createdAt: img.createdAt,
            updatedAt: img.updatedAt,
        };
    }
    async getAll() {
        const list = await this.prisma.heroImage.findMany({
            orderBy: { sortOrder: 'asc' },
        });
        return list.map((i) => this.toHeroImageDTO(i));
    }
    async getPrimary() {
        const img = await this.prisma.heroImage.findFirst({
            where: { isPrimary: true },
            orderBy: { sortOrder: 'asc' },
        });
        if (!img) {
            const first = await this.prisma.heroImage.findFirst({
                orderBy: { sortOrder: 'asc' },
            });
            return this.toHeroImageDTO(first);
        }
        return this.toHeroImageDTO(img);
    }
    async getById(id) {
        const img = await this.prisma.heroImage.findUnique({
            where: { id: BigInt(id) },
        });
        if (!img)
            throw new common_1.NotFoundException(`Hero image with ID ${id} not found`);
        return this.toHeroImageDTO(img);
    }
    async create(imageUrl, isPrimary = false, sortOrder) {
        const count = await this.prisma.heroImage.count();
        const shouldBePrimary = isPrimary || count === 0;
        if (shouldBePrimary) {
            await this.prisma.heroImage.updateMany({
                data: { isPrimary: false },
            });
        }
        let finalSortOrder = sortOrder;
        if (finalSortOrder === undefined || finalSortOrder === null) {
            const maxImg = await this.prisma.heroImage.findFirst({
                orderBy: { sortOrder: 'desc' },
            });
            finalSortOrder = (maxImg?.sortOrder ?? 0) + 1;
        }
        const img = await this.prisma.heroImage.create({
            data: {
                imageUrl,
                isPrimary: shouldBePrimary,
                sortOrder: finalSortOrder,
            },
        });
        return this.toHeroImageDTO(img);
    }
    async setPrimary(id) {
        await this.getById(id);
        await this.prisma.heroImage.updateMany({
            data: { isPrimary: false },
        });
        const updated = await this.prisma.heroImage.update({
            where: { id: BigInt(id) },
            data: { isPrimary: true },
        });
        return this.toHeroImageDTO(updated);
    }
    async update(id, data) {
        await this.getById(id);
        const updateData = {};
        if (data.imageUrl !== undefined)
            updateData.imageUrl = data.imageUrl;
        if (data.sortOrder !== undefined)
            updateData.sortOrder = Number(data.sortOrder);
        if (data.isPrimary !== undefined) {
            const isPrimary = Boolean(data.isPrimary);
            updateData.isPrimary = isPrimary;
            if (isPrimary) {
                await this.prisma.heroImage.updateMany({
                    data: { isPrimary: false },
                });
            }
        }
        const updated = await this.prisma.heroImage.update({
            where: { id: BigInt(id) },
            data: updateData,
        });
        return this.toHeroImageDTO(updated);
    }
    deletePhysicalFile(imageUrl) {
        if (!imageUrl)
            return;
        try {
            const baseDir = process.env.UPLOAD_DIR || '';
            const match = imageUrl.match(/\/uploads\/(.+)$/);
            if (match && match[1]) {
                const filePath = (0, path_1.resolve)(baseDir, match[1]);
                if ((0, fs_1.existsSync)(filePath)) {
                    (0, fs_1.unlinkSync)(filePath);
                }
            }
        }
        catch (e) {
            console.error('Failed to delete physical hero image file:', e);
        }
    }
    async delete(id) {
        let bigId;
        try {
            bigId = BigInt(id);
        }
        catch {
            throw new common_1.NotFoundException(`Hero image with ID ${id} not found`);
        }
        const img = await this.prisma.heroImage.findUnique({
            where: { id: bigId },
        });
        if (!img) {
            throw new common_1.NotFoundException(`Hero image with ID ${id} not found`);
        }
        this.deletePhysicalFile(img.imageUrl);
        await this.prisma.heroImage.delete({
            where: { id: bigId },
        });
        return {
            success: true,
            message: 'Hero image successfully deleted',
            id: Number(bigId),
        };
    }
    async deleteAll() {
        const all = await this.prisma.heroImage.findMany();
        for (const img of all) {
            this.deletePhysicalFile(img.imageUrl);
        }
        await this.prisma.heroImage.deleteMany();
        return {
            success: true,
            message: 'All hero images successfully deleted',
            count: all.length,
        };
    }
    async reorder(items) {
        const results = [];
        for (const item of items) {
            const updated = await this.prisma.heroImage.update({
                where: { id: BigInt(item.id) },
                data: { sortOrder: Number(item.sortOrder) },
            });
            results.push(this.toHeroImageDTO(updated));
        }
        return results;
    }
};
exports.HeroImagesService = HeroImagesService;
exports.HeroImagesService = HeroImagesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], HeroImagesService);
//# sourceMappingURL=hero-images.service.js.map