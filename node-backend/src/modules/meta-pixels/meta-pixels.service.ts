import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { EncryptionService } from '../../common/encryption/encryption.service';
import { CreateMetaPixelDto } from './dto/create-meta-pixel.dto';
import { UpdateMetaPixelDto } from './dto/update-meta-pixel.dto';

@Injectable()
export class MetaPixelsService {
  private readonly logger = new Logger(MetaPixelsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly encryptionService: EncryptionService,
  ) {}

  /**
   * Format DB record for administrative responses with masked access token
   */
  private toAdminDTO(record: any) {
    if (!record) return null;
    let maskedToken = '****';
    try {
      const decrypted = this.encryptionService.decrypt(record.accessToken);
      maskedToken = this.encryptionService.maskToken(decrypted);
    } catch {
      maskedToken = '****';
    }

    return {
      id: Number(record.id),
      pixelId: record.pixelId,
      label: record.label,
      maskedAccessToken: maskedToken,
      testEventCode: record.testEventCode || null,
      isActive: record.isActive,
      isDefault: Boolean(record.isDefault),
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }

  async findAll() {
    const list = await this.prisma.metaPixel.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return list.map((item) => this.toAdminDTO(item));
  }

  async findOne(id: number) {
    const record = await this.prisma.metaPixel.findUnique({
      where: { id: BigInt(id) },
    });
    if (!record) {
      throw new NotFoundException(`Pixel with ID ${id} not found`);
    }
    return this.toAdminDTO(record);
  }

  /**
   * Internal lookup for the default active pixel.
   */
  async findDefaultActive(): Promise<{
    pixelId: string;
    accessToken: string;
    testEventCode?: string | null;
  } | null> {
    const record = await this.prisma.metaPixel.findFirst({
      where: {
        isDefault: true,
        isActive: true,
      },
    });

    if (!record) {
      return null;
    }

    try {
      const decryptedToken = this.encryptionService.decrypt(record.accessToken);
      return {
        pixelId: record.pixelId,
        accessToken: decryptedToken,
        testEventCode: record.testEventCode,
      };
    } catch (err: any) {
      this.logger.error(`Failed to decrypt token for default pixel ${record.pixelId}: ${err.message}`);
      return null;
    }
  }

  /**
   * Public-safe default pixel lookup for frontend initialization (returns ONLY pixelId)
   */
  async getDefaultPixelId(): Promise<string | null> {
    const record = await this.prisma.metaPixel.findFirst({
      where: {
        isDefault: true,
        isActive: true,
      },
      select: { pixelId: true },
    });
    return record?.pixelId || null;
  }

  /**
   * Internal lookup used exclusively by TrackingService at send time.
   * If pixelId is valid and active, returns it.
   * If not registered or missing, falls back to the default active pixel.
   * If no default is found, returns null.
   * Decrypts token in memory only if the pixel is active.
   */
  async findActiveByPixelId(pixelId?: string | null): Promise<{
    pixelId: string;
    accessToken: string;
    testEventCode?: string | null;
  } | null> {
    const cleanId = pixelId?.trim();
    if (cleanId && /^\d{10,25}$/.test(cleanId)) {
      const record = await this.prisma.metaPixel.findFirst({
        where: {
          pixelId: cleanId,
          isActive: true,
        },
      });

      if (record) {
        try {
          const decryptedToken = this.encryptionService.decrypt(record.accessToken);
          return {
            pixelId: record.pixelId,
            accessToken: decryptedToken,
            testEventCode: record.testEventCode,
          };
        } catch (err: any) {
          this.logger.error(`Failed to decrypt token for pixel ${cleanId}: ${err.message}`);
        }
      }
    }

    // Fallback: If request has no pixelId or it is not registered, use default pixel record
    return this.findDefaultActive();
  }

  async create(dto: CreateMetaPixelDto) {
    const cleanPixelId = dto.pixelId.trim();
    if (!/^\d{10,25}$/.test(cleanPixelId)) {
      throw new BadRequestException('Pixel ID must be a numeric string between 10 and 25 digits');
    }

    const existing = await this.prisma.metaPixel.findUnique({
      where: { pixelId: cleanPixelId },
    });
    if (existing) {
      throw new BadRequestException(`Pixel with ID ${cleanPixelId} already exists`);
    }

    const encryptedToken = this.encryptionService.encrypt(dto.accessToken.trim());

    const isDefault = Boolean(dto.isDefault);
    if (isDefault) {
      await this.prisma.metaPixel.updateMany({
        where: { isDefault: true },
        data: { isDefault: false },
      });
    }

    const created = await this.prisma.metaPixel.create({
      data: {
        pixelId: cleanPixelId,
        accessToken: encryptedToken,
        label: dto.label.trim(),
        testEventCode: dto.testEventCode?.trim() || null,
        isActive: dto.isActive !== undefined ? dto.isActive : true,
        isDefault,
      },
    });

    this.logger.log(`Created Meta Pixel configuration for ID ${cleanPixelId} (${dto.label})`);
    return this.toAdminDTO(created);
  }

  async update(id: number, dto: UpdateMetaPixelDto) {
    const existing = await this.prisma.metaPixel.findUnique({
      where: { id: BigInt(id) },
    });
    if (!existing) {
      throw new NotFoundException(`Pixel with ID ${id} not found`);
    }

    const dataToUpdate: any = {};
    if (dto.label !== undefined) dataToUpdate.label = dto.label.trim();
    if (dto.testEventCode !== undefined) {
      dataToUpdate.testEventCode = dto.testEventCode?.trim() || null;
    }
    if (dto.isActive !== undefined) dataToUpdate.isActive = dto.isActive;
    if (dto.isDefault !== undefined) {
      dataToUpdate.isDefault = dto.isDefault;
      if (dto.isDefault) {
        // Reset all other pixels to not default
        await this.prisma.metaPixel.updateMany({
          where: {
            id: { not: BigInt(id) },
            isDefault: true,
          },
          data: { isDefault: false },
        });
      }
    }
    if (dto.accessToken && dto.accessToken.trim()) {
      dataToUpdate.accessToken = this.encryptionService.encrypt(dto.accessToken.trim());
    }

    const updated = await this.prisma.metaPixel.update({
      where: { id: BigInt(id) },
      data: dataToUpdate,
    });

    this.logger.log(`Updated Meta Pixel ID ${updated.pixelId}`);
    return this.toAdminDTO(updated);
  }

  async toggleActive(id: number) {
    const existing = await this.prisma.metaPixel.findUnique({
      where: { id: BigInt(id) },
    });
    if (!existing) {
      throw new NotFoundException(`Pixel with ID ${id} not found`);
    }

    const updated = await this.prisma.metaPixel.update({
      where: { id: BigInt(id) },
      data: { isActive: !existing.isActive },
    });

    return this.toAdminDTO(updated);
  }

  async toggleDefault(id: number) {
    const existing = await this.prisma.metaPixel.findUnique({
      where: { id: BigInt(id) },
    });
    if (!existing) {
      throw new NotFoundException(`Pixel with ID ${id} not found`);
    }

    const nextState = !existing.isDefault;
    if (nextState) {
      await this.prisma.metaPixel.updateMany({
        where: { id: { not: BigInt(id) }, isDefault: true },
        data: { isDefault: false },
      });
    }

    const updated = await this.prisma.metaPixel.update({
      where: { id: BigInt(id) },
      data: { isDefault: nextState },
    });

    return this.toAdminDTO(updated);
  }

  async delete(id: number) {
    const existing = await this.prisma.metaPixel.findUnique({
      where: { id: BigInt(id) },
    });
    if (!existing) {
      throw new NotFoundException(`Pixel with ID ${id} not found`);
    }

    await this.prisma.metaPixel.delete({
      where: { id: BigInt(id) },
    });

    this.logger.log(`Deleted Meta Pixel configuration ID ${existing.pixelId}`);
    return { success: true, message: `Pixel ${existing.pixelId} removed successfully` };
  }
}
