import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class PackProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async getAllPackProducts() {
    return this.prisma.packProduct.findMany({
      include: { product: true, pack: true },
    });
  }

  async getPackProductById(id: string | number | bigint) {
    const pp = await this.prisma.packProduct.findUnique({
      where: { id: BigInt(id) },
      include: { product: true, pack: true },
    });
    if (!pp) throw new NotFoundException(`PackProduct ${id} not found`);
    return pp;
  }

  async getProductsByPackId(packId: string | number | bigint) {
    return this.prisma.packProduct.findMany({
      where: { packId: BigInt(packId) },
      include: { product: true },
    });
  }

  async getProductsByPackIdWithDetails(packId: string | number | bigint) {
    return this.prisma.packProduct.findMany({
      where: { packId: BigInt(packId) },
      include: {
        product: {
          include: { category: true, images: true, availableColors: true },
        },
      },
    });
  }

  async getPacksByProductId(productId: string | number | bigint) {
    return this.prisma.packProduct.findMany({
      where: { productId: BigInt(productId) },
      include: { pack: true },
    });
  }

  async getPacksByProductIdWithDetails(productId: string | number | bigint) {
    return this.prisma.packProduct.findMany({
      where: { productId: BigInt(productId) },
      include: {
        pack: {
          include: { deliveryCompany: true },
        },
      },
    });
  }

  async createPackProduct(data: any) {
    return this.prisma.packProduct.create({
      data: {
        packId: BigInt(data.packId || data.pack?.id),
        productId: BigInt(data.productId || data.product?.id),
        quantity: data.quantity || 1,
      },
      include: { product: true, pack: true },
    });
  }

  async updatePackProduct(id: string | number | bigint, data: any) {
    await this.getPackProductById(id);
    return this.prisma.packProduct.update({
      where: { id: BigInt(id) },
      data: {
        quantity: data.quantity,
      },
      include: { product: true, pack: true },
    });
  }

  async deletePackProduct(id: string | number | bigint) {
    await this.getPackProductById(id);
    await this.prisma.packProduct.delete({
      where: { id: BigInt(id) },
    });
  }

  async deleteAllProductsFromPack(packId: string | number | bigint) {
    await this.prisma.packProduct.deleteMany({
      where: { packId: BigInt(packId) },
    });
  }

  async deleteProductFromPack(packId: string | number | bigint, productId: string | number | bigint) {
    await this.prisma.packProduct.deleteMany({
      where: {
        packId: BigInt(packId),
        productId: BigInt(productId),
      },
    });
  }

  async isProductInPack(packId: string | number | bigint, productId: string | number | bigint) {
    const count = await this.prisma.packProduct.count({
      where: {
        packId: BigInt(packId),
        productId: BigInt(productId),
      },
    });
    return count > 0;
  }

  async getProductCountInPack(packId: string | number | bigint) {
    return this.prisma.packProduct.count({
      where: { packId: BigInt(packId) },
    });
  }

  async getPackCountForProduct(productId: string | number | bigint) {
    return this.prisma.packProduct.count({
      where: { productId: BigInt(productId) },
    });
  }
}
