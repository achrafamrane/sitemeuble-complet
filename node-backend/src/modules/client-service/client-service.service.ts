import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ClientServiceService {
  constructor(private readonly prisma: PrismaService) {}

  toClientServiceDTO(cs: any) {
    if (!cs) return null;
    return {
      id: Number(cs.id),
      companyName: cs.companyName,
      address: cs.address,
      phone: cs.phone,
      email: cs.email,
      workingDays: cs.workingDays,
      workingHours: cs.workingHours,
      logoUrl: cs.logoUrl,
      logoAltText: cs.logoAltText,
      experienceYears: cs.experienceYears,
      experienceDescription: cs.experienceDescription,
      facebookUrl: cs.facebookUrl,
      instagramUrl: cs.instagramUrl,
      twitterUrl: cs.twitterUrl,
      linkedinUrl: cs.linkedinUrl,
      youtubeUrl: cs.youtubeUrl,
      tiktokUrl: cs.tiktokUrl,
      websiteUrl: cs.websiteUrl,
      active: cs.active,
      createdAt: cs.createdAt,
      updatedAt: cs.updatedAt,
    };
  }

  async getAll() {
    const list = await this.prisma.clientService.findMany({
      orderBy: { id: 'asc' },
    });
    return list.map((cs) => this.toClientServiceDTO(cs));
  }

  async getActive() {
    const cs = await this.prisma.clientService.findFirst({
      where: { active: true },
      orderBy: { id: 'desc' },
    });
    return this.toClientServiceDTO(cs);
  }

  async getById(id: string | number | bigint) {
    const cs = await this.prisma.clientService.findUnique({
      where: { id: BigInt(id) },
    });
    if (!cs) throw new NotFoundException(`ClientService ${id} not found`);
    return this.toClientServiceDTO(cs);
  }

  async getByCompany(companyName: string) {
    const cs = await this.prisma.clientService.findFirst({
      where: { companyName: { contains: companyName, mode: 'insensitive' } },
    });
    if (!cs) throw new NotFoundException(`ClientService for ${companyName} not found`);
    return this.toClientServiceDTO(cs);
  }

  async search(query: string) {
    const list = await this.prisma.clientService.findMany({
      where: {
        OR: [
          { companyName: { contains: query, mode: 'insensitive' } },
          { address: { contains: query, mode: 'insensitive' } },
          { email: { contains: query, mode: 'insensitive' } },
        ],
      },
    });
    return list.map((cs) => this.toClientServiceDTO(cs));
  }

  async getByExperience(years: number) {
    const list = await this.prisma.clientService.findMany({
      where: { experienceYears: { gte: years } },
    });
    return list.map((cs) => this.toClientServiceDTO(cs));
  }

  async create(data: any) {
    const cs = await this.prisma.clientService.create({
      data: {
        companyName: data.companyName,
        address: data.address,
        phone: data.phone,
        email: data.email,
        workingDays: data.workingDays,
        workingHours: data.workingHours,
        logoUrl: data.logoUrl,
        logoAltText: data.logoAltText,
        experienceYears: data.experienceYears,
        experienceDescription: data.experienceDescription,
        facebookUrl: data.facebookUrl,
        instagramUrl: data.instagramUrl,
        twitterUrl: data.twitterUrl,
        linkedinUrl: data.linkedinUrl,
        youtubeUrl: data.youtubeUrl,
        tiktokUrl: data.tiktokUrl,
        websiteUrl: data.websiteUrl,
        active: data.active !== undefined ? data.active : true,
      },
    });
    return this.toClientServiceDTO(cs);
  }

  async update(id: string | number | bigint, data: any) {
    await this.getById(id);
    const updated = await this.prisma.clientService.update({
      where: { id: BigInt(id) },
      data: {
        companyName: data.companyName,
        address: data.address,
        phone: data.phone,
        email: data.email,
        workingDays: data.workingDays,
        workingHours: data.workingHours,
        logoUrl: data.logoUrl,
        logoAltText: data.logoAltText,
        experienceYears: data.experienceYears,
        experienceDescription: data.experienceDescription,
        facebookUrl: data.facebookUrl,
        instagramUrl: data.instagramUrl,
        twitterUrl: data.twitterUrl,
        linkedinUrl: data.linkedinUrl,
        youtubeUrl: data.youtubeUrl,
        tiktokUrl: data.tiktokUrl,
        websiteUrl: data.websiteUrl,
        active: data.active,
      },
    });
    return this.toClientServiceDTO(updated);
  }

  async delete(id: string | number | bigint) {
    await this.getById(id);
    await this.prisma.clientService.delete({
      where: { id: BigInt(id) },
    });
  }

  async deactivate(id: string | number | bigint) {
    await this.getById(id);
    const updated = await this.prisma.clientService.update({
      where: { id: BigInt(id) },
      data: { active: false },
    });
    return this.toClientServiceDTO(updated);
  }

  async activate(id: string | number | bigint) {
    await this.getById(id);
    const updated = await this.prisma.clientService.update({
      where: { id: BigInt(id) },
      data: { active: true },
    });
    return this.toClientServiceDTO(updated);
  }
}
