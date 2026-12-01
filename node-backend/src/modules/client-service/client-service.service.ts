import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UploadService } from '../upload/upload.service';

@Injectable()
export class ClientServiceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly uploadService: UploadService,
  ) {}

  toClientServiceDTO(cs: any) {
    if (!cs) return null;
    return {
      id: Number(cs.id),
      companyName: cs.companyName,
      companyNameAr: cs.companyNameAr || '',
      subtitle: cs.subtitle || 'Élégance et Confort',
      subtitleAr: cs.subtitleAr || '',
      showAddToCart: cs.showAddToCart !== undefined && cs.showAddToCart !== null ? Boolean(cs.showAddToCart) : true,
      address: cs.address,
      phone: cs.phone,
      email: cs.email,
      workingDays: cs.workingDays,
      workingHours: cs.workingHours,
      logoUrl: cs.logoUrl,
      logoAltText: cs.logoAltText,
      experienceYears: cs.experienceYears,
      experienceDescription: cs.experienceDescription,
      experienceDescriptionAr: cs.experienceDescriptionAr || '',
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
      // Compatibility aliases for settings / frontends
      companyEmail: cs.email,
      companyPhone: cs.phone,
      companyAddress: cs.address,
      companyDescription: cs.experienceDescription,
      companyDescriptionAr: cs.experienceDescriptionAr || '',
      supportHours: cs.workingHours,
      isActive: cs.active,
      facebookPixelId: process.env.FACEBOOK_PIXEL_ID || process.env.NEXT_PUBLIC_FACEBOOK_PIXEL_ID || '',
      tiktokPixelId: process.env.TIKTOK_PIXEL_ID || process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID || '',
    };
  }

  getDefaultSettings() {
    return {
      id: 1,
      companyName: process.env.COMPANY_NAME || 'Amrane Meuble',
      companyNameAr: process.env.COMPANY_NAME_AR || 'أمران للأثاث',
      subtitle: 'Élégance et Confort',
      subtitleAr: 'الأناقة والراحة',
      showAddToCart: true,
      address: 'Alger, Algérie',
      phone: '0550000000',
      email: 'contact@amranemeuble.com',
      workingDays: 'Samedi - Jeudi',
      workingHours: '8h00 - 18h00',
      logoUrl: '',
      logoAltText: 'Amrane Meuble Logo',
      experienceYears: 10,
      experienceDescription: 'Meubles et Décoration de haute qualité',
      experienceDescriptionAr: 'أثاث وديكور عالي الجودة',
      facebookUrl: '',
      instagramUrl: '',
      twitterUrl: '',
      linkedinUrl: '',
      youtubeUrl: '',
      tiktokUrl: '',
      websiteUrl: '',
      active: true,
      // Compatibility aliases for settings / frontends
      companyEmail: 'contact@amranemeuble.com',
      companyPhone: '0550000000',
      companyAddress: 'Alger, Algérie',
      companyDescription: 'Meubles et Décoration de haute qualité',
      companyDescriptionAr: 'أثاث وديكور عالي الجودة',
      supportHours: '8h00 - 18h00',
      isActive: true,
      facebookPixelId: process.env.FACEBOOK_PIXEL_ID || process.env.NEXT_PUBLIC_FACEBOOK_PIXEL_ID || '',
      tiktokPixelId: process.env.TIKTOK_PIXEL_ID || process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID || '',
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
    const count = await this.prisma.clientService.count();
    if (count >= 1) {
      throw new BadRequestException('Une seule entreprise est autorisée. Veuillez modifier l\'entreprise existante.');
    }

    const cs = await this.prisma.clientService.create({
      data: {
        companyName: data.companyName || 'Amrane Meuble',
        companyNameAr: data.companyNameAr || '',
        subtitle: data.subtitle || 'Élégance et Confort',
        subtitleAr: data.subtitleAr || '',
        showAddToCart: data.showAddToCart !== undefined ? Boolean(data.showAddToCart) : true,
        address: data.address || data.companyAddress || '',
        phone: data.phone || data.companyPhone || '',
        email: data.email || data.companyEmail || '',
        workingDays: data.workingDays || 'Samedi - Jeudi',
        workingHours: data.workingHours || data.supportHours || '',
        logoUrl: data.logoUrl || '',
        logoAltText: data.logoAltText || '',
        experienceYears: data.experienceYears !== undefined ? data.experienceYears : 0,
        experienceDescription: data.experienceDescription || data.companyDescription || '',
        experienceDescriptionAr: data.experienceDescriptionAr || data.companyDescriptionAr || '',
        facebookUrl: data.facebookUrl || '',
        instagramUrl: data.instagramUrl || '',
        twitterUrl: data.twitterUrl || '',
        linkedinUrl: data.linkedinUrl || '',
        youtubeUrl: data.youtubeUrl || '',
        tiktokUrl: data.tiktokUrl || '',
        websiteUrl: data.websiteUrl || '',
        active: data.active !== undefined ? data.active : (data.isActive !== undefined ? data.isActive : true),
      },
    });
    return this.toClientServiceDTO(cs);
  }

  async update(id: string | number | bigint, data: any) {
    const existing = await this.prisma.clientService.findUnique({
      where: { id: BigInt(id) },
    });
    if (!existing) throw new NotFoundException(`ClientService with ID ${id} not found`);

    const updateData: any = {};
    if (data.companyName !== undefined) updateData.companyName = data.companyName;
    if (data.companyNameAr !== undefined) updateData.companyNameAr = data.companyNameAr;
    if (data.subtitle !== undefined) updateData.subtitle = data.subtitle;
    if (data.subtitleAr !== undefined) updateData.subtitleAr = data.subtitleAr;
    if (data.showAddToCart !== undefined) updateData.showAddToCart = Boolean(data.showAddToCart);
    if (data.address !== undefined || data.companyAddress !== undefined) updateData.address = data.address || data.companyAddress;
    if (data.phone !== undefined || data.companyPhone !== undefined) updateData.phone = data.phone || data.companyPhone;
    if (data.email !== undefined || data.companyEmail !== undefined) updateData.email = data.email || data.companyEmail;
    if (data.workingDays !== undefined) updateData.workingDays = data.workingDays;
    if (data.workingHours !== undefined || data.supportHours !== undefined) updateData.workingHours = data.workingHours || data.supportHours;
    if (data.logoUrl !== undefined) {
      updateData.logoUrl = data.logoUrl;
      // Delete old logo file if it changed
      if (existing.logoUrl && existing.logoUrl !== data.logoUrl) {
        this.uploadService.deleteFile(existing.logoUrl);
      }
    }
    if (data.logoAltText !== undefined) updateData.logoAltText = data.logoAltText;
    if (data.experienceYears !== undefined) updateData.experienceYears = data.experienceYears;
    if (data.experienceDescription !== undefined || data.companyDescription !== undefined) updateData.experienceDescription = data.experienceDescription || data.companyDescription;
    if (data.experienceDescriptionAr !== undefined || data.companyDescriptionAr !== undefined) updateData.experienceDescriptionAr = data.experienceDescriptionAr || data.companyDescriptionAr;
    if (data.facebookUrl !== undefined) updateData.facebookUrl = data.facebookUrl;
    if (data.instagramUrl !== undefined) updateData.instagramUrl = data.instagramUrl;
    if (data.twitterUrl !== undefined) updateData.twitterUrl = data.twitterUrl;
    if (data.linkedinUrl !== undefined) updateData.linkedinUrl = data.linkedinUrl;
    if (data.youtubeUrl !== undefined) updateData.youtubeUrl = data.youtubeUrl;
    if (data.tiktokUrl !== undefined) updateData.tiktokUrl = data.tiktokUrl;
    if (data.websiteUrl !== undefined) updateData.websiteUrl = data.websiteUrl;
    if (data.active !== undefined || data.isActive !== undefined) {
      updateData.active = data.active !== undefined ? data.active : data.isActive;
    }

    const updated = await this.prisma.clientService.update({
      where: { id: BigInt(id) },
      data: updateData,
    });
    return this.toClientServiceDTO(updated);
  }

  async delete(id: string | number | bigint) {
    const cs = await this.prisma.clientService.findUnique({
      where: { id: BigInt(id) },
    });
    if (!cs) throw new NotFoundException(`ClientService with ID ${id} not found`);

    if (cs.logoUrl) {
      this.uploadService.deleteFile(cs.logoUrl);
    }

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
