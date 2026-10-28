import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UploadService } from '../upload/upload.service';

@Injectable()
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly uploadService: UploadService,
  ) {}

  toProductDTO(product: any) {
    if (!product) return null;

    let images: string[] = [];
    if (product.images && product.images.length > 0) {
      images = product.images.map((img: any) => img.imageUrl);
    } else if (product.image) {
      images = [product.image];
    }

    const availableColors = product.availableColors
      ? product.availableColors.map((c: any) => ({
          id: Number(c.id),
          name: c.name,
          hex: c.hex,
        }))
      : [];

    let features: string[] = [];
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

  private buildPageResponse(content: any[], totalElements: number, page: number, size: number) {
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
    const orderBy: any = {};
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

  async getProductsByCategory(categorySlug: string, page = 0, size = 10) {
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

  async searchProducts(
    search?: string,
    category?: string,
    minPrice?: number,
    maxPrice?: number,
    inStock?: boolean,
    page = 0,
    size = 10,
    sortBy = 'name',
    sortDir = 'asc',
  ) {
    const skip = page * size;
    const where: any = {};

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
      if (minPrice !== undefined) where.price.gte = minPrice;
      if (maxPrice !== undefined) where.price.lte = maxPrice;
    }
    if (inStock !== undefined) {
      where.inStock = inStock;
    }

    const orderBy: any = {};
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

  async getProductById(id: string | number | bigint) {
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
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    return this.toProductDTO(product);
  }

  async getProductByName(name: string) {
    const products = await this.prisma.product.findMany({
      where: { name: { contains: name, mode: 'insensitive' } },
      include: { category: true, deliveryCompany: true, images: true, availableColors: true },
    });
    return products.map((p) => this.toProductDTO(p));
  }

  async createProduct(data: any) {
    let categoryId = data.categoryId;
    if (!categoryId && data.category) {
      if (typeof data.category === 'object' && data.category?.id) {
        categoryId = data.category.id;
      } else if (!isNaN(Number(data.category)) && String(data.category).trim() !== '') {
        categoryId = Number(data.category);
      } else {
        const cat = await this.prisma.category.findFirst({
          where: { OR: [{ slug: String(data.category) }, { name: String(data.category) }] },
        });
        if (cat) categoryId = cat.id;
      }
    }

    if (!categoryId) {
      const firstCat = await this.prisma.category.findFirst();
      if (firstCat) {
        categoryId = firstCat.id;
      } else {
        throw new BadRequestException('Category is required and no categories exist in database');
      }
    }

    const categoryExists = await this.prisma.category.findUnique({
      where: { id: BigInt(categoryId) },
    });
    if (!categoryExists) {
      throw new BadRequestException(`Category with ID ${categoryId} not found`);
    }

    let deliveryCompanyConnect: any = undefined;
    if (data.deliveryCompanyId) {
      const dc = await this.prisma.deliveryCompany.findUnique({
        where: { id: BigInt(data.deliveryCompanyId) },
      });
      if (dc) {
        deliveryCompanyConnect = { connect: { id: dc.id } };
      }
    }

    let mainImage = data.image;
    if (!mainImage && Array.isArray(data.images) && data.images.length > 0) {
      mainImage = typeof data.images[0] === 'string' ? data.images[0] : data.images[0]?.imageUrl;
    }
    if (!mainImage || typeof mainImage !== 'string' || mainImage.trim() === '') {
      mainImage = '/placeholder.svg';
    }

    const features = Array.isArray(data.features) ? data.features.join(', ') : (data.features || null);
    const price = data.price !== undefined && data.price !== null && data.price !== '' ? Number(data.price) : 0;
    const discountPrice =
      data.discountPrice !== undefined && data.discountPrice !== null && data.discountPrice !== ''
        ? Number(data.discountPrice)
        : null;
    const originalPrice =
      data.originalPrice !== undefined && data.originalPrice !== null && data.originalPrice !== ''
        ? Number(data.originalPrice)
        : null;

    const product = await this.prisma.product.create({
      data: {
        name: data.name || 'Produit sans nom',
        description: data.description || '',
        price,
        discountPrice,
        originalPrice,
        image: mainImage,
        inStock: data.inStock !== undefined ? Boolean(data.inStock) : true,
        featured: data.featured !== undefined ? Boolean(data.featured) : false,
        specifications: data.specifications || null,
        features,
        dimensions: data.dimensions || null,
        material: data.material || null,
        doorsDrawers: data.doorsDrawers || null,
        wardrobeType: data.wardrobeType || null,
        additionalOptions: data.additionalOptions || null,
        style: data.style || null,
        storage: data.storage || null,
        idealUse: data.idealUse || null,
        conditionPaiement: data.conditionPaiement || 'APRES_LIVRAISON',
        active: data.active !== undefined ? Boolean(data.active) : true,
        category: {
          connect: { id: BigInt(categoryId) },
        },
        ...(deliveryCompanyConnect ? { deliveryCompany: deliveryCompanyConnect } : {}),
      },
      include: { category: true, deliveryCompany: true, images: true, availableColors: true },
    });

    // If additional images were provided in data.images, save them
    if (Array.isArray(data.images) && data.images.length > 0) {
      for (let i = 0; i < data.images.length; i++) {
        const imgItem = data.images[i];
        const url = typeof imgItem === 'string' ? imgItem : imgItem?.imageUrl;
        if (url && typeof url === 'string' && url.trim() !== '') {
          await this.prisma.productImage
            .create({
              data: {
                productId: product.id,
                imageUrl: url,
                isPrimary: i === 0,
                sortOrder: i,
              },
            })
            .catch(() => {});
        }
      }
    }

    // Update category product count
    await this.prisma.category
      .update({
        where: { id: BigInt(categoryId) },
        data: { productCount: { increment: 1 } },
      })
      .catch(() => {});

    // Re-fetch product to include any newly created images
    const createdProduct = await this.prisma.product.findUnique({
      where: { id: product.id },
      include: { category: true, deliveryCompany: true, images: true, availableColors: true },
    });

    return this.toProductDTO(createdProduct || product);
  }

  async updateProduct(id: string | number | bigint, data: any) {
    await this.getProductById(id);

    const updateData: any = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.description !== undefined) updateData.description = data.description || '';
    if (data.price !== undefined && data.price !== null) updateData.price = Number(data.price);
    if (data.discountPrice !== undefined) {
      updateData.discountPrice =
        data.discountPrice !== null && data.discountPrice !== '' ? Number(data.discountPrice) : null;
    }
    if (data.originalPrice !== undefined) {
      updateData.originalPrice =
        data.originalPrice !== null && data.originalPrice !== '' ? Number(data.originalPrice) : null;
    }
    if (data.image !== undefined) updateData.image = data.image || '/placeholder.svg';
    if (data.inStock !== undefined) updateData.inStock = Boolean(data.inStock);
    if (data.featured !== undefined) updateData.featured = Boolean(data.featured);
    if (data.specifications !== undefined) updateData.specifications = data.specifications;
    if (data.features !== undefined) {
      updateData.features = Array.isArray(data.features) ? data.features.join(', ') : data.features;
    }
    if (data.dimensions !== undefined) updateData.dimensions = data.dimensions;
    if (data.material !== undefined) updateData.material = data.material;
    if (data.doorsDrawers !== undefined) updateData.doorsDrawers = data.doorsDrawers;
    if (data.wardrobeType !== undefined) updateData.wardrobeType = data.wardrobeType;
    if (data.additionalOptions !== undefined) updateData.additionalOptions = data.additionalOptions;
    if (data.style !== undefined) updateData.style = data.style;
    if (data.storage !== undefined) updateData.storage = data.storage;
    if (data.idealUse !== undefined) updateData.idealUse = data.idealUse;
    if (data.conditionPaiement !== undefined) updateData.conditionPaiement = data.conditionPaiement;
    if (data.active !== undefined) updateData.active = Boolean(data.active);

    if (data.categoryId !== undefined) {
      updateData.category = { connect: { id: BigInt(data.categoryId) } };
    } else if (data.category) {
      let catId: any = null;
      if (typeof data.category === 'object' && data.category?.id) {
        catId = data.category.id;
      } else if (!isNaN(Number(data.category)) && String(data.category).trim() !== '') {
        catId = Number(data.category);
      } else {
        const cat = await this.prisma.category.findFirst({
          where: { OR: [{ slug: String(data.category) }, { name: String(data.category) }] },
        });
        if (cat) catId = cat.id;
      }
      if (catId) {
        updateData.category = { connect: { id: BigInt(catId) } };
      }
    }

    if (data.deliveryCompanyId !== undefined) {
      if (data.deliveryCompanyId) {
        updateData.deliveryCompany = { connect: { id: BigInt(data.deliveryCompanyId) } };
      } else {
        updateData.deliveryCompany = { disconnect: true };
      }
    }

    const updated = await this.prisma.product.update({
      where: { id: BigInt(id) },
      data: updateData,
      include: { category: true, deliveryCompany: true, images: true, availableColors: true },
    });

    return this.toProductDTO(updated);
  }

  async deleteProduct(id: string | number | bigint) {
    const product = await this.getProductById(id);

    // Collect all image paths associated with this product before deletion
    const imagesToDelete = new Set<string>();
    if (product.image) {
      imagesToDelete.add(product.image);
    }
    if (Array.isArray(product.images)) {
      for (const img of product.images) {
        if (img) imagesToDelete.add(img);
      }
    }

    const dbImages = await this.prisma.productImage.findMany({
      where: { productId: BigInt(id) },
    });
    for (const dbi of dbImages) {
      if (dbi.imageUrl) imagesToDelete.add(dbi.imageUrl);
    }

    // Clean up dependent child records in DB to prevent foreign key errors
    await this.prisma.productImage.deleteMany({ where: { productId: BigInt(id) } }).catch(() => {});
    await this.prisma.productColor.deleteMany({ where: { productId: BigInt(id) } }).catch(() => {});
    await this.prisma.deliveryPrice.deleteMany({ where: { productId: BigInt(id) } }).catch(() => {});
    await this.prisma.promotionProduct.deleteMany({ where: { productId: BigInt(id) } }).catch(() => {});
    await this.prisma.review.deleteMany({ where: { productId: BigInt(id) } }).catch(() => {});
    await this.prisma.packProduct.deleteMany({ where: { productId: BigInt(id) } }).catch(() => {});

    // Delete product from database
    await this.prisma.product.delete({
      where: { id: BigInt(id) },
    });

    // Update category count
    if (product.categoryId) {
      await this.prisma.category
        .update({
          where: { id: BigInt(product.categoryId) },
          data: { productCount: { decrement: 1 } },
        })
        .catch(() => {});
    }

    // Delete image files from disk on server
    for (const imgUrl of imagesToDelete) {
      try {
        this.uploadService.deleteFile(imgUrl);
      } catch (err) {
        console.error(`Failed to delete product image file ${imgUrl}:`, err);
      }
    }
  }

  async getActiveProducts(page = 0, size = 10, sortBy = 'id', sortDir = 'asc') {
    const skip = page * size;
    const where = { active: true };
    const orderBy: any = {};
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
    const orderBy: any = {};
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

  async getActiveProductsByCategory(categorySlug: string, page = 0, size = 10) {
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

  async searchActiveProducts(search?: string, category?: string, minPrice?: number, maxPrice?: number, inStock?: boolean, page = 0, size = 10, sortBy = 'name', sortDir = 'asc') {
    return this.searchProducts(search, category, minPrice, maxPrice, inStock, page, size, sortBy, sortDir);
  }

  async getActiveTopRatedProducts(page = 0, size = 10) {
    return this.getTopRatedProducts(page, size);
  }

  async getActiveDiscountedProducts() {
    return this.getDiscountedProducts();
  }

  async toggleProductStatus(id: string | number | bigint) {
    const prod = await this.getProductById(id);
    return this.prisma.product.update({
      where: { id: BigInt(id) },
      data: { active: !prod.active },
    });
  }

  async activateProduct(id: string | number | bigint) {
    await this.getProductById(id);
    return this.prisma.product.update({
      where: { id: BigInt(id) },
      data: { active: true },
    });
  }

  async deactivateProduct(id: string | number | bigint) {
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
    const [totalProducts, activeProducts, inactiveProducts, inStockProducts, featuredProducts] =
      await Promise.all([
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

  async getSimilarProducts(productId: string | number | bigint, categorySlugOrId: string | number, limit = 4) {
    const where: any = {
      id: { not: BigInt(productId) },
      active: true,
    };
    if (typeof categorySlugOrId === 'number' || !isNaN(Number(categorySlugOrId))) {
      where.categoryId = BigInt(categorySlugOrId);
    } else {
      where.category = { slug: categorySlugOrId };
    }

    const products = await this.prisma.product.findMany({
      where,
      take: limit,
      include: { category: true, deliveryCompany: true, images: true, availableColors: true },
    });
    return products.map((p) => this.toProductDTO(p));
  }

  async getProductsByDeliveryCompany(name: string) {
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

  async setDeliveryCompany(productId: string | number | bigint, deliveryCompanyId: string | number | bigint) {
    return this.prisma.product.update({
      where: { id: BigInt(productId) },
      data: { deliveryCompanyId: BigInt(deliveryCompanyId) },
    });
  }

  async removeDeliveryCompany(productId: string | number | bigint) {
    return this.prisma.product.update({
      where: { id: BigInt(productId) },
      data: { deliveryCompanyId: null },
    });
  }

  async getProductsByDeliveryCompanyId(deliveryCompanyId: string | number | bigint) {
    const products = await this.prisma.product.findMany({
      where: { deliveryCompanyId: BigInt(deliveryCompanyId), active: true },
      include: { category: true, deliveryCompany: true, images: true, availableColors: true },
    });
    return products.map((p) => this.toProductDTO(p));
  }

  async addImageToProduct(productId: string | number | bigint, data: any) {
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

  async addColorToProduct(productId: string | number | bigint, data: any) {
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

  async removeImageFromProduct(productId: string | number | bigint, imageId: string | number | bigint) {
    const img = await this.prisma.productImage.findFirst({
      where: {
        id: BigInt(imageId),
        productId: BigInt(productId),
      },
    });
    await this.prisma.productImage.deleteMany({
      where: {
        id: BigInt(imageId),
        productId: BigInt(productId),
      },
    });
    if (img && img.imageUrl) {
      try {
        this.uploadService.deleteFile(img.imageUrl);
      } catch (err) {
        console.error(`Failed to delete product image file ${img.imageUrl}:`, err);
      }
    }
  }

  async removeColorFromProduct(productId: string | number | bigint, colorId: string | number | bigint) {
    await this.prisma.productColor.deleteMany({
      where: {
        id: BigInt(colorId),
        productId: BigInt(productId),
      },
    });
  }

  async getProductsByPromotionId(promotionId: string | number | bigint) {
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
    const deliveryCompanyAssignments: Record<string, number> = {};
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

  async testProductDeliveryCompany(id: string | number | bigint) {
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
}
