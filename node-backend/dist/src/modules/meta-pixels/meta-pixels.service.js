"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var MetaPixelsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MetaPixelsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const encryption_service_1 = require("../../common/encryption/encryption.service");
let MetaPixelsService = MetaPixelsService_1 = class MetaPixelsService {
    constructor(prisma, encryptionService) {
        this.prisma = prisma;
        this.encryptionService = encryptionService;
        this.logger = new common_1.Logger(MetaPixelsService_1.name);
    }
    toAdminDTO(record) {
        if (!record)
            return null;
        let maskedToken = '****';
        try {
            const decrypted = this.encryptionService.decrypt(record.accessToken);
            maskedToken = this.encryptionService.maskToken(decrypted);
        }
        catch {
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
    async findOne(id) {
        const record = await this.prisma.metaPixel.findUnique({
            where: { id: BigInt(id) },
        });
        if (!record) {
            throw new common_1.NotFoundException(`Pixel with ID ${id} not found`);
        }
        return this.toAdminDTO(record);
    }
    async findDefaultActive() {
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
        }
        catch (err) {
            this.logger.error(`Failed to decrypt token for default pixel ${record.pixelId}: ${err.message}`);
            return null;
        }
    }
    async getDefaultPixelId() {
        const record = await this.prisma.metaPixel.findFirst({
            where: {
                isDefault: true,
                isActive: true,
            },
            select: { pixelId: true },
        });
        return record?.pixelId || null;
    }
    async findActiveByPixelId(pixelId) {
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
                }
                catch (err) {
                    this.logger.error(`Failed to decrypt token for pixel ${cleanId}: ${err.message}`);
                }
            }
        }
        return this.findDefaultActive();
    }
    async create(dto) {
        const cleanPixelId = dto.pixelId.trim();
        if (!/^\d{10,25}$/.test(cleanPixelId)) {
            throw new common_1.BadRequestException('Pixel ID must be a numeric string between 10 and 25 digits');
        }
        const existing = await this.prisma.metaPixel.findUnique({
            where: { pixelId: cleanPixelId },
        });
        if (existing) {
            throw new common_1.BadRequestException(`Pixel with ID ${cleanPixelId} already exists`);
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
    async update(id, dto) {
        const existing = await this.prisma.metaPixel.findUnique({
            where: { id: BigInt(id) },
        });
        if (!existing) {
            throw new common_1.NotFoundException(`Pixel with ID ${id} not found`);
        }
        const dataToUpdate = {};
        if (dto.label !== undefined)
            dataToUpdate.label = dto.label.trim();
        if (dto.testEventCode !== undefined) {
            dataToUpdate.testEventCode = dto.testEventCode?.trim() || null;
        }
        if (dto.isActive !== undefined)
            dataToUpdate.isActive = dto.isActive;
        if (dto.isDefault !== undefined) {
            dataToUpdate.isDefault = dto.isDefault;
            if (dto.isDefault) {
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
    async toggleActive(id) {
        const existing = await this.prisma.metaPixel.findUnique({
            where: { id: BigInt(id) },
        });
        if (!existing) {
            throw new common_1.NotFoundException(`Pixel with ID ${id} not found`);
        }
        const updated = await this.prisma.metaPixel.update({
            where: { id: BigInt(id) },
            data: { isActive: !existing.isActive },
        });
        return this.toAdminDTO(updated);
    }
    async toggleDefault(id) {
        const existing = await this.prisma.metaPixel.findUnique({
            where: { id: BigInt(id) },
        });
        if (!existing) {
            throw new common_1.NotFoundException(`Pixel with ID ${id} not found`);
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
    async delete(id) {
        const existing = await this.prisma.metaPixel.findUnique({
            where: { id: BigInt(id) },
        });
        if (!existing) {
            throw new common_1.NotFoundException(`Pixel with ID ${id} not found`);
        }
        await this.prisma.metaPixel.delete({
            where: { id: BigInt(id) },
        });
        this.logger.log(`Deleted Meta Pixel configuration ID ${existing.pixelId}`);
        return { success: true, message: `Pixel ${existing.pixelId} removed successfully` };
    }
};
exports.MetaPixelsService = MetaPixelsService;
exports.MetaPixelsService = MetaPixelsService = MetaPixelsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        encryption_service_1.EncryptionService])
], MetaPixelsService);
//# sourceMappingURL=meta-pixels.service.js.map