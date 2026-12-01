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
Object.defineProperty(exports, "__esModule", { value: true });
exports.WilayasService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let WilayasService = class WilayasService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    toWilayaDTO(w) {
        if (!w)
            return null;
        const communes = w.communes ? w.communes.map((c) => c.communeName || c) : [];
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
    async getWilayaById(id) {
        const w = await this.prisma.wilaya.findUnique({
            where: { id: BigInt(id) },
            include: { communes: true },
        });
        if (!w)
            throw new common_1.NotFoundException(`Wilaya with ID ${id} not found`);
        return this.toWilayaDTO(w);
    }
    async getWilayaByCode(code) {
        const w = await this.prisma.wilaya.findUnique({
            where: { code },
            include: { communes: true },
        });
        if (!w)
            throw new common_1.NotFoundException(`Wilaya with code ${code} not found`);
        return this.toWilayaDTO(w);
    }
    async getWilayaByName(name) {
        const w = await this.prisma.wilaya.findFirst({
            where: { name: { equals: name, mode: 'insensitive' } },
            include: { communes: true },
        });
        if (!w)
            throw new common_1.NotFoundException(`Wilaya with name ${name} not found`);
        return this.toWilayaDTO(w);
    }
    async searchWilayasByName(name) {
        const wilayas = await this.prisma.wilaya.findMany({
            where: { name: { contains: name, mode: 'insensitive' } },
            include: { communes: true },
            orderBy: { name: 'asc' },
        });
        return wilayas.map((w) => this.toWilayaDTO(w));
    }
    async getCommunesByWilayaCode(code) {
        const w = await this.prisma.wilaya.findUnique({
            where: { code },
            include: { communes: true },
        });
        if (!w)
            throw new common_1.NotFoundException(`Wilaya with code ${code} not found`);
        return w.communes.map((c) => c.communeName);
    }
    async createWilaya(data) {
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
    async updateWilaya(id, data) {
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
    async deleteWilaya(id) {
        await this.getWilayaById(id);
        await this.prisma.wilaya.delete({
            where: { id: BigInt(id) },
        });
        return true;
    }
    async existsByCode(code) {
        const count = await this.prisma.wilaya.count({
            where: { code },
        });
        return count > 0;
    }
    async existsByName(name) {
        const count = await this.prisma.wilaya.count({
            where: { name: { equals: name, mode: 'insensitive' } },
        });
        return count > 0;
    }
    async getWilayasCount() {
        return this.prisma.wilaya.count();
    }
    async getWilayasByRegion(region) {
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
    async getWilayasCountByRegion(region) {
        return this.prisma.wilaya.count({
            where: { region: { equals: region, mode: 'insensitive' } },
        });
    }
    async getWilayaByCodeAndRegion(code, region) {
        const w = await this.prisma.wilaya.findFirst({
            where: {
                code,
                region: { equals: region, mode: 'insensitive' },
            },
            include: { communes: true },
        });
        if (!w)
            throw new common_1.NotFoundException(`Wilaya with code ${code} and region ${region} not found`);
        return this.toWilayaDTO(w);
    }
    async getWilayaByNameAndRegion(name, region) {
        const w = await this.prisma.wilaya.findFirst({
            where: {
                name: { equals: name, mode: 'insensitive' },
                region: { equals: region, mode: 'insensitive' },
            },
            include: { communes: true },
        });
        if (!w)
            throw new common_1.NotFoundException(`Wilaya with name ${name} and region ${region} not found`);
        return this.toWilayaDTO(w);
    }
};
exports.WilayasService = WilayasService;
exports.WilayasService = WilayasService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], WilayasService);
//# sourceMappingURL=wilayas.service.js.map