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
import { CategoriesService } from './categories.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Categories')
@Controller('api/categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @ApiOperation({ summary: 'Get all categories' })
  @Get()
  getAllCategories() {
    return this.categoriesService.getAllCategories();
  }

  @ApiOperation({ summary: 'Get popular categories' })
  @Get('popular')
  getPopularCategories() {
    return this.categoriesService.getCategoriesOrderedByProductCount();
  }

  @ApiOperation({ summary: 'Get active categories' })
  @Get('active')
  getActiveCategories() {
    return this.categoriesService.getActiveCategories();
  }

  @ApiOperation({ summary: 'Get inactive categories' })
  @Get('inactive')
  getInactiveCategories() {
    return this.categoriesService.getInactiveCategories();
  }

  @ApiOperation({ summary: 'Get active popular categories' })
  @Get('active/popular')
  getActivePopularCategories() {
    return this.categoriesService.getActiveCategoriesOrderedByProductCount();
  }

  @ApiOperation({ summary: 'Get active category by slug' })
  @Get('active/slug/:slug')
  getActiveCategoryBySlug(@Param('slug') slug: string) {
    return this.categoriesService.getActiveCategoryBySlug(slug);
  }

  @ApiOperation({ summary: 'Search active categories' })
  @Get('active/search')
  searchActiveCategories(@Query('q') query: string) {
    return this.categoriesService.searchActiveCategories(query || '');
  }

  @ApiOperation({ summary: 'Get active categories count' })
  @Get('active/count')
  async getActiveCategoriesCount() {
    const activeCount = await this.categoriesService.getActiveCategoriesCount();
    return { activeCount };
  }

  @ApiOperation({ summary: 'Get inactive categories count' })
  @Get('inactive/count')
  async getInactiveCategoriesCount() {
    const inactiveCount = await this.categoriesService.getInactiveCategoriesCount();
    return { inactiveCount };
  }

  @ApiOperation({ summary: 'Get categories count' })
  @Get('count')
  async getCategoriesCount() {
    const count = await this.categoriesService.getCategoriesCount();
    return { count };
  }

  @ApiOperation({ summary: 'Test categories endpoint' })
  @Get('test')
  async testCategories() {
    const count = await this.categoriesService.getCategoriesCount();
    const categories = await this.categoriesService.getAllCategories();
    return {
      success: true,
      count,
      categoriesCount: categories.length,
      message: 'Categories system is working correctly',
      firstCategory: categories[0] || null,
    };
  }

  @ApiOperation({ summary: 'Search categories' })
  @Get('search')
  searchCategories(@Query('q') query: string) {
    return this.categoriesService.searchCategories(query || '');
  }

  @ApiOperation({ summary: 'Get category by slug' })
  @Get('slug/:slug')
  getCategoryBySlug(@Param('slug') slug: string) {
    return this.categoriesService.getCategoryBySlug(slug);
  }

  @ApiOperation({ summary: 'Get category by ID' })
  @Get(':id')
  getCategoryById(@Param('id') id: string) {
    return this.categoriesService.getCategoryById(id);
  }

  @ApiOperation({ summary: 'Create category' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  createCategory(@Body() data: any) {
    return this.categoriesService.createCategory(data);
  }

  @ApiOperation({ summary: 'Recalculate product counts' })
  @Post('recalculate-counts')
  async recalculateCounts() {
    await this.categoriesService.updateAllCategoryProductCounts();
    return { message: 'Successfully recalculated product counts for all categories' };
  }

  @ApiOperation({ summary: 'Toggle category status' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id/toggle-status')
  toggleCategoryStatus(@Param('id') id: string) {
    return this.categoriesService.toggleCategoryStatus(id);
  }

  @ApiOperation({ summary: 'Activate category' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id/activate')
  activateCategory(@Param('id') id: string) {
    return this.categoriesService.activateCategory(id);
  }

  @ApiOperation({ summary: 'Deactivate category' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id/deactivate')
  deactivateCategory(@Param('id') id: string) {
    return this.categoriesService.deactivateCategory(id);
  }

  @ApiOperation({ summary: 'Update category' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id')
  updateCategory(@Param('id') id: string, @Body() data: any) {
    return this.categoriesService.updateCategory(id, data);
  }

  @ApiOperation({ summary: 'Delete category' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteCategory(@Param('id') id: string) {
    return this.categoriesService.deleteCategory(id);
  }
}
