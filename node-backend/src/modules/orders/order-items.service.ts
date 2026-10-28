import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class OrderItemsService {
  constructor(private readonly prisma: PrismaService) {}

  toOrderItemDTO(item: any) {
    if (!item) return null;
    return {
      id: Number(item.id),
      quantity: item.quantity,
      unitPrice: Number(item.unitPrice),
      totalPrice: Number(item.totalPrice),
      orderId: Number(item.orderId),
      productId: item.productId ? Number(item.productId) : null,
      productName: item.product?.name || null,
      productImage: item.product?.image || null,
      packId: item.packId ? Number(item.packId) : null,
      packName: item.pack?.name || null,
      packImage: item.pack?.image || null,
      selectedColor: item.selectedColor || null,
      product: item.product
        ? {
            id: Number(item.product.id),
            name: item.product.name,
            price: Number(item.product.price),
            description: item.product.description || '',
            image: item.product.image || null,
          }
        : null,
      pack: item.pack
        ? {
            id: Number(item.pack.id),
            name: item.pack.name,
            packPrice: Number(item.pack.packPrice),
            image: item.pack.image || null,
          }
        : null,
    };
  }

  async getAll() {
    const list = await this.prisma.orderItem.findMany({
      include: { product: true, pack: true },
    });
    return list.map((i) => this.toOrderItemDTO(i));
  }

  async getById(id: string | number | bigint) {
    const item = await this.prisma.orderItem.findUnique({
      where: { id: BigInt(id) },
      include: { product: true, pack: true },
    });
    if (!item) throw new NotFoundException(`OrderItem ${id} not found`);
    return this.toOrderItemDTO(item);
  }

  async getByOrderId(orderId: string | number | bigint) {
    const list = await this.prisma.orderItem.findMany({
      where: { orderId: BigInt(orderId) },
      include: { product: true, pack: true },
    });
    return list.map((i) => this.toOrderItemDTO(i));
  }

  async getByOrderIdWithDetails(orderId: string | number | bigint) {
    const list = await this.prisma.orderItem.findMany({
      where: { orderId: BigInt(orderId) },
      include: {
        product: { include: { category: true, images: true, availableColors: true } },
        pack: { include: { deliveryCompany: true } },
      },
    });
    return list.map((i) => this.toOrderItemDTO(i));
  }

  async getByProductId(productId: string | number | bigint) {
    const list = await this.prisma.orderItem.findMany({
      where: { productId: BigInt(productId) },
      include: { product: true },
    });
    return list.map((i) => this.toOrderItemDTO(i));
  }

  async create(data: any) {
    const quantity = Number(data.quantity);
    const unitPrice = Number(data.unitPrice);
    const totalPrice = quantity * unitPrice;

    const item = await this.prisma.orderItem.create({
      data: {
        quantity,
        unitPrice,
        totalPrice,
        orderId: BigInt(data.orderId),
        productId: data.productId ? BigInt(data.productId) : null,
        packId: data.packId ? BigInt(data.packId) : null,
        selectedColor: data.selectedColor,
      },
      include: { product: true, pack: true },
    });
    return this.toOrderItemDTO(item);
  }

  async update(id: string | number | bigint, data: any) {
    const item = await this.getById(id);
    const quantity = data.quantity !== undefined ? Number(data.quantity) : item.quantity;
    const unitPrice = data.unitPrice !== undefined ? Number(data.unitPrice) : item.unitPrice;
    const totalPrice = quantity * unitPrice;

    const updated = await this.prisma.orderItem.update({
      where: { id: BigInt(id) },
      data: {
        quantity,
        unitPrice,
        totalPrice,
        selectedColor: data.selectedColor !== undefined ? data.selectedColor : item.selectedColor,
      },
      include: { product: true, pack: true },
    });
    return this.toOrderItemDTO(updated);
  }

  async updateQuantity(id: string | number | bigint, quantity: number) {
    const item = await this.getById(id);
    const totalPrice = quantity * item.unitPrice;
    const updated = await this.prisma.orderItem.update({
      where: { id: BigInt(id) },
      data: { quantity, totalPrice },
      include: { product: true, pack: true },
    });
    return this.toOrderItemDTO(updated);
  }

  async updateUnitPrice(id: string | number | bigint, unitPrice: number) {
    const item = await this.getById(id);
    const totalPrice = item.quantity * unitPrice;
    const updated = await this.prisma.orderItem.update({
      where: { id: BigInt(id) },
      data: { unitPrice, totalPrice },
      include: { product: true, pack: true },
    });
    return this.toOrderItemDTO(updated);
  }

  async delete(id: string | number | bigint) {
    await this.getById(id);
    await this.prisma.orderItem.delete({
      where: { id: BigInt(id) },
    });
  }

  async deleteAllFromOrder(orderId: string | number | bigint) {
    await this.prisma.orderItem.deleteMany({
      where: { orderId: BigInt(orderId) },
    });
  }

  async deleteProductFromOrder(orderId: string | number | bigint, productId: string | number | bigint) {
    await this.prisma.orderItem.deleteMany({
      where: { orderId: BigInt(orderId), productId: BigInt(productId) },
    });
  }

  async isProductInOrder(orderId: string | number | bigint, productId: string | number | bigint) {
    const count = await this.prisma.orderItem.count({
      where: { orderId: BigInt(orderId), productId: BigInt(productId) },
    });
    return count > 0;
  }

  async getCountByOrder(orderId: string | number | bigint) {
    return this.prisma.orderItem.count({
      where: { orderId: BigInt(orderId) },
    });
  }

  async getTotalQuantityByProduct(productId: string | number | bigint) {
    const agg = await this.prisma.orderItem.aggregate({
      where: { productId: BigInt(productId) },
      _sum: { quantity: true },
    });
    return agg._sum.quantity || 0;
  }

  async getTotalValueByOrder(orderId: string | number | bigint) {
    const agg = await this.prisma.orderItem.aggregate({
      where: { orderId: BigInt(orderId) },
      _sum: { totalPrice: true },
    });
    return agg._sum.totalPrice ? Number(agg._sum.totalPrice) : 0;
  }

  async getTotalValueByProduct(productId: string | number | bigint) {
    const agg = await this.prisma.orderItem.aggregate({
      where: { productId: BigInt(productId) },
      _sum: { totalPrice: true },
    });
    return agg._sum.totalPrice ? Number(agg._sum.totalPrice) : 0;
  }

  async getTopSellingProducts(limit = 5) {
    const items = await this.prisma.orderItem.groupBy({
      by: ['productId'],
      where: { productId: { not: null } },
      _sum: { quantity: true, totalPrice: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: limit,
    });

    const result = [];
    for (const item of items) {
      if (item.productId) {
        const product = await this.prisma.product.findUnique({
          where: { id: item.productId },
        });
        result.push({
          productId: Number(item.productId),
          productName: product?.name || 'Unknown',
          image: product?.image || null,
          totalQuantity: item._sum.quantity || 0,
          totalRevenue: item._sum.totalPrice ? Number(item._sum.totalPrice) : 0,
        });
      }
    }
    return result;
  }

  async getTopSellingPacks(limit = 5) {
    const items = await this.prisma.orderItem.groupBy({
      by: ['packId'],
      where: { packId: { not: null } },
      _sum: { quantity: true, totalPrice: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: limit,
    });

    const result = [];
    for (const item of items) {
      if (item.packId) {
        const pack = await this.prisma.pack.findUnique({
          where: { id: item.packId },
        });
        result.push({
          packId: Number(item.packId),
          packName: pack?.name || 'Unknown',
          image: pack?.image || null,
          totalQuantity: item._sum.quantity || 0,
          totalRevenue: item._sum.totalPrice ? Number(item._sum.totalPrice) : 0,
        });
      }
    }
    return result;
  }
}
