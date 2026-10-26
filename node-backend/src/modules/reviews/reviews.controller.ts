import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ReviewsService } from './reviews.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Reviews')
@Controller('api/reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @ApiOperation({ summary: 'Create new review' })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  createReview(@Body() data: any) {
    return this.reviewsService.createReview(data);
  }

  @ApiOperation({ summary: 'Get all reviews (admin)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get()
  getAllReviews(
    @Query('page') page = '0',
    @Query('size') size = '10',
  ) {
    return this.reviewsService.getAllReviews(parseInt(page, 10), parseInt(size, 10));
  }

  @ApiOperation({ summary: 'Get pending reviews' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('pending')
  getPendingReviews() {
    return this.reviewsService.getPendingReviews();
  }

  @ApiOperation({ summary: 'Get customer reviews' })
  @Get('customer/:email')
  getCustomerReviews(@Param('email') email: string) {
    return this.reviewsService.getCustomerReviews(email);
  }

  @ApiOperation({ summary: 'Get reviews for product' })
  @Get('product/:productId')
  getProductReviews(
    @Param('productId') productId: string,
    @Query('page') page?: string,
    @Query('size') size?: string,
  ) {
    return this.reviewsService.getProductReviews(
      productId,
      page ? parseInt(page, 10) : undefined,
      size ? parseInt(size, 10) : undefined,
    );
  }

  @ApiOperation({ summary: 'Get reviews for product paged' })
  @Get('product/:productId/paged')
  getProductReviewsPaged(
    @Param('productId') productId: string,
    @Query('page') page = '0',
    @Query('size') size = '10',
  ) {
    return this.reviewsService.getProductReviews(productId, parseInt(page, 10), parseInt(size, 10));
  }

  @ApiOperation({ summary: 'Get reviews by rating for product' })
  @Get('product/:productId/rating/:rating')
  getProductReviewsByRating(
    @Param('productId') productId: string,
    @Param('rating') rating: string,
    @Query('page') page?: string,
    @Query('size') size?: string,
  ) {
    return this.reviewsService.getProductReviewsByRating(
      productId,
      parseInt(rating, 10),
      page ? parseInt(page, 10) : undefined,
      size ? parseInt(size, 10) : undefined,
    );
  }

  @ApiOperation({ summary: 'Get review statistics for product' })
  @Get('product/:productId/statistics')
  getProductReviewStatistics(@Param('productId') productId: string) {
    return this.reviewsService.getProductReviewStatistics(productId);
  }

  @ApiOperation({ summary: 'Get review by ID' })
  @Get(':reviewId')
  getReviewById(@Param('reviewId') reviewId: string) {
    return this.reviewsService.getReviewById(reviewId);
  }

  @ApiOperation({ summary: 'Approve review' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':reviewId/approve')
  approveReview(@Param('reviewId') reviewId: string) {
    return this.reviewsService.approveReview(reviewId);
  }

  @ApiOperation({ summary: 'Reject review' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete(':reviewId/reject')
  @HttpCode(HttpStatus.NO_CONTENT)
  rejectReview(@Param('reviewId') reviewId: string) {
    return this.reviewsService.rejectReview(reviewId);
  }

  @ApiOperation({ summary: 'Update review' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':reviewId')
  updateReview(@Param('reviewId') reviewId: string, @Body() data: any) {
    return this.reviewsService.updateReview(reviewId, data);
  }

  @ApiOperation({ summary: 'Delete review' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete(':reviewId')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteReview(@Param('reviewId') reviewId: string) {
    return this.reviewsService.deleteReview(reviewId);
  }
}
