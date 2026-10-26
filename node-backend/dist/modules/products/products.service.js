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
exports.ProductsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let ProductsService = class ProductsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    toProductDTO(product) {
        if (!product)
            return null;
        let images = [];
        if (product.images && product.images.length > 0) {
            images = product.images.map((img) => img.imageUrl);
        }
        else if (product.image) {
            images = [product.image];
        }
        const availableColors = product.availableColors
            ? product.availableColors.map((c) => ({
                id: Number(c.id),
                name: c.name,
                hex: c.hex,
            }))
            : [];
        let features = [];
        if (product.features) {
            features = product.features.split(', ').filter(Boolean);
        }
        return {
            id: Number(product.id),
            name: product.name,
            description: product.description,
            price: product.price ? Number(product.price) : 0,
            discountPrice: product.discountPrice ? Number(product.discountPrice) : null,
            originalPrice: product.originalPrice ? Number(product.originalPrice) : null,
            image: product.image,
            images,
            category: product.category?.slug || null,
            categoryId: product.categoryId ? Number(product.categoryId) : null,
            inStock: product.inStock,
            rating: product.rating ? Number(product.rating) : 0.0,
            reviewCount: product.reviewCount || 0,
            featured: product.featured,
            availableColors,
            specifications: product.specifications,
            features,
            dimensions: product.dimensions,
            material: product.material,
            doorsDrawers: product.doorsDrawers,
            wardrobeType: product.wardrobeType,
            additionalOptions: product.additionalOptions,
            style: product.style,
            storage: product.storage,
            idealUse: product.idealUse,
            conditionPaiement: product.conditionPaiement,
            active: product.active,
            deliveryCompany: product.deliveryCompany?.name || null,
            deliveryCompanyId: product.deliveryCompanyId ? Number(product.deliveryCompanyId) : null,
            hasPromotion: false,
        };
    }
    buildPageResponse(content, totalElements, page, size) {
        const totalPages = Math.ceil(totalElements / size);
        return {
            content: content.map((p) => this.toProductDTO(p)),
            totalElements,
            totalPages,
            size,
            number: page,
            first: page === 0,
            last: page >= totalPages - 1,
            empty: content.length === 0,
        };
    }
    async getAllProducts(page = 0, size = 10, sortBy = 'id', sortDir = 'asc') {
        const skip = page * size;
        const orderBy = {};
        orderBy[sortBy === 'id' ? 'id' : sortBy] = sortDir.toLowerCase() === 'desc' ? 'desc' : 'asc';
        const [content, totalElements] = await Promise.all([
            this.prisma.product.findMany({
                skip,
                take: size,
                orderBy,
                include: {
                    category: true,
                    deliveryCompany: true,
                    images: { orderBy: { sortOrder: 'asc' } },
                    availableColors: true,
                },
            }),
            this.prisma.product.count(),
        ]);
        return this.buildPageResponse(content, totalElements, page, size);
    }
    async getFeaturedProducts() {
        const products = await this.prisma.product.findMany({
            where: { featured: true, active: true },
            include: {
                category: true,
                deliveryCompany: true,
                images: true,
                availableColors: true,
            },
        });
        return products.map((p) => this.toProductDTO(p));
    }
    async getInStockProducts(page = 0, size = 10) {
        const skip = page * size;
        const where = { inStock: true, active: true };
        const [content, totalElements] = await Promise.all([
            this.prisma.product.findMany({
                where,
                skip,
                take: size,
                include: { category: true, deliveryCompany: true, images: true, availableColors: true },
            }),
            this.prisma.product.count({ where }),
        ]);
        return this.buildPageResponse(content, totalElements, page, size);
    }
    async getProductsByCategory(categorySlug, page = 0, size = 10) {
        const skip = page * size;
        const where = { category: { slug: categorySlug } };
        const [content, totalElements] = await Promise.all([
            this.prisma.product.findMany({
                where,
                skip,
                take: size,
                include: { category: true, deliveryCompany: true, images: true, availableColors: true },
            }),
            this.prisma.product.count({ where }),
        ]);
        return this.buildPageResponse(content, totalElements, page, size);
    }
    async searchProducts(search, category, minPrice, maxPrice, inStock, page = 0, size = 10, sortBy = 'name', sortDir = 'asc') {
        const skip = page * size;
        const where = {};
        if (search) {
            where.OR = [
                { name: { contains: search, mode: 'insensitive' } },
                { description: { contains: search, mode: 'insensitive' } },
            ];
        }
        if (category) {
            where.category = { slug: category };
        }
        if (minPrice !== undefined || maxPrice !== undefined) {
            where.price = {};
            if (minPrice !== undefined)
                where.price.gte = minPrice;
            if (maxPrice !== undefined)
                where.price.lte = maxPrice;
        }
        if (inStock !== undefined) {
            where.inStock = inStock;
        }
        const orderBy = {};
        orderBy[sortBy] = sortDir.toLowerCase() === 'desc' ? 'desc' : 'asc';
        const [content, totalElements] = await Promise.all([
            this.prisma.product.findMany({
                where,
                skip,
                take: size,
                orderBy,
                include: { category: true, deliveryCompany: true, images: true, availableColors: true },
            }),
            this.prisma.product.count({ where }),
        ]);
        return this.buildPageResponse(content, totalElements, page, size);
    }
    async getTopRatedProducts(page = 0, size = 10) {
        const products = await this.prisma.product.findMany({
            where: { active: true },
            skip: page * size,
            take: size,
            orderBy: { rating: 'desc' },
            include: { category: true, deliveryCompany: true, images: true, availableColors: true },
        });
        return products.map((p) => this.toProductDTO(p));
    }
    async getDiscountedProducts() {
        const products = await this.prisma.product.findMany({
            where: {
                active: true,
                discountPrice: { not: null },
            },
            include: { category: true, deliveryCompany: true, images: true, availableColors: true },
        });
        return products.map((p) => this.toProductDTO(p));
    }
    async getProductById(id) {
        const product = await this.prisma.product.findUnique({
            where: { id: BigInt(id) },
            include: {
                category: true,
                deliveryCompany: true,
                images: { orderBy: { sortOrder: 'asc' } },
                availableColors: true,
            },
        });
        if (!product) {
            throw new common_1.NotFoundException(`Product with ID ${id} not found`);
        }
        return this.toProductDTO(product);
    }
    async getProductByName(name) {
        const products = await this.prisma.product.findMany({
            where: { name: { contains: name, mode: 'insensitive' } },
            include: { category: true, deliveryCompany: true, images: true, availableColors: true },
        });
        return products.map((p) => this.toProductDTO(p));
    }
    async createProduct(data) {
        let categoryId = data.categoryId;
        if (!categoryId && data.category) {
            const cat = await this.prisma.category.findFirst({
                where: { OR: [{ slug: data.category }, { name: data.category }] },
            });
            if (cat)
                categoryId = cat.id;
        }
        const features = Array.isArray(data.features) ? data.features.join(', ') : data.features;
        const product = await this.prisma.product.create({
            data: {
                name: data.name,
                description: data.description,
                price: data.price,
                discountPrice: data.discountPrice,
                originalPrice: data.originalPrice,
                image: data.image,
                inStock: data.inStock !== undefined ? data.inStock : true,
                featured: data.featured !== undefined ? data.featured : false,
                specifications: data.specifications,
                features,
                dimensions: data.dimensions,
                material: data.material,
                doorsDrawers: data.doorsDrawers,
                wardrobeType: data.wardrobeType,
                additionalOptions: data.additionalOptions,
                style: data.style,
                storage: data.storage,
                idealUse: data.idealUse,
                conditionPaiement: data.conditionPaiement || 'APRES_LIVRAISON',
                active: data.active !== undefined ? data.active : true,
                categoryId: BigInt(categoryId),
                deliveryCompanyId: data.deliveryCompanyId ? BigInt(data.deliveryCompanyId) : null,
            },
            include: { category: true, deliveryCompany: true, images: true, availableColors: true },
        });
        await this.prisma.category.update({
            where: { id: BigInt(categoryId) },
            data: { productCount: { increment: 1 } },
        });
        return this.toProductDTO(product);
    }
    async updateProduct(id, data) {
        await this.getProductById(id);
        const updateData = {};
        if (data.name !== undefined)
            updateData.name = data.name;
        if (data.description !== undefined)
            updateData.description = data.description;
        if (data.price !== undefined)
            updateData.price = data.price;
        if (data.discountPrice !== undefined)
            updateData.discountPrice = data.discountPrice;
        if (data.originalPrice !== undefined)
            updateData.originalPrice = data.originalPrice;
        if (data.image !== undefined)
            updateData.image = data.image;
        if (data.inStock !== undefined)
            updateData.inStock = data.inStock;
        if (data.featured !== undefined)
            updateData.featured = data.featured;
        if (data.specifications !== undefined)
            updateData.specifications = data.specifications;
        if (data.features !== undefined) {
            updateData.features = Array.isArray(data.features) ? data.features.join(', ') : data.features;
        }
        if (data.dimensions !== undefined)
            updateData.dimensions = data.dimensions;
        if (data.material !== undefined)
            updateData.material = data.material;
        if (data.doorsDrawers !== undefined)
            updateData.doorsDrawers = data.doorsDrawers;
        if (data.wardrobeType !== undefined)
            updateData.wardrobeType = data.wardrobeType;
        if (data.additionalOptions !== undefined)
            updateData.additionalOptions = data.additionalOptions;
        if (data.style !== undefined)
            updateData.style = data.style;
        if (data.storage !== undefined)
            updateData.storage = data.storage;
        if (data.idealUse !== undefined)
            updateData.idealUse = data.idealUse;
        if (data.conditionPaiement !== undefined)
            updateData.conditionPaiement = data.conditionPaiement;
        if (data.active !== undefined)
            updateData.active = data.active;
        if (data.categoryId !== undefined)
            updateData.categoryId = BigInt(data.categoryId);
        if (data.deliveryCompanyId !== undefined) {
            updateData.deliveryCompanyId = data.deliveryCompanyId ? BigInt(data.deliveryCompanyId) : null;
        }
        const updated = await this.prisma.product.update({
            where: { id: BigInt(id) },
            data: updateData,
            include: { category: true, deliveryCompany: true, images: true, availableColors: true },
        });
        return this.toProductDTO(updated);
    }
    async deleteProduct(id) {
        const product = await this.getProductById(id);
        await this.prisma.product.delete({
            where: { id: BigInt(id) },
        });
        if (product.categoryId) {
            await this.prisma.category.update({
                where: { id: BigInt(product.categoryId) },
                data: { productCount: { decrement: 1 } },
            });
        }
    }
    async getActiveProducts(page = 0, size = 10, sortBy = 'id', sortDir = 'asc') {
        const skip = page * size;
        const where = { active: true };
        const orderBy = {};
        orderBy[sortBy === 'id' ? 'id' : sortBy] = sortDir.toLowerCase() === 'desc' ? 'desc' : 'asc';
        const [content, totalElements] = await Promise.all([
            this.prisma.product.findMany({
                where,
                skip,
                take: size,
                orderBy,
                include: { category: true, deliveryCompany: true, images: true, availableColors: true },
            }),
            this.prisma.product.count({ where }),
        ]);
        return this.buildPageResponse(content, totalElements, page, size);
    }
    async getInactiveProducts(page = 0, size = 10, sortBy = 'id', sortDir = 'asc') {
        const skip = page * size;
        const where = { active: false };
        const orderBy = {};
        orderBy[sortBy === 'id' ? 'id' : sortBy] = sortDir.toLowerCase() === 'desc' ? 'desc' : 'asc';
        const [content, totalElements] = await Promise.all([
            this.prisma.product.findMany({
                where,
                skip,
                take: size,
                orderBy,
                include: { category: true, deliveryCompany: true, images: true, availableColors: true },
            }),
            this.prisma.product.count({ where }),
        ]);
        return this.buildPageResponse(content, totalElements, page, size);
    }
    async getActiveProductsByCategory(categorySlug, page = 0, size = 10) {
        const skip = page * size;
        const where = { active: true, category: { slug: categorySlug } };
        const [content, totalElements] = await Promise.all([
            this.prisma.product.findMany({
                where,
                skip,
                take: size,
                include: { category: true, deliveryCompany: true, images: true, availableColors: true },
            }),
            this.prisma.product.count({ where }),
        ]);
        return this.buildPageResponse(content, totalElements, page, size);
    }
    async getActiveFeaturedProducts() {
        return this.getFeaturedProducts();
    }
    async getActiveInStockProducts(page = 0, size = 10) {
        return this.getInStockProducts(page, size);
    }
    async searchActiveProducts(search, category, minPrice, maxPrice, inStock, page = 0, size = 10, sortBy = 'name', sortDir = 'asc') {
        return this.searchProducts(search, category, minPrice, maxPrice, inStock, page, size, sortBy, sortDir);
    }
    async getActiveTopRatedProducts(page = 0, size = 10) {
        return this.getTopRatedProducts(page, size);
    }
    async getActiveDiscountedProducts() {
        return this.getDiscountedProducts();
    }
    async toggleProductStatus(id) {
        const prod = await this.getProductById(id);
        return this.prisma.product.update({
            where: { id: BigInt(id) },
            data: { active: !prod.active },
        });
    }
    async activateProduct(id) {
        await this.getProductById(id);
        return this.prisma.product.update({
            where: { id: BigInt(id) },
            data: { active: true },
        });
    }
    async deactivateProduct(id) {
        await this.getProductById(id);
        return this.prisma.product.update({
            where: { id: BigInt(id) },
            data: { active: false },
        });
    }
    async getActiveProductsCount() {
        return this.prisma.product.count({ where: { active: true } });
    }
    async getInactiveProductsCount() {
        return this.prisma.product.count({ where: { active: false } });
    }
    async getProductStatistics() {
        const [totalProducts, activeProducts, inactiveProducts, inStockProducts, featuredProducts] = await Promise.all([
            this.prisma.product.count(),
            this.prisma.product.count({ where: { active: true } }),
            this.prisma.product.count({ where: { active: false } }),
            this.prisma.product.count({ where: { inStock: true } }),
            this.prisma.product.count({ where: { featured: true } }),
        ]);
        return {
            totalProducts,
            activeProducts,
            inactiveProducts,
            inStockProducts,
            featuredProducts,
        };
    }
    async getSimilarProducts(productId, categorySlugOrId, limit = 4) {
        const where = {
            id: { not: BigInt(productId) },
            active: true,
        };
        if (typeof categorySlugOrId === 'number' || !isNaN(Number(categorySlugOrId))) {
            where.categoryId = BigInt(categorySlugOrId);
        }
        else {
            where.category = { slug: categorySlugOrId };
        }
        const products = await this.prisma.product.findMany({
            where,
            take: limit,
            include: { category: true, deliveryCompany: true, images: true, availableColors: true },
        });
        return products.map((p) => this.toProductDTO(p));
    }
    async getProductsByDeliveryCompany(name) {
        const products = await this.prisma.product.findMany({
            where: { deliveryCompany: { name }, active: true },
            include: { category: true, deliveryCompany: true, images: true, availableColors: true },
        });
        return products.map((p) => this.toProductDTO(p));
    }
    async getProductsWithNoDeliveryCompany() {
        const products = await this.prisma.product.findMany({
            where: { deliveryCompanyId: null, active: true },
            include: { category: true, deliveryCompany: true, images: true, availableColors: true },
        });
        return products.map((p) => this.toProductDTO(p));
    }
    async setDeliveryCompany(productId, deliveryCompanyId) {
        return this.prisma.product.update({
            where: { id: BigInt(productId) },
            data: { deliveryCompanyId: BigInt(deliveryCompanyId) },
        });
    }
    async removeDeliveryCompany(productId) {
        return this.prisma.product.update({
            where: { id: BigInt(productId) },
            data: { deliveryCompanyId: null },
        });
    }
    async getProductsByDeliveryCompanyId(deliveryCompanyId) {
        const products = await this.prisma.product.findMany({
            where: { deliveryCompanyId: BigInt(deliveryCompanyId), active: true },
            include: { category: true, deliveryCompany: true, images: true, availableColors: true },
        });
        return products.map((p) => this.toProductDTO(p));
    }
    async addImageToProduct(productId, data) {
        await this.getProductById(productId);
        await this.prisma.productImage.create({
            data: {
                productId: BigInt(productId),
                imageUrl: data.imageUrl,
                isPrimary: data.isPrimary || false,
                sortOrder: data.sortOrder || 0,
            },
        });
        return this.getProductById(productId);
    }
    async addColorToProduct(productId, data) {
        await this.getProductById(productId);
        await this.prisma.productColor.create({
            data: {
                productId: BigInt(productId),
                name: data.name || data.colorName || '',
                hex: data.hex || data.colorCode || '#000000',
            },
        });
        return this.getProductById(productId);
    }
    async removeImageFromProduct(productId, imageId) {
        await this.prisma.productImage.deleteMany({
            where: {
                id: BigInt(imageId),
                productId: BigInt(productId),
            },
        });
    }
    async removeColorFromProduct(productId, colorId) {
        await this.prisma.productColor.deleteMany({
            where: {
                id: BigInt(colorId),
                productId: BigInt(productId),
            },
        });
    }
    async getProductsByPromotionId(promotionId) {
        const promoProducts = await this.prisma.promotionProduct.findMany({
            where: { promotionId: BigInt(promotionId) },
            select: { productId: true },
        });
        const productIds = promoProducts.map((pp) => pp.productId);
        const products = await this.prisma.product.findMany({
            where: { id: { in: productIds }, active: true },
            include: { category: true, deliveryCompany: true, images: true, availableColors: true },
        });
        return products.map((p) => this.toProductDTO(p));
    }
    async testProductsWithDeliveryCompanies() {
        const products = await this.prisma.product.findMany({
            where: { active: true },
            include: { deliveryCompany: true },
            take: 100,
        });
        const productsWithDeliveryCompany = products.filter((p) => p.deliveryCompany !== null).length;
        const productsWithoutDeliveryCompany = products.filter((p) => p.deliveryCompany === null).length;
        const deliveryCompanyAssignments = {};
        for (const p of products) {
            if (p.deliveryCompany) {
                const name = p.deliveryCompany.name;
                deliveryCompanyAssignments[name] = (deliveryCompanyAssignments[name] || 0) + 1;
            }
        }
        return {
            success: true,
            totalProducts: products.length,
            productsWithDeliveryCompany,
            productsWithoutDeliveryCompany,
            deliveryCompanyAssignments,
            message: 'Product delivery company data retrieved successfully',
        };
    }
    async testProductDeliveryCompany(id) {
        const product = await this.prisma.product.findUnique({
            where: { id: BigInt(id) },
            include: { deliveryCompany: true },
        });
        if (!product) {
            return { success: false, message: 'Product not found' };
        }
        return {
            success: true,
            productId: Number(product.id),
            productName: product.name,
            deliveryCompany: product.deliveryCompany ? product.deliveryCompany.name : 'NULL',
            deliveryCompanyId: product.deliveryCompany ? Number(product.deliveryCompany.id) : 'NULL',
            message: 'Product delivery company data retrieved successfully',
        };
    }
};
exports.ProductsService = ProductsService;
exports.ProductsService = ProductsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ProductsService);
//# sourceMappingURL=products.service.js.map