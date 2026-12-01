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
exports.ReviewsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let ReviewsService = class ReviewsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    toReviewDTO(r) {
        if (!r)
            return null;
        return {
            id: Number(r.id),
            productId: Number(r.productId),
            productName: r.product?.name || null,
            customerName: r.customerName,
            customerEmail: r.customerEmail,
            rating: r.rating,
            comment: r.comment,
            verified: r.verified,
            approved: r.approved,
            createdAt: r.createdAt,
            updatedAt: r.updatedAt,
        };
    }
    async createReview(data) {
        const existing = await this.prisma.review.findFirst({
            where: {
                productId: BigInt(data.productId),
                customerEmail: { equals: data.customerEmail, mode: 'insensitive' },
            },
        });
        if (existing) {
            throw new common_1.BadRequestException('Vous avez déjà laissé un avis pour ce produit.');
        }
        const review = await this.prisma.review.create({
            data: {
                productId: BigInt(data.productId),
                customerName: data.customerName,
                customerEmail: data.customerEmail,
                rating: data.rating,
                comment: data.comment,
                verified: data.verified || false,
                approved: data.approved || false,
            },
            include: { product: true },
        });
        return this.toReviewDTO(review);
    }
    async getProductReviews(productId, page, size) {
        const where = { productId: BigInt(productId), approved: true };
        if (page !== undefined && size !== undefined) {
            const skip = page * size;
            const [content, totalElements] = await Promise.all([
                this.prisma.review.findMany({
                    where,
                    skip,
                    take: size,
                    orderBy: { createdAt: 'desc' },
                    include: { product: true },
                }),
                this.prisma.review.count({ where }),
            ]);
            const totalPages = Math.ceil(totalElements / size);
            return {
                content: content.map((r) => this.toReviewDTO(r)),
                totalElements,
                totalPages,
                size,
                number: page,
                first: page === 0,
                last: page >= totalPages - 1,
                empty: content.length === 0,
            };
        }
        const reviews = await this.prisma.review.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            include: { product: true },
        });
        return reviews.map((r) => this.toReviewDTO(r));
    }
    async getProductReviewsByRating(productId, rating, page, size) {
        const where = { productId: BigInt(productId), rating, approved: true };
        if (page !== undefined && size !== undefined) {
            const skip = page * size;
            const [content, totalElements] = await Promise.all([
                this.prisma.review.findMany({
                    where,
                    skip,
                    take: size,
                    orderBy: { createdAt: 'desc' },
                    include: { product: true },
                }),
                this.prisma.review.count({ where }),
            ]);
            const totalPages = Math.ceil(totalElements / size);
            return {
                content: content.map((r) => this.toReviewDTO(r)),
                totalElements,
                totalPages,
                size,
                number: page,
            };
        }
        const reviews = await this.prisma.review.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            include: { product: true },
        });
        return reviews.map((r) => this.toReviewDTO(r));
    }
    async getAllReviews(page = 0, size = 10) {
        const skip = page * size;
        const [content, totalElements] = await Promise.all([
            this.prisma.review.findMany({
                skip,
                take: size,
                orderBy: { createdAt: 'desc' },
                include: { product: true },
            }),
            this.prisma.review.count(),
        ]);
        const totalPages = Math.ceil(totalElements / size);
        return {
            content: content.map((r) => this.toReviewDTO(r)),
            totalElements,
            totalPages,
            size,
            number: page,
            first: page === 0,
            last: page >= totalPages - 1,
            empty: content.length === 0,
        };
    }
    async getPendingReviews() {
        const reviews = await this.prisma.review.findMany({
            where: { approved: false },
            orderBy: { createdAt: 'desc' },
            include: { product: true },
        });
        return reviews.map((r) => this.toReviewDTO(r));
    }
    async getReviewById(id) {
        const r = await this.prisma.review.findUnique({
            where: { id: BigInt(id) },
            include: { product: true },
        });
        if (!r)
            throw new common_1.NotFoundException(`Review ${id} not found`);
        return this.toReviewDTO(r);
    }
    async updateReview(id, data) {
        await this.getReviewById(id);
        const updated = await this.prisma.review.update({
            where: { id: BigInt(id) },
            data: {
                customerName: data.customerName,
                customerEmail: data.customerEmail,
                rating: data.rating,
                comment: data.comment,
                verified: data.verified,
                approved: data.approved,
            },
            include: { product: true },
        });
        return this.toReviewDTO(updated);
    }
    async getCustomerReviews(email) {
        const reviews = await this.prisma.review.findMany({
            where: { customerEmail: { equals: email, mode: 'insensitive' } },
            include: { product: true },
            orderBy: { createdAt: 'desc' },
        });
        return reviews.map((r) => this.toReviewDTO(r));
    }
    async approveReview(id) {
        const review = await this.getReviewById(id);
        const updated = await this.prisma.review.update({
            where: { id: BigInt(id) },
            data: { approved: true },
            include: { product: true },
        });
        const approvedReviews = await this.prisma.review.findMany({
            where: { productId: BigInt(review.productId), approved: true },
        });
        const avgRating = approvedReviews.reduce((sum, r) => sum + r.rating, 0) / (approvedReviews.length || 1);
        await this.prisma.product.update({
            where: { id: BigInt(review.productId) },
            data: {
                rating: Math.round(avgRating * 10) / 10,
                reviewCount: approvedReviews.length,
            },
        });
        return this.toReviewDTO(updated);
    }
    async rejectReview(id) {
        await this.getReviewById(id);
        await this.prisma.review.delete({
            where: { id: BigInt(id) },
        });
    }
    async deleteReview(id) {
        await this.getReviewById(id);
        await this.prisma.review.delete({
            where: { id: BigInt(id) },
        });
    }
    async getProductReviewStatistics(productId) {
        const reviews = await this.prisma.review.findMany({
            where: { productId: BigInt(productId), approved: true },
        });
        const total = reviews.length;
        const ratingDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        let sum = 0;
        for (const r of reviews) {
            ratingDistribution[r.rating] = (ratingDistribution[r.rating] || 0) + 1;
            sum += r.rating;
        }
        const averageRating = total > 0 ? sum / total : 0;
        return {
            productId: Number(productId),
            totalReviews: total,
            averageRating: Math.round(averageRating * 10) / 10,
            ratingDistribution,
        };
    }
};
exports.ReviewsService = ReviewsService;
exports.ReviewsService = ReviewsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReviewsService);
//# sourceMappingURL=reviews.service.js.map