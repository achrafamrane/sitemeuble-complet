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
exports.CategoriesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const upload_service_1 = require("../upload/upload.service");
let CategoriesService = class CategoriesService {
    constructor(prisma, uploadService) {
        this.prisma = prisma;
        this.uploadService = uploadService;
    }
    generateSlug(name) {
        return name
            .toLowerCase()
            .trim()
            .replace(/[\s\W-]+/g, '-');
    }
    async getAllCategories() {
        return this.prisma.category.findMany({
            orderBy: { name: 'asc' },
        });
    }
    async getCategoriesOrderedByProductCount() {
        return this.prisma.category.findMany({
            orderBy: { productCount: 'desc' },
        });
    }
    async getCategoryById(id) {
        const category = await this.prisma.category.findUnique({
            where: { id: BigInt(id) },
        });
        if (!category) {
            throw new common_1.NotFoundException(`Category with ID ${id} not found`);
        }
        return category;
    }
    async getCategoryBySlug(slug) {
        const category = await this.prisma.category.findFirst({
            where: { slug },
        });
        if (!category) {
            throw new common_1.NotFoundException(`Category with slug ${slug} not found`);
        }
        return category;
    }
    async searchCategories(query) {
        return this.prisma.category.findMany({
            where: {
                OR: [
                    { name: { contains: query, mode: 'insensitive' } },
                    { description: { contains: query, mode: 'insensitive' } },
                ],
            },
            orderBy: { name: 'asc' },
        });
    }
    async createCategory(data) {
        const slug = data.slug || this.generateSlug(data.name);
        return this.prisma.category.create({
            data: {
                name: data.name,
                description: data.description,
                image: data.image,
                icon: data.icon,
                productCount: data.productCount || 0,
                slug,
                active: data.active !== undefined ? data.active : true,
            },
        });
    }
    async updateCategory(id, data) {
        const existing = await this.getCategoryById(id);
        const slug = data.slug || (data.name ? this.generateSlug(data.name) : undefined);
        const updated = await this.prisma.category.update({
            where: { id: BigInt(id) },
            data: {
                name: data.name,
                description: data.description,
                image: data.image,
                icon: data.icon,
                productCount: data.productCount,
                slug,
                active: data.active !== undefined ? data.active : undefined,
            },
        });
        if (data.image !== undefined && existing.image && existing.image !== data.image) {
            try {
                this.uploadService.deleteFile(existing.image);
            }
            catch (err) { }
        }
        if (data.icon !== undefined && existing.icon && existing.icon !== data.icon) {
            try {
                this.uploadService.deleteFile(existing.icon);
            }
            catch (err) { }
        }
        return updated;
    }
    async deleteCategory(id) {
        const category = await this.getCategoryById(id);
        const productCount = await this.prisma.product.count({
            where: { categoryId: BigInt(id) },
        });
        if (productCount > 0) {
            throw new common_1.BadRequestException(`Cannot delete category "${category.name}" because it contains ${productCount} product(s). Please move or delete the products first.`);
        }
        await this.prisma.promotionCategory
            .deleteMany({
            where: { categoryId: BigInt(id) },
        })
            .catch(() => { });
        await this.prisma.category.delete({
            where: { id: BigInt(id) },
        });
        if (category.image) {
            try {
                this.uploadService.deleteFile(category.image);
            }
            catch (err) {
                console.error(`Failed to delete category image file ${category.image}:`, err);
            }
        }
        if (category.icon) {
            try {
                this.uploadService.deleteFile(category.icon);
            }
            catch (err) {
                console.error(`Failed to delete category icon file ${category.icon}:`, err);
            }
        }
    }
    async getCategoriesCount() {
        return this.prisma.category.count();
    }
    async getActiveCategories() {
        return this.prisma.category.findMany({
            where: { active: true },
            orderBy: { name: 'asc' },
        });
    }
    async getInactiveCategories() {
        return this.prisma.category.findMany({
            where: { active: false },
            orderBy: { name: 'asc' },
        });
    }
    async getActiveCategoriesOrderedByProductCount() {
        return this.prisma.category.findMany({
            where: { active: true },
            orderBy: { productCount: 'desc' },
        });
    }
    async getActiveCategoryBySlug(slug) {
        const category = await this.prisma.category.findFirst({
            where: { slug, active: true },
        });
        if (!category) {
            throw new common_1.NotFoundException(`Active category with slug ${slug} not found`);
        }
        return category;
    }
    async searchActiveCategories(query) {
        return this.prisma.category.findMany({
            where: {
                active: true,
                OR: [
                    { name: { contains: query, mode: 'insensitive' } },
                    { description: { contains: query, mode: 'insensitive' } },
                ],
            },
            orderBy: { name: 'asc' },
        });
    }
    async toggleCategoryStatus(id) {
        const cat = await this.getCategoryById(id);
        return this.prisma.category.update({
            where: { id: BigInt(id) },
            data: { active: !cat.active },
        });
    }
    async activateCategory(id) {
        await this.getCategoryById(id);
        return this.prisma.category.update({
            where: { id: BigInt(id) },
            data: { active: true },
        });
    }
    async deactivateCategory(id) {
        await this.getCategoryById(id);
        return this.prisma.category.update({
            where: { id: BigInt(id) },
            data: { active: false },
        });
    }
    async getActiveCategoriesCount() {
        return this.prisma.category.count({ where: { active: true } });
    }
    async getInactiveCategoriesCount() {
        return this.prisma.category.count({ where: { active: false } });
    }
    async updateAllCategoryProductCounts() {
        const categories = await this.prisma.category.findMany();
        for (const cat of categories) {
            const count = await this.prisma.product.count({
                where: { categoryId: cat.id, active: true },
            });
            await this.prisma.category.update({
                where: { id: cat.id },
                data: { productCount: count },
            });
        }
    }
};
exports.CategoriesService = CategoriesService;
exports.CategoriesService = CategoriesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        upload_service_1.UploadService])
], CategoriesService);
//# sourceMappingURL=categories.service.js.map