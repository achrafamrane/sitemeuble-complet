import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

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
    await this.getCategoryById(id);
    const slug = data.slug || (data.name ? this.generateSlug(data.name) : undefined);

    return this.prisma.category.update({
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
  }

  async deleteCategory(id: string | number | bigint) {
    await this.getCategoryById(id);
    await this.prisma.category.delete({
      where: { id: BigInt(id) },
    });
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
