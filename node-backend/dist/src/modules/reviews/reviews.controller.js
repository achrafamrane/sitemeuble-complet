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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReviewsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const reviews_service_1 = require("./reviews.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let ReviewsController = class ReviewsController {
    constructor(reviewsService) {
        this.reviewsService = reviewsService;
    }
    createReview(data) {
        return this.reviewsService.createReview(data);
    }
    getAllReviews(page = '0', size = '10') {
        return this.reviewsService.getAllReviews(parseInt(page, 10), parseInt(size, 10));
    }
    getPendingReviews() {
        return this.reviewsService.getPendingReviews();
    }
    getCustomerReviews(email) {
        return this.reviewsService.getCustomerReviews(email);
    }
    getProductReviews(productId, page, size) {
        return this.reviewsService.getProductReviews(productId, page ? parseInt(page, 10) : undefined, size ? parseInt(size, 10) : undefined);
    }
    getProductReviewsPaged(productId, page = '0', size = '10') {
        return this.reviewsService.getProductReviews(productId, parseInt(page, 10), parseInt(size, 10));
    }
    getProductReviewsByRating(productId, rating, page, size) {
        return this.reviewsService.getProductReviewsByRating(productId, parseInt(rating, 10), page ? parseInt(page, 10) : undefined, size ? parseInt(size, 10) : undefined);
    }
    getProductReviewStatistics(productId) {
        return this.reviewsService.getProductReviewStatistics(productId);
    }
    getReviewById(reviewId) {
        return this.reviewsService.getReviewById(reviewId);
    }
    approveReview(reviewId) {
        return this.reviewsService.approveReview(reviewId);
    }
    rejectReview(reviewId) {
        return this.reviewsService.rejectReview(reviewId);
    }
    updateReview(reviewId, data) {
        return this.reviewsService.updateReview(reviewId, data);
    }
    deleteReview(reviewId) {
        return this.reviewsService.deleteReview(reviewId);
    }
};
exports.ReviewsController = ReviewsController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Create new review' }),
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ReviewsController.prototype, "createReview", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get all reviews (admin)' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('size')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], ReviewsController.prototype, "getAllReviews", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get pending reviews' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('pending'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ReviewsController.prototype, "getPendingReviews", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get customer reviews' }),
    (0, common_1.Get)('customer/:email'),
    __param(0, (0, common_1.Param)('email')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ReviewsController.prototype, "getCustomerReviews", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get reviews for product' }),
    (0, common_1.Get)('product/:productId'),
    __param(0, (0, common_1.Param)('productId')),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('size')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], ReviewsController.prototype, "getProductReviews", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get reviews for product paged' }),
    (0, common_1.Get)('product/:productId/paged'),
    __param(0, (0, common_1.Param)('productId')),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('size')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", void 0)
], ReviewsController.prototype, "getProductReviewsPaged", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get reviews by rating for product' }),
    (0, common_1.Get)('product/:productId/rating/:rating'),
    __param(0, (0, common_1.Param)('productId')),
    __param(1, (0, common_1.Param)('rating')),
    __param(2, (0, common_1.Query)('page')),
    __param(3, (0, common_1.Query)('size')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", void 0)
], ReviewsController.prototype, "getProductReviewsByRating", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get review statistics for product' }),
    (0, common_1.Get)('product/:productId/statistics'),
    __param(0, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ReviewsController.prototype, "getProductReviewStatistics", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get review by ID' }),
    (0, common_1.Get)(':reviewId'),
    __param(0, (0, common_1.Param)('reviewId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ReviewsController.prototype, "getReviewById", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Approve review' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':reviewId/approve'),
    __param(0, (0, common_1.Param)('reviewId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ReviewsController.prototype, "approveReview", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Reject review' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Delete)(':reviewId/reject'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('reviewId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ReviewsController.prototype, "rejectReview", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Update review' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':reviewId'),
    __param(0, (0, common_1.Param)('reviewId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ReviewsController.prototype, "updateReview", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Delete review' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Delete)(':reviewId'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('reviewId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ReviewsController.prototype, "deleteReview", null);
exports.ReviewsController = ReviewsController = __decorate([
    (0, swagger_1.ApiTags)('Reviews'),
    (0, common_1.Controller)('api/reviews'),
    __metadata("design:paramtypes", [reviews_service_1.ReviewsService])
], ReviewsController);
//# sourceMappingURL=reviews.controller.js.map