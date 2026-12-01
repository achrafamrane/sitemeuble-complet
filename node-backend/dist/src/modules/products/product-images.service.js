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
exports.ProductImagesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const upload_service_1 = require("../upload/upload.service");
let ProductImagesService = class ProductImagesService {
    constructor(prisma, uploadService) {
        this.prisma = prisma;
        this.uploadService = uploadService;
    }
    async getAll() {
        return this.prisma.productImage.findMany();
    }
    async getById(id) {
        const img = await this.prisma.productImage.findUnique({
            where: { id: BigInt(id) },
        });
        if (!img)
            throw new common_1.NotFoundException(`Product image ${id} not found`);
        return img;
    }
    async getByProductId(productId) {
        return this.prisma.productImage.findMany({
            where: { productId: BigInt(productId) },
            orderBy: { sortOrder: 'asc' },
        });
    }
    async getPrimaryByProductId(productId) {
        const img = await this.prisma.productImage.findFirst({
            where: { productId: BigInt(productId), isPrimary: true },
        });
        return img || null;
    }
    async getAllPrimary() {
        return this.prisma.productImage.findMany({
            where: { isPrimary: true },
        });
    }
    async create(data) {
        const image = await this.prisma.productImage.create({
            data: {
                imageUrl: data.imageUrl,
                isPrimary: data.isPrimary || false,
                sortOrder: data.sortOrder || 0,
                productId: BigInt(data.productId),
            },
        });
        if (data.isPrimary) {
            await this.prisma.product.update({
                where: { id: BigInt(data.productId) },
                data: { image: data.imageUrl },
            });
            await this.prisma.productImage.updateMany({
                where: { productId: BigInt(data.productId), id: { not: image.id } },
                data: { isPrimary: false },
            });
        }
        return image;
    }
    async update(id, data) {
        await this.getById(id);
        return this.prisma.productImage.update({
            where: { id: BigInt(id) },
            data: {
                imageUrl: data.imageUrl,
                isPrimary: data.isPrimary,
                sortOrder: data.sortOrder,
            },
        });
    }
    async setPrimary(id) {
        const img = await this.getById(id);
        await this.prisma.productImage.updateMany({
            where: { productId: img.productId },
            data: { isPrimary: false },
        });
        const updated = await this.prisma.productImage.update({
            where: { id: BigInt(id) },
            data: { isPrimary: true },
        });
        await this.prisma.product.update({
            where: { id: img.productId },
            data: { image: img.imageUrl },
        });
        return updated;
    }
    async delete(id) {
        const img = await this.getById(id);
        await this.prisma.productImage.delete({
            where: { id: BigInt(id) },
        });
        if (img && img.imageUrl) {
            try {
                this.uploadService.deleteFile(img.imageUrl);
            }
            catch (err) {
                console.error(`Failed to delete image file ${img.imageUrl}:`, err);
            }
        }
    }
    async deleteByProductId(productId) {
        const images = await this.prisma.productImage.findMany({
            where: { productId: BigInt(productId) },
        });
        await this.prisma.productImage.deleteMany({
            where: { productId: BigInt(productId) },
        });
        for (const img of images) {
            if (img.imageUrl) {
                try {
                    this.uploadService.deleteFile(img.imageUrl);
                }
                catch (err) {
                    console.error(`Failed to delete image file ${img.imageUrl}:`, err);
                }
            }
        }
    }
    async countByProductId(productId) {
        return this.prisma.productImage.count({
            where: { productId: BigInt(productId) },
        });
    }
    async uploadImages(productId, files, setFirstAsPrimary = true) {
        if (!files || files.length === 0) {
            throw new common_1.BadRequestException('Please select at least one file to upload');
        }
        const prodId = BigInt(productId);
        const product = await this.prisma.product.findUnique({
            where: { id: prodId },
        });
        if (!product) {
            throw new common_1.NotFoundException(`Product with ID ${productId} not found`);
        }
        const existingImages = await this.prisma.productImage.findMany({
            where: { productId: prodId },
            orderBy: { sortOrder: 'asc' },
        });
        const maxSortOrder = existingImages.reduce((max, img) => Math.max(max, img.sortOrder || 0), 0);
        const existingPrimary = existingImages.find((img) => img.isPrimary);
        const baseUrl = (process.env.APP_URL || process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 8089}`).replace(/\/+$/, '');
        const createdImages = [];
        let shouldSetMainProductImage = false;
        let firstImageUrl = '';
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const imageUrl = `${baseUrl}/uploads/products/${file.filename}`;
            if (i === 0) {
                firstImageUrl = imageUrl;
            }
            const isPrimary = i === 0 && setFirstAsPrimary && !existingPrimary ? true : false;
            if (isPrimary) {
                shouldSetMainProductImage = true;
            }
            const created = await this.prisma.productImage.create({
                data: {
                    productId: prodId,
                    imageUrl,
                    isPrimary,
                    sortOrder: maxSortOrder + i + 1,
                },
            });
            createdImages.push(created);
        }
        if (shouldSetMainProductImage || !product.image || product.image.includes('placeholder')) {
            await this.prisma.product.update({
                where: { id: prodId },
                data: { image: firstImageUrl },
            });
        }
        return {
            message: `Successfully uploaded and associated ${createdImages.length} images`,
            productId: Number(productId),
            imageCount: createdImages.length,
            images: createdImages,
        };
    }
    async uploadSingleImage(productId, file, isPrimary = false, sortOrder) {
        if (!file) {
            throw new common_1.BadRequestException('Please select a file to upload');
        }
        const prodId = BigInt(productId);
        const product = await this.prisma.product.findUnique({
            where: { id: prodId },
        });
        if (!product) {
            throw new common_1.NotFoundException(`Product with ID ${productId} not found`);
        }
        const baseUrl = (process.env.APP_URL || process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 8089}`).replace(/\/+$/, '');
        const imageUrl = `${baseUrl}/uploads/products/${file.filename}`;
        if (isPrimary) {
            await this.prisma.productImage.updateMany({
                where: { productId: prodId },
                data: { isPrimary: false },
            });
            await this.prisma.product.update({
                where: { id: prodId },
                data: { image: imageUrl },
            });
        }
        const created = await this.prisma.productImage.create({
            data: {
                productId: prodId,
                imageUrl,
                isPrimary,
                sortOrder: sortOrder !== undefined ? sortOrder : 0,
            },
        });
        return {
            message: 'Successfully uploaded and associated image',
            productId: Number(productId),
            image: created,
        };
    }
    async updateImageFile(imageId, file) {
        if (!file)
            throw new common_1.BadRequestException('Please select a file to upload');
        const imgId = BigInt(imageId);
        const image = await this.prisma.productImage.findUnique({
            where: { id: imgId },
            include: { product: true },
        });
        if (!image)
            throw new common_1.NotFoundException(`Product image with ID ${imageId} not found`);
        const baseUrl = (process.env.APP_URL || process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 8089}`).replace(/\/+$/, '');
        const newImageUrl = `${baseUrl}/uploads/products/${file.filename}`;
        const updated = await this.prisma.productImage.update({
            where: { id: imgId },
            data: { imageUrl: newImageUrl },
        });
        if (image.isPrimary) {
            await this.prisma.product.update({
                where: { id: image.productId },
                data: { image: newImageUrl },
            });
        }
        return {
            message: 'Successfully updated image file',
            image: updated,
        };
    }
    async replacePrimaryImage(productId, file) {
        if (!file)
            throw new common_1.BadRequestException('Please select a file to upload');
        const prodId = BigInt(productId);
        const product = await this.prisma.product.findUnique({
            where: { id: prodId },
        });
        if (!product)
            throw new common_1.NotFoundException(`Product with ID ${productId} not found`);
        const baseUrl = (process.env.APP_URL || process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 8089}`).replace(/\/+$/, '');
        const newImageUrl = `${baseUrl}/uploads/products/${file.filename}`;
        await this.prisma.productImage.updateMany({
            where: { productId: prodId },
            data: { isPrimary: false },
        });
        const primaryImage = await this.prisma.productImage.findFirst({
            where: { productId: prodId, isPrimary: true },
        });
        let savedImage;
        if (primaryImage) {
            savedImage = await this.prisma.productImage.update({
                where: { id: primaryImage.id },
                data: { imageUrl: newImageUrl, isPrimary: true },
            });
        }
        else {
            savedImage = await this.prisma.productImage.create({
                data: {
                    productId: prodId,
                    imageUrl: newImageUrl,
                    isPrimary: true,
                    sortOrder: 0,
                },
            });
        }
        await this.prisma.product.update({
            where: { id: prodId },
            data: { image: newImageUrl },
        });
        return {
            message: 'Successfully replaced/created primary image',
            productId: Number(productId),
            image: savedImage,
        };
    }
};
exports.ProductImagesService = ProductImagesService;
exports.ProductImagesService = ProductImagesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        upload_service_1.UploadService])
], ProductImagesService);
//# sourceMappingURL=product-images.service.js.map