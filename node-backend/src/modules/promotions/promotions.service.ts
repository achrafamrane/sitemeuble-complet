import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class PromotionsService {
  constructor(private readonly prisma: PrismaService) {}

  toPromotionDTO(p: any) {
    if (!p) return null;
    return {
      id: Number(p.id),
      name: p.name,
      description: p.description,
      type: p.type,
      discount: p.discount ? Number(p.discount) : 0,
      code: p.code,
      validFrom: p.validFrom,
      validUntil: p.validUntil,
      isActive: p.isActive,
      minOrderAmount: p.minOrderAmount ? Number(p.minOrderAmount) : null,
      scope: p.scope,
      applicableCategories: p.applicableCategories
        ? p.applicableCategories.map((c: any) => c.category?.slug || c.category?.name || c.categoryId)
        : [],
      applicableProducts: p.applicableProducts
        ? p.applicableProducts.map((pr: any) => pr.product?.name || pr.productId)
        : [],
    };
  }

  async getAll() {
    const list = await this.prisma.promotion.findMany({
      include: {
        applicableCategories: { include: { category: true } },
        applicableProducts: { include: { product: true } },
      },
      orderBy: { id: 'desc' },
    });
    return list.map((p) => this.toPromotionDTO(p));
  }

  async getActive() {
    const now = new Date();
    const list = await this.prisma.promotion.findMany({
      where: {
        isActive: true,
        validFrom: { lte: now },
        validUntil: { gte: now },
      },
      include: {
        applicableCategories: { include: { category: true } },
        applicableProducts: { include: { product: true } },
      },
      orderBy: { id: 'desc' },
    });
    return list.map((p) => this.toPromotionDTO(p));
  }

  async getActiveCount() {
    const now = new Date();
    return this.prisma.promotion.count({
      where: {
        isActive: true,
        validFrom: { lte: now },
        validUntil: { gte: now },
      },
    });
  }

  async getById(id: string | number | bigint) {
    const p = await this.prisma.promotion.findUnique({
      where: { id: BigInt(id) },
      include: {
        applicableCategories: { include: { category: true } },
        applicableProducts: { include: { product: true } },
      },
    });
    if (!p) throw new NotFoundException(`Promotion ${id} not found`);
    return this.toPromotionDTO(p);
  }

  async getByCode(code: string) {
    const p = await this.prisma.promotion.findUnique({
      where: { code },
      include: {
        applicableCategories: { include: { category: true } },
        applicableProducts: { include: { product: true } },
      },
    });
    if (!p) throw new NotFoundException(`Promotion with code ${code} not found`);
    return this.toPromotionDTO(p);
  }

  async getActiveByCode(code: string) {
    const now = new Date();
    const p = await this.prisma.promotion.findFirst({
      where: {
        code,
        isActive: true,
        validFrom: { lte: now },
        validUntil: { gte: now },
      },
      include: {
        applicableCategories: { include: { category: true } },
        applicableProducts: { include: { product: true } },
      },
    });
    if (!p) throw new NotFoundException(`Active promotion with code ${code} not found`);
    return this.toPromotionDTO(p);
  }

  async getByType(type: string) {
    const list = await this.prisma.promotion.findMany({
      where: { type },
      include: {
        applicableCategories: { include: { category: true } },
        applicableProducts: { include: { product: true } },
      },
    });
    return list.map((p) => this.toPromotionDTO(p));
  }

  async getExpired() {
    const now = new Date();
    const list = await this.prisma.promotion.findMany({
      where: { validUntil: { lt: now } },
      include: {
        applicableCategories: { include: { category: true } },
        applicableProducts: { include: { product: true } },
      },
    });
    return list.map((p) => this.toPromotionDTO(p));
  }

  async create(data: any) {
    const promotion = await this.prisma.promotion.create({
      data: {
        title: data.title || data.name,
        description: data.description,
        type: data.type,
        discount: data.discount,
        code: data.code,
        validFrom: new Date(data.validFrom),
        validUntil: new Date(data.validUntil),
        isActive: data.isActive !== undefined ? data.isActive : true,
        minOrderAmount: data.minOrderAmount,
        scope: data.scope,
      },
    });

    if (data.categoryIds && Array.isArray(data.categoryIds)) {
      for (const catId of data.categoryIds) {
        await this.prisma.promotionCategory.create({
          data: {
            promotionId: promotion.id,
            categoryId: BigInt(catId),
          },
        });
      }
    }

    if (data.productIds && Array.isArray(data.productIds)) {
      for (const prodId of data.productIds) {
        await this.prisma.promotionProduct.create({
          data: {
            promotionId: promotion.id,
            productId: BigInt(prodId),
          },
        });
      }
    }

    return this.getById(promotion.id);
  }

  async update(id: string | number | bigint, data: any) {
    await this.getById(id);

    await this.prisma.promotion.update({
      where: { id: BigInt(id) },
      data: {
        title: data.title || data.name,
        description: data.description,
        type: data.type,
        discount: data.discount,
        code: data.code,
        validFrom: data.validFrom ? new Date(data.validFrom) : undefined,
        validUntil: data.validUntil ? new Date(data.validUntil) : undefined,
        isActive: data.isActive,
        minOrderAmount: data.minOrderAmount,
        scope: data.scope,
      },
    });

    return this.getById(id);
  }

  async delete(id: string | number | bigint) {
    await this.getById(id);
    await this.prisma.promotion.delete({
      where: { id: BigInt(id) },
    });
  }

  async toggle(id: string | number | bigint) {
    const p = await this.getById(id);
    await this.prisma.promotion.update({
      where: { id: BigInt(id) },
      data: { isActive: !p.isActive },
    });
    return this.getById(id);
  }

  async validateCode(code: string, orderAmount: number) {
    const promo = await this.getActiveByCode(code);
    if (promo.minOrderAmount && orderAmount < promo.minOrderAmount) {
      throw new BadRequestException(
        `Order amount must be at least ${promo.minOrderAmount} to apply this promo code`,
      );
    }
    return {
      valid: true,
      promotion: promo,
    };
  }

  async calculateDiscount(code: string, orderAmount: number) {
    const promo = await this.getActiveByCode(code);
    let discountAmount = 0;

    if (promo.type === 'PERCENTAGE') {
      discountAmount = (orderAmount * promo.discount) / 100;
    } else if (promo.type === 'FIXED_AMOUNT') {
      discountAmount = Math.min(promo.discount, orderAmount);
    } else if (promo.type === 'FREE_SHIPPING') {
      discountAmount = 0; // Handled in shipping
    }

    const finalAmount = Math.max(0, orderAmount - discountAmount);

    return {
      discountAmount,
      finalAmount,
      promotion: promo,
    };
  }

  async getByScope(scope: string) {
    const list = await this.prisma.promotion.findMany({
      where: { scope },
      include: {
        applicableCategories: { include: { category: true } },
        applicableProducts: { include: { product: true } },
      },
    });
    return list.map((p) => this.toPromotionDTO(p));
  }
}
