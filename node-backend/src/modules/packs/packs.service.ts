import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UploadService } from '../upload/upload.service';

@Injectable()
export class PacksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly uploadService: UploadService,
  ) {}

  toPackDTO(pack: any) {
    if (!pack) return null;

    const products = pack.products
      ? pack.products.map((pp: any) => pp.product?.name).filter(Boolean)
      : [];

    let features: string[] = [];
    if (pack.features) {
      features = pack.features.split('\n').filter(Boolean);
    }

    const originalPrice = pack.originalPrice ? Number(pack.originalPrice) : 0;
    const packPrice = pack.packPrice ? Number(pack.packPrice) : 0;
    const computedSavings = originalPrice > packPrice ? originalPrice - packPrice : 0;
    const savings =
      pack.savings !== null && pack.savings !== undefined && Number(pack.savings) > 0
        ? Number(pack.savings)
        : computedSavings;

    return {
      id: Number(pack.id),
      name: pack.name,
      description: pack.description,
      image: pack.image,
      originalPrice,
      packPrice,
      savings,
      features,
      isAvailable: pack.isAvailable,
      validUntil: pack.validUntil,
      deliveryCompany: pack.deliveryCompany?.name || null,
      deliveryCompanyId: pack.deliveryCompanyId ? Number(pack.deliveryCompanyId) : null,
      products,
      hasPromotion: false,
    };
  }

  async getAllPacks() {
    const packs = await this.prisma.pack.findMany({
      include: {
        deliveryCompany: true,
        products: { include: { product: true } },
      },
      orderBy: { id: 'desc' },
    });
    return packs.map((p) => this.toPackDTO(p));
  }

  async getPacksPage(page = 0, size = 10) {
    const skip = page * size;
    const [content, totalElements] = await Promise.all([
      this.prisma.pack.findMany({
        skip,
        take: size,
        include: {
          deliveryCompany: true,
          products: { include: { product: true } },
        },
        orderBy: { id: 'desc' },
      }),
      this.prisma.pack.count(),
    ]);

    const totalPages = Math.ceil(totalElements / size);
    return {
      content: content.map((p) => this.toPackDTO(p)),
      totalElements,
      totalPages,
      size,
      number: page,
      first: page === 0,
      last: page >= totalPages - 1,
      empty: content.length === 0,
    };
  }

  async getAvailablePacks() {
    const packs = await this.prisma.pack.findMany({
      where: { isAvailable: true },
      include: {
        deliveryCompany: true,
        products: { include: { product: true } },
      },
    });
    return packs.map((p) => this.toPackDTO(p));
  }

  async getValidPacks() {
    const packs = await this.prisma.pack.findMany({
      where: {
        isAvailable: true,
        OR: [
          { validUntil: null },
          { validUntil: { gte: new Date() } },
        ],
      },
      include: {
        deliveryCompany: true,
        products: { include: { product: true } },
      },
    });
    return packs.map((p) => this.toPackDTO(p));
  }

  async getPacksOrderBySavings() {
    const packs = await this.prisma.pack.findMany({
      where: { isAvailable: true },
      orderBy: { savings: 'desc' },
      include: {
        deliveryCompany: true,
        products: { include: { product: true } },
      },
    });
    return packs.map((p) => this.toPackDTO(p));
  }

  async searchPacksByName(name: string) {
    const packs = await this.prisma.pack.findMany({
      where: { name: { contains: name, mode: 'insensitive' } },
      include: {
        deliveryCompany: true,
        products: { include: { product: true } },
      },
    });
    return packs.map((p) => this.toPackDTO(p));
  }

  async getPackById(id: string | number | bigint) {
    const pack = await this.prisma.pack.findUnique({
      where: { id: BigInt(id) },
      include: {
        deliveryCompany: true,
        products: { include: { product: true } },
      },
    });
    if (!pack) throw new NotFoundException(`Pack with ID ${id} not found`);
    return this.toPackDTO(pack);
  }

  async createPack(data: any) {
    const originalPrice = Number(data.originalPrice) || 0;
    const packPrice = Number(data.packPrice) || 0;
    const computedSavings = originalPrice > packPrice ? originalPrice - packPrice : 0;
    const savings =
      data.savings !== undefined && Number(data.savings) > 0
        ? Number(data.savings)
        : computedSavings;
    const features = Array.isArray(data.features) ? data.features.join('\n') : data.features;

    const pack = await this.prisma.pack.create({
      data: {
        name: data.name,
        description: data.description,
        image: data.image,
        originalPrice,
        packPrice,
        savings,
        features,
        isAvailable: data.isAvailable !== undefined ? data.isAvailable : true,
        validUntil: data.validUntil ? new Date(data.validUntil) : null,
        deliveryCompanyId: data.deliveryCompanyId ? BigInt(data.deliveryCompanyId) : null,
      },
      include: {
        deliveryCompany: true,
        products: { include: { product: true } },
      },
    });

    if (data.productIds && Array.isArray(data.productIds)) {
      for (const prodId of data.productIds) {
        await this.prisma.packProduct.create({
          data: {
            packId: pack.id,
            productId: BigInt(prodId),
            quantity: 1,
          },
        });
      }
    }

    return this.getPackById(pack.id);
  }

  async updatePack(id: string | number | bigint, data: any) {
    const existing = await this.getPackById(id);

    const updateData: any = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.image !== undefined) updateData.image = data.image;
    if (data.originalPrice !== undefined) updateData.originalPrice = Number(data.originalPrice);
    if (data.packPrice !== undefined) updateData.packPrice = Number(data.packPrice);

    const origPrice = data.originalPrice !== undefined ? Number(data.originalPrice) : Number(existing.originalPrice || 0);
    const pPrice = data.packPrice !== undefined ? Number(data.packPrice) : Number(existing.packPrice || 0);
    const autoSavings = origPrice > pPrice ? origPrice - pPrice : 0;
    updateData.savings = data.savings !== undefined && Number(data.savings) > 0 ? Number(data.savings) : autoSavings;

    if (data.features !== undefined) {
      updateData.features = Array.isArray(data.features) ? data.features.join('\n') : data.features;
    }
    if (data.isAvailable !== undefined) updateData.isAvailable = data.isAvailable;
    if (data.validUntil !== undefined) {
      updateData.validUntil = data.validUntil ? new Date(data.validUntil) : null;
    }
    if (data.deliveryCompanyId !== undefined) {
      updateData.deliveryCompanyId = data.deliveryCompanyId ? BigInt(data.deliveryCompanyId) : null;
    }

    await this.prisma.pack.update({
      where: { id: BigInt(id) },
      data: updateData,
    });

    // Delete old image from disk if updated with a different one
    if (data.image !== undefined && existing.image && existing.image !== data.image) {
      try {
        this.uploadService.deleteFile(existing.image);
      } catch (err) {}
    }

    return this.getPackById(id);
  }

  async deletePack(id: string | number | bigint) {
    const pack = await this.getPackById(id);

    // Clean up dependent child records
    await this.prisma.packProduct
      .deleteMany({
        where: { packId: BigInt(id) },
      })
      .catch(() => {});
    await this.prisma.deliveryPrice
      .deleteMany({
        where: { packId: BigInt(id) },
      })
      .catch(() => {});

    // Delete pack from database
    await this.prisma.pack.delete({
      where: { id: BigInt(id) },
    });

    // Delete pack image from server disk
    if (pack.image) {
      try {
        this.uploadService.deleteFile(pack.image);
      } catch (err) {
        console.error(`Failed to delete pack image file ${pack.image}:`, err);
      }
    }
  }

  async addProductToPack(packId: string | number | bigint, productId: string | number | bigint, quantity = 1) {
    await this.prisma.packProduct.upsert({
      where: {
        packId_productId: {
          packId: BigInt(packId),
          productId: BigInt(productId),
        },
      },
      update: { quantity },
      create: {
        packId: BigInt(packId),
        productId: BigInt(productId),
        quantity,
      },
    });
    return this.getPackById(packId);
  }

  async removeProductFromPack(packId: string | number | bigint, productId: string | number | bigint) {
    await this.prisma.packProduct.deleteMany({
      where: {
        packId: BigInt(packId),
        productId: BigInt(productId),
      },
    });
    return this.getPackById(packId);
  }

  async togglePackAvailability(id: string | number | bigint) {
    const pack = await this.getPackById(id);
    await this.prisma.pack.update({
      where: { id: BigInt(id) },
      data: { isAvailable: !pack.isAvailable },
    });
    return this.getPackById(id);
  }
}
