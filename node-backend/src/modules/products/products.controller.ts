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
import { ProductsService } from './products.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Products')
@Controller('api/products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @ApiOperation({ summary: 'Get all products paged' })
  @Get()
  getAllProducts(
    @Query('page') page = '0',
    @Query('size') size = '10',
    @Query('sortBy') sortBy = 'id',
    @Query('sortDir') sortDir = 'asc',
  ) {
    return this.productsService.getAllProducts(
      parseInt(page, 10),
      parseInt(size, 10),
      sortBy,
      sortDir,
    );
  }

  @ApiOperation({ summary: 'Get featured products' })
  @Get('featured')
  getFeaturedProducts() {
    return this.productsService.getFeaturedProducts();
  }

  @ApiOperation({ summary: 'Get in stock products' })
  @Get('in-stock')
  getInStockProducts(
    @Query('page') page = '0',
    @Query('size') size = '10',
  ) {
    return this.productsService.getInStockProducts(parseInt(page, 10), parseInt(size, 10));
  }

  @ApiOperation({ summary: 'Get products by category' })
  @Get('category/:categorySlug')
  getProductsByCategory(
    @Param('categorySlug') categorySlug: string,
    @Query('page') page = '0',
    @Query('size') size = '10',
  ) {
    return this.productsService.getProductsByCategory(
      categorySlug,
      parseInt(page, 10),
      parseInt(size, 10),
    );
  }

  @ApiOperation({ summary: 'Search products' })
  @Get('search')
  searchProducts(
    @Query('search') search?: string,
    @Query('category') category?: string,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('inStock') inStock?: string,
    @Query('page') page = '0',
    @Query('size') size = '10',
    @Query('sortBy') sortBy = 'name',
    @Query('sortDir') sortDir = 'asc',
  ) {
    return this.productsService.searchProducts(
      search,
      category,
      minPrice ? parseFloat(minPrice) : undefined,
      maxPrice ? parseFloat(maxPrice) : undefined,
      inStock !== undefined ? inStock === 'true' : undefined,
      parseInt(page, 10),
      parseInt(size, 10),
      sortBy,
      sortDir,
    );
  }

  @ApiOperation({ summary: 'Get top rated products' })
  @Get('top-rated')
  getTopRatedProducts(
    @Query('page') page = '0',
    @Query('size') size = '10',
  ) {
    return this.productsService.getTopRatedProducts(parseInt(page, 10), parseInt(size, 10));
  }

  @ApiOperation({ summary: 'Get discounted products' })
  @Get('discounted')
  getDiscountedProducts() {
    return this.productsService.getDiscountedProducts();
  }

  @ApiOperation({ summary: 'Get product statistics' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('statistics')
  getProductStatistics() {
    return this.productsService.getProductStatistics();
  }

  @ApiOperation({ summary: 'Get active products count' })
  @Get('active/count')
  async getActiveProductsCount() {
    return this.productsService.getActiveProductsCount();
  }

  @ApiOperation({ summary: 'Get inactive products count' })
  @Get('inactive/count')
  async getInactiveProductsCount() {
    return this.productsService.getInactiveProductsCount();
  }

  @ApiOperation({ summary: 'Get active products' })
  @Get('active')
  getActiveProducts(
    @Query('page') page = '0',
    @Query('size') size = '10',
    @Query('sortBy') sortBy = 'id',
    @Query('sortDir') sortDir = 'asc',
  ) {
    return this.productsService.getActiveProducts(
      parseInt(page, 10),
      parseInt(size, 10),
      sortBy,
      sortDir,
    );
  }

  @ApiOperation({ summary: 'Get inactive products' })
  @Get('inactive')
  getInactiveProducts(
    @Query('page') page = '0',
    @Query('size') size = '10',
    @Query('sortBy') sortBy = 'id',
    @Query('sortDir') sortDir = 'asc',
  ) {
    return this.productsService.getInactiveProducts(
      parseInt(page, 10),
      parseInt(size, 10),
      sortBy,
      sortDir,
    );
  }

  @ApiOperation({ summary: 'Get active products by category' })
  @Get('active/category/:categorySlug')
  getActiveProductsByCategory(
    @Param('categorySlug') categorySlug: string,
    @Query('page') page = '0',
    @Query('size') size = '10',
  ) {
    return this.productsService.getActiveProductsByCategory(
      categorySlug,
      parseInt(page, 10),
      parseInt(size, 10),
    );
  }

  @ApiOperation({ summary: 'Get active featured products' })
  @Get('active/featured')
  getActiveFeaturedProducts() {
    return this.productsService.getActiveFeaturedProducts();
  }

  @ApiOperation({ summary: 'Get active in-stock products' })
  @Get('active/in-stock')
  getActiveInStockProducts(
    @Query('page') page = '0',
    @Query('size') size = '10',
  ) {
    return this.productsService.getActiveInStockProducts(parseInt(page, 10), parseInt(size, 10));
  }

  @ApiOperation({ summary: 'Search active products' })
  @Get('active/search')
  searchActiveProducts(
    @Query('search') search?: string,
    @Query('category') category?: string,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('inStock') inStock?: string,
    @Query('page') page = '0',
    @Query('size') size = '10',
    @Query('sortBy') sortBy = 'name',
    @Query('sortDir') sortDir = 'asc',
  ) {
    return this.productsService.searchActiveProducts(
      search,
      category,
      minPrice ? parseFloat(minPrice) : undefined,
      maxPrice ? parseFloat(maxPrice) : undefined,
      inStock !== undefined ? inStock === 'true' : undefined,
      parseInt(page, 10),
      parseInt(size, 10),
      sortBy,
      sortDir,
    );
  }

  @ApiOperation({ summary: 'Get active top rated products' })
  @Get('active/top-rated')
  getActiveTopRatedProducts(
    @Query('page') page = '0',
    @Query('size') size = '10',
  ) {
    return this.productsService.getActiveTopRatedProducts(parseInt(page, 10), parseInt(size, 10));
  }

  @ApiOperation({ summary: 'Get active discounted products' })
  @Get('active/discounted')
  getActiveDiscountedProducts() {
    return this.productsService.getActiveDiscountedProducts();
  }

  @ApiOperation({ summary: 'Get similar products by category ID' })
  @Get(':productId/similar/category/:categoryId')
  getSimilarByCategory(
    @Param('productId') productId: string,
    @Param('categoryId') categoryId: string,
  ) {
    return this.productsService.getSimilarProducts(productId, categoryId);
  }

  @ApiOperation({ summary: 'Get similar products by category slug' })
  @Get(':productId/similar/category-slug/:categorySlug')
  getSimilarByCategorySlug(
    @Param('productId') productId: string,
    @Param('categorySlug') categorySlug: string,
  ) {
    return this.productsService.getSimilarProducts(productId, categorySlug);
  }

  @ApiOperation({ summary: 'Get products by delivery company' })
  @Get('delivery-company/:deliveryCompanyName')
  getProductsByDeliveryCompany(@Param('deliveryCompanyName') deliveryCompanyName: string) {
    return this.productsService.getProductsByDeliveryCompany(deliveryCompanyName);
  }

  @ApiOperation({ summary: 'Get products with no delivery company' })
  @Get('no-delivery-company')
  getProductsWithNoDeliveryCompany() {
    return this.productsService.getProductsWithNoDeliveryCompany();
  }

  @ApiOperation({ summary: 'Get products by delivery company ID' })
  @Get('delivery-company-id/:deliveryCompanyId')
  getProductsByDeliveryCompanyId(@Param('deliveryCompanyId') deliveryCompanyId: string) {
    return this.productsService.getProductsByDeliveryCompanyId(deliveryCompanyId);
  }

  @ApiOperation({ summary: 'Search product by name' })
  @Get('search/name')
  getProductByName(@Query('name') name: string) {
    return this.productsService.getProductByName(name || '');
  }

  @ApiOperation({ summary: 'Get product by ID' })
  @Get(':id')
  getProductById(@Param('id') id: string) {
    return this.productsService.getProductById(id);
  }

  @ApiOperation({ summary: 'Create product' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  createProduct(@Body() data: any) {
    return this.productsService.createProduct(data);
  }

  @ApiOperation({ summary: 'Toggle product status' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id/toggle-status')
  toggleProductStatus(@Param('id') id: string) {
    return this.productsService.toggleProductStatus(id);
  }

  @ApiOperation({ summary: 'Activate product' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id/activate')
  activateProduct(@Param('id') id: string) {
    return this.productsService.activateProduct(id);
  }

  @ApiOperation({ summary: 'Deactivate product' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id/deactivate')
  deactivateProduct(@Param('id') id: string) {
    return this.productsService.deactivateProduct(id);
  }

  @ApiOperation({ summary: 'Set delivery company on product' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id/delivery-company/:deliveryCompanyId')
  setDeliveryCompany(
    @Param('id') id: string,
    @Param('deliveryCompanyId') deliveryCompanyId: string,
  ) {
    return this.productsService.setDeliveryCompany(id, deliveryCompanyId);
  }

  @ApiOperation({ summary: 'Remove delivery company from product' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete(':id/delivery-company')
  removeDeliveryCompany(@Param('id') id: string) {
    return this.productsService.removeDeliveryCompany(id);
  }

  @ApiOperation({ summary: 'Update product' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put(':id')
  updateProduct(@Param('id') id: string, @Body() data: any) {
    return this.productsService.updateProduct(id, data);
  }

  @ApiOperation({ summary: 'Delete product' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteProduct(@Param('id') id: string) {
    return this.productsService.deleteProduct(id);
  }

  @ApiOperation({ summary: 'Add image to product' })
  @Post(':id/images')
  addImageToProduct(@Param('id') id: string, @Body() image: any) {
    return this.productsService.addImageToProduct(id, image);
  }

  @ApiOperation({ summary: 'Add color to product' })
  @Post(':id/colors')
  addColorToProduct(@Param('id') id: string, @Body() color: any) {
    return this.productsService.addColorToProduct(id, color);
  }

  @ApiOperation({ summary: 'Remove image from product' })
  @Delete(':id/images/:imageId')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeImageFromProduct(@Param('id') id: string, @Param('imageId') imageId: string) {
    return this.productsService.removeImageFromProduct(id, imageId);
  }

  @ApiOperation({ summary: 'Remove color from product' })
  @Delete(':id/colors/:colorId')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeColorFromProduct(@Param('id') id: string, @Param('colorId') colorId: string) {
    return this.productsService.removeColorFromProduct(id, colorId);
  }

  @ApiOperation({ summary: 'Get products by promotion ID' })
  @Get('promotion/:promotionId')
  getProductsByPromotionId(@Param('promotionId') promotionId: string) {
    return this.productsService.getProductsByPromotionId(promotionId);
  }

  @ApiOperation({ summary: 'Test products with delivery companies' })
  @Get('test-delivery-companies')
  testProductsWithDeliveryCompanies() {
    return this.productsService.testProductsWithDeliveryCompanies();
  }

  @ApiOperation({ summary: 'Test product delivery company' })
  @Get('test-delivery-company/:id')
  testProductDeliveryCompany(@Param('id') id: string) {
    return this.productsService.testProductDeliveryCompany(id);
  }
}
