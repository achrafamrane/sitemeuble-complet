import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UploadService } from '../upload/upload.service';

@Injectable()
export class CategoriesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly uploadService: UploadService,
  ) {}

  private generateSlug(name: string): string {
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

  async getCategoryById(id: string | number | bigint) {
    const category = await this.prisma.category.findUnique({
      where: { id: BigInt(id) },
    });
    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }
    return category;
  }

  async getCategoryBySlug(slug: string) {
    const category = await this.prisma.category.findFirst({
      where: { slug },
    });
    if (!category) {
      throw new NotFoundException(`Category with slug ${slug} not found`);
    }
    return category;
  }

  async searchCategories(query: string) {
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

  async createCategory(data: any) {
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

  async updateCategory(id: string | number | bigint, data: any) {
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

    // Delete old image from disk if updated with a different one
    if (data.image !== undefined && existing.image && existing.image !== data.image) {
      try {
        this.uploadService.deleteFile(existing.image);
      } catch (err) {}
    }

    // Delete old icon from disk if updated with a different one
    if (data.icon !== undefined && existing.icon && existing.icon !== data.icon) {
      try {
        this.uploadService.deleteFile(existing.icon);
      } catch (err) {}
    }

    return updated;
  }

  async deleteCategory(id: string | number | bigint) {
    const category = await this.getCategoryById(id);

    // Prevent deletion if category still has associated products
    const productCount = await this.prisma.product.count({
      where: { categoryId: BigInt(id) },
    });
    if (productCount > 0) {
      throw new BadRequestException(
        `Cannot delete category "${category.name}" because it contains ${productCount} product(s). Please move or delete the products first.`,
      );
    }

    // Clean up promotion categories relation
    await this.prisma.promotionCategory
      .deleteMany({
        where: { categoryId: BigInt(id) },
      })
      .catch(() => {});

    // Delete category from database
    await this.prisma.category.delete({
      where: { id: BigInt(id) },
    });

    // Delete category image from disk
    if (category.image) {
      try {
        this.uploadService.deleteFile(category.image);
      } catch (err) {
        console.error(`Failed to delete category image file ${category.image}:`, err);
      }
    }

    // Delete category icon from disk
    if (category.icon) {
      try {
        this.uploadService.deleteFile(category.icon);
      } catch (err) {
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

  async getActiveCategoryBySlug(slug: string) {
    const category = await this.prisma.category.findFirst({
      where: { slug, active: true },
    });
    if (!category) {
      throw new NotFoundException(`Active category with slug ${slug} not found`);
    }
    return category;
  }

  async searchActiveCategories(query: string) {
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

  async toggleCategoryStatus(id: string | number | bigint) {
    const cat = await this.getCategoryById(id);
    return this.prisma.category.update({
      where: { id: BigInt(id) },
      data: { active: !cat.active },
    });
  }

  async activateCategory(id: string | number | bigint) {
    await this.getCategoryById(id);
    return this.prisma.category.update({
      where: { id: BigInt(id) },
      data: { active: true },
    });
  }

  async deactivateCategory(id: string | number | bigint) {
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
}
