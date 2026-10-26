import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class DeliveryCompaniesService {
  constructor(private readonly prisma: PrismaService) {}

  async getAll() {
    return this.prisma.deliveryCompany.findMany({
      orderBy: { id: 'asc' },
    });
  }

  async getActive() {
    return this.prisma.deliveryCompany.findMany({
      where: { active: true },
      orderBy: { id: 'asc' },
    });
  }

  async getInactive() {
    return this.prisma.deliveryCompany.findMany({
      where: { active: false },
      orderBy: { id: 'asc' },
    });
  }

  async getById(id: string | number | bigint) {
    const company = await this.prisma.deliveryCompany.findUnique({
      where: { id: BigInt(id) },
    });
    if (!company) throw new NotFoundException(`Delivery company with ID ${id} not found`);
    return company;
  }

  async getByName(name: string) {
    const company = await this.prisma.deliveryCompany.findFirst({
      where: { name: { equals: name, mode: 'insensitive' } },
    });
    if (!company) throw new NotFoundException(`Delivery company ${name} not found`);
    return company;
  }

  async getByCode(code: string) {
    const company = await this.prisma.deliveryCompany.findUnique({
      where: { code },
    });
    if (!company) throw new NotFoundException(`Delivery company with code ${code} not found`);
    return company;
  }

  async search(query: string) {
    return this.prisma.deliveryCompany.findMany({
      where: {
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
          { code: { contains: query, mode: 'insensitive' } },
        ],
      },
      orderBy: { name: 'asc' },
    });
  }

  async searchActive(query: string) {
    return this.prisma.deliveryCompany.findMany({
      where: {
        active: true,
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
          { code: { contains: query, mode: 'insensitive' } },
        ],
      },
      orderBy: { name: 'asc' },
    });
  }

  async getTimeRange(minDays: number, maxDays: number) {
    return this.prisma.deliveryCompany.findMany({
      where: {
        deliveryTimeDays: {
          gte: minDays,
          lte: maxDays,
        },
      },
    });
  }

  async getActiveTimeRange(minDays: number, maxDays: number) {
    return this.prisma.deliveryCompany.findMany({
      where: {
        active: true,
        deliveryTimeDays: {
          gte: minDays,
          lte: maxDays,
        },
      },
    });
  }

  async getFreeDelivery() {
    return this.prisma.deliveryCompany.findMany({
      where: {
        freeDeliveryThreshold: { not: null },
      },
    });
  }

  async getActiveFreeDelivery() {
    return this.prisma.deliveryCompany.findMany({
      where: {
        active: true,
        freeDeliveryThreshold: { not: null },
      },
    });
  }

  async create(data: any) {
    return this.prisma.deliveryCompany.create({
      data: {
        name: data.name,
        description: data.description,
        code: data.code,
        active: data.active !== undefined ? data.active : true,
        deliveryTimeDays: data.deliveryTimeDays,
        deliveryCost: data.deliveryCost,
        freeDeliveryThreshold: data.freeDeliveryThreshold,
        contactPhone: data.contactPhone,
        contactEmail: data.contactEmail,
        website: data.website,
      },
    });
  }

  async update(id: string | number | bigint, data: any) {
    await this.getById(id);
    return this.prisma.deliveryCompany.update({
      where: { id: BigInt(id) },
      data: {
        name: data.name,
        description: data.description,
        code: data.code,
        active: data.active,
        deliveryTimeDays: data.deliveryTimeDays,
        deliveryCost: data.deliveryCost,
        freeDeliveryThreshold: data.freeDeliveryThreshold,
        contactPhone: data.contactPhone,
        contactEmail: data.contactEmail,
        website: data.website,
      },
    });
  }

  async delete(id: string | number | bigint) {
    await this.getById(id);
    await this.prisma.deliveryCompany.delete({
      where: { id: BigInt(id) },
    });
  }

  async toggleStatus(id: string | number | bigint) {
    const comp = await this.getById(id);
    return this.prisma.deliveryCompany.update({
      where: { id: BigInt(id) },
      data: { active: !comp.active },
    });
  }

  async activate(id: string | number | bigint) {
    await this.getById(id);
    return this.prisma.deliveryCompany.update({
      where: { id: BigInt(id) },
      data: { active: true },
    });
  }

  async deactivate(id: string | number | bigint) {
    await this.getById(id);
    return this.prisma.deliveryCompany.update({
      where: { id: BigInt(id) },
      data: { active: false },
    });
  }

  async existsByName(name: string) {
    const count = await this.prisma.deliveryCompany.count({
      where: { name: { equals: name, mode: 'insensitive' } },
    });
    return count > 0;
  }

  async existsByCode(code: string) {
    const count = await this.prisma.deliveryCompany.count({
      where: { code },
    });
    return count > 0;
  }

  async count() {
    return this.prisma.deliveryCompany.count();
  }

  async activeCount() {
    return this.prisma.deliveryCompany.count({ where: { active: true } });
  }

  async inactiveCount() {
    return this.prisma.deliveryCompany.count({ where: { active: false } });
  }
}
