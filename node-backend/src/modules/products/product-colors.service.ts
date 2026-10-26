import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ProductColorsService {
  constructor(private readonly prisma: PrismaService) {}

  async getAll() {
    return this.prisma.productColor.findMany();
  }

  async getById(id: string | number | bigint) {
    const color = await this.prisma.productColor.findUnique({
      where: { id: BigInt(id) },
    });
    if (!color) throw new NotFoundException(`Product color ${id} not found`);
    return color;
  }

  async getByProductId(productId: string | number | bigint) {
    return this.prisma.productColor.findMany({
      where: { productId: BigInt(productId) },
    });
  }

  async create(data: any) {
    return this.prisma.productColor.create({
      data: {
        name: data.name,
        hex: data.hex,
        productId: BigInt(data.productId),
      },
    });
  }

  async update(id: string | number | bigint, data: any) {
    await this.getById(id);
    return this.prisma.productColor.update({
      where: { id: BigInt(id) },
      data: {
        name: data.name,
        hex: data.hex,
      },
    });
  }

  async delete(id: string | number | bigint) {
    await this.getById(id);
    await this.prisma.productColor.delete({
      where: { id: BigInt(id) },
    });
  }

  async deleteByProductId(productId: string | number | bigint) {
    await this.prisma.productColor.deleteMany({
      where: { productId: BigInt(productId) },
    });
  }

  async countByProductId(productId: string | number | bigint) {
    return this.prisma.productColor.count({
      where: { productId: BigInt(productId) },
    });
  }
}
