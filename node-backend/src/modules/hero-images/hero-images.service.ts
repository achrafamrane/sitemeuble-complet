import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { existsSync, unlinkSync } from 'fs';
import { resolve } from 'path';

@Injectable()
export class HeroImagesService {
  constructor(private readonly prisma: PrismaService) {}

  toHeroImageDTO(img: any) {
    if (!img) return null;
    let url = img.imageUrl;
    if (url && !url.startsWith('http://') && !url.startsWith('https://')) {
      const baseUrl = (process.env.APP_URL || process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 8089}`).replace(/\/+$/, '');
      const clean = url.startsWith('/') ? url : `/${url}`;
      url = `${baseUrl}${clean}`;
    }
    return {
      id: Number(img.id),
      imageUrl: url,
      isPrimary: Boolean(img.isPrimary),
      sortOrder: img.sortOrder ?? 0,
      createdAt: img.createdAt,
      updatedAt: img.updatedAt,
    };
  }

  async getAll() {
    const list = await this.prisma.heroImage.findMany({
      orderBy: { sortOrder: 'asc' },
    });
    return list.map((i) => this.toHeroImageDTO(i));
  }

  async getPrimary() {
    const img = await this.prisma.heroImage.findFirst({
      where: { isPrimary: true },
      orderBy: { sortOrder: 'asc' },
    });
    if (!img) {
      const first = await this.prisma.heroImage.findFirst({
        orderBy: { sortOrder: 'asc' },
      });
      return this.toHeroImageDTO(first);
    }
    return this.toHeroImageDTO(img);
  }

  async getById(id: string | number | bigint) {
    const img = await this.prisma.heroImage.findUnique({
      where: { id: BigInt(id) },
    });
    if (!img) throw new NotFoundException(`Hero image with ID ${id} not found`);
    return this.toHeroImageDTO(img);
  }

  async create(imageUrl: string, isPrimary = false, sortOrder?: number) {
    const count = await this.prisma.heroImage.count();
    const shouldBePrimary = isPrimary || count === 0;

    if (shouldBePrimary) {
      await this.prisma.heroImage.updateMany({
        data: { isPrimary: false },
      });
    }

    let finalSortOrder = sortOrder;
    if (finalSortOrder === undefined || finalSortOrder === null) {
      const maxImg = await this.prisma.heroImage.findFirst({
        orderBy: { sortOrder: 'desc' },
      });
      finalSortOrder = (maxImg?.sortOrder ?? 0) + 1;
    }

    const img = await this.prisma.heroImage.create({
      data: {
        imageUrl,
        isPrimary: shouldBePrimary,
        sortOrder: finalSortOrder,
      },
    });

    return this.toHeroImageDTO(img);
  }

  async setPrimary(id: string | number | bigint) {
    await this.getById(id);
    await this.prisma.heroImage.updateMany({
      data: { isPrimary: false },
    });
    const updated = await this.prisma.heroImage.update({
      where: { id: BigInt(id) },
      data: { isPrimary: true },
    });
    return this.toHeroImageDTO(updated);
  }

  async update(id: string | number | bigint, data: any) {
    await this.getById(id);

    const updateData: any = {};
    if (data.imageUrl !== undefined) updateData.imageUrl = data.imageUrl;
    if (data.sortOrder !== undefined) updateData.sortOrder = Number(data.sortOrder);
    if (data.isPrimary !== undefined) {
      const isPrimary = Boolean(data.isPrimary);
      updateData.isPrimary = isPrimary;
      if (isPrimary) {
        await this.prisma.heroImage.updateMany({
          data: { isPrimary: false },
        });
      }
    }

    const updated = await this.prisma.heroImage.update({
      where: { id: BigInt(id) },
      data: updateData,
    });
    return this.toHeroImageDTO(updated);
  }

  private deletePhysicalFile(imageUrl: string) {
    if (!imageUrl) return;
    try {
      const baseDir = process.env.UPLOAD_DIR || '';
      const match = imageUrl.match(/\/uploads\/(.+)$/);
      if (match && match[1]) {
        const filePath = resolve(baseDir, match[1]);
        if (existsSync(filePath)) {
          unlinkSync(filePath);
        }
      }
    } catch (e) {
      console.error('Failed to delete physical hero image file:', e);
    }
  }

  async delete(id: string | number | bigint) {
    let bigId: bigint;
    try {
      bigId = BigInt(id);
    } catch {
      throw new NotFoundException(`Hero image with ID ${id} not found`);
    }

    const img = await this.prisma.heroImage.findUnique({
      where: { id: bigId },
    });
    if (!img) {
      throw new NotFoundException(`Hero image with ID ${id} not found`);
    }

    this.deletePhysicalFile(img.imageUrl);

    await this.prisma.heroImage.delete({
      where: { id: bigId },
    });

    return {
      success: true,
      message: 'Hero image successfully deleted',
      id: Number(bigId),
    };
  }

  async deleteAll() {
    const all = await this.prisma.heroImage.findMany();
    for (const img of all) {
      this.deletePhysicalFile(img.imageUrl);
    }
    await this.prisma.heroImage.deleteMany();
    return {
      success: true,
      message: 'All hero images successfully deleted',
      count: all.length,
    };
  }

  async reorder(items: Array<{ id: string | number; sortOrder: number }>) {
    const results = [];
    for (const item of items) {
      const updated = await this.prisma.heroImage.update({
        where: { id: BigInt(item.id) },
        data: { sortOrder: Number(item.sortOrder) },
      });
      results.push(this.toHeroImageDTO(updated));
    }
    return results;
  }
}
