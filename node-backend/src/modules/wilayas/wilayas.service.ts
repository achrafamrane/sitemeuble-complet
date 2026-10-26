import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class WilayasService {
  constructor(private readonly prisma: PrismaService) {}

  toWilayaDTO(w: any) {
    if (!w) return null;
    const communes = w.communes ? w.communes.map((c: any) => c.communeName || c) : [];
    return {
      id: Number(w.id),
      code: w.code,
      name: w.name,
      region: w.region,
      communes,
    };
  }

  async getAllWilayas() {
    const wilayas = await this.prisma.wilaya.findMany({
      include: { communes: true },
      orderBy: { code: 'asc' },
    });
    return wilayas.map((w) => this.toWilayaDTO(w));
  }

  async getAllWilayasOrderedByName() {
    const wilayas = await this.prisma.wilaya.findMany({
      include: { communes: true },
      orderBy: { name: 'asc' },
    });
    return wilayas.map((w) => this.toWilayaDTO(w));
  }

  async getWilayaById(id: string | number | bigint) {
    const w = await this.prisma.wilaya.findUnique({
      where: { id: BigInt(id) },
      include: { communes: true },
    });
    if (!w) throw new NotFoundException(`Wilaya with ID ${id} not found`);
    return this.toWilayaDTO(w);
  }

  async getWilayaByCode(code: string) {
    const w = await this.prisma.wilaya.findUnique({
      where: { code },
      include: { communes: true },
    });
    if (!w) throw new NotFoundException(`Wilaya with code ${code} not found`);
    return this.toWilayaDTO(w);
  }

  async getWilayaByName(name: string) {
    const w = await this.prisma.wilaya.findFirst({
      where: { name: { equals: name, mode: 'insensitive' } },
      include: { communes: true },
    });
    if (!w) throw new NotFoundException(`Wilaya with name ${name} not found`);
    return this.toWilayaDTO(w);
  }

  async searchWilayasByName(name: string) {
    const wilayas = await this.prisma.wilaya.findMany({
      where: { name: { contains: name, mode: 'insensitive' } },
      include: { communes: true },
      orderBy: { name: 'asc' },
    });
    return wilayas.map((w) => this.toWilayaDTO(w));
  }

  async getCommunesByWilayaCode(code: string) {
    const w = await this.prisma.wilaya.findUnique({
      where: { code },
      include: { communes: true },
    });
    if (!w) throw new NotFoundException(`Wilaya with code ${code} not found`);
    return w.communes.map((c) => c.communeName);
  }

  async createWilaya(data: any) {
    const wilaya = await this.prisma.wilaya.create({
      data: {
        code: data.code,
        name: data.name,
        region: data.region || 'Nord',
      },
    });

    if (data.communes && Array.isArray(data.communes)) {
      for (const communeName of data.communes) {
        await this.prisma.wilayaCommune.create({
          data: {
            wilayaId: wilaya.id,
            communeName,
          },
        });
      }
    }

    return this.getWilayaById(wilaya.id);
  }

  async updateWilaya(id: string | number | bigint, data: any) {
    await this.getWilayaById(id);

    await this.prisma.wilaya.update({
      where: { id: BigInt(id) },
      data: {
        code: data.code,
        name: data.name,
        region: data.region,
      },
    });

    if (data.communes && Array.isArray(data.communes)) {
      await this.prisma.wilayaCommune.deleteMany({
        where: { wilayaId: BigInt(id) },
      });
      for (const communeName of data.communes) {
        await this.prisma.wilayaCommune.create({
          data: {
            wilayaId: BigInt(id),
            communeName,
          },
        });
      }
    }

    return this.getWilayaById(id);
  }

  async deleteWilaya(id: string | number | bigint) {
    await this.getWilayaById(id);
    await this.prisma.wilaya.delete({
      where: { id: BigInt(id) },
    });
    return true;
  }

  async existsByCode(code: string) {
    const count = await this.prisma.wilaya.count({
      where: { code },
    });
    return count > 0;
  }

  async existsByName(name: string) {
    const count = await this.prisma.wilaya.count({
      where: { name: { equals: name, mode: 'insensitive' } },
    });
    return count > 0;
  }

  async getWilayasCount() {
    return this.prisma.wilaya.count();
  }

  async getWilayasByRegion(region: string) {
    const wilayas = await this.prisma.wilaya.findMany({
      where: { region: { equals: region, mode: 'insensitive' } },
      include: { communes: true },
      orderBy: { name: 'asc' },
    });
    return wilayas.map((w) => this.toWilayaDTO(w));
  }

  async getAllRegions() {
    const wilayas = await this.prisma.wilaya.findMany({
      select: { region: true },
      distinct: ['region'],
    });
    return wilayas.map((w) => w.region);
  }

  async getWilayasCountByRegion(region: string) {
    return this.prisma.wilaya.count({
      where: { region: { equals: region, mode: 'insensitive' } },
    });
  }

  async getWilayaByCodeAndRegion(code: string, region: string) {
    const w = await this.prisma.wilaya.findFirst({
      where: {
        code,
        region: { equals: region, mode: 'insensitive' },
      },
      include: { communes: true },
    });
    if (!w) throw new NotFoundException(`Wilaya with code ${code} and region ${region} not found`);
    return this.toWilayaDTO(w);
  }

  async getWilayaByNameAndRegion(name: string, region: string) {
    const w = await this.prisma.wilaya.findFirst({
      where: {
        name: { equals: name, mode: 'insensitive' },
        region: { equals: region, mode: 'insensitive' },
      },
      include: { communes: true },
    });
    if (!w) throw new NotFoundException(`Wilaya with name ${name} and region ${region} not found`);
    return this.toWilayaDTO(w);
  }
}
