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
exports.ClientServiceService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let ClientServiceService = class ClientServiceService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    toClientServiceDTO(cs) {
        if (!cs)
            return null;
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
    async getById(id) {
        const cs = await this.prisma.clientService.findUnique({
            where: { id: BigInt(id) },
        });
        if (!cs)
            throw new common_1.NotFoundException(`ClientService ${id} not found`);
        return this.toClientServiceDTO(cs);
    }
    async getByCompany(companyName) {
        const cs = await this.prisma.clientService.findFirst({
            where: { companyName: { contains: companyName, mode: 'insensitive' } },
        });
        if (!cs)
            throw new common_1.NotFoundException(`ClientService for ${companyName} not found`);
        return this.toClientServiceDTO(cs);
    }
    async search(query) {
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
    async getByExperience(years) {
        const list = await this.prisma.clientService.findMany({
            where: { experienceYears: { gte: years } },
        });
        return list.map((cs) => this.toClientServiceDTO(cs));
    }
    async create(data) {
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
    async update(id, data) {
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
    async delete(id) {
        await this.getById(id);
        await this.prisma.clientService.delete({
            where: { id: BigInt(id) },
        });
    }
    async deactivate(id) {
        await this.getById(id);
        const updated = await this.prisma.clientService.update({
            where: { id: BigInt(id) },
            data: { active: false },
        });
        return this.toClientServiceDTO(updated);
    }
    async activate(id) {
        await this.getById(id);
        const updated = await this.prisma.clientService.update({
            where: { id: BigInt(id) },
            data: { active: true },
        });
        return this.toClientServiceDTO(updated);
    }
};
exports.ClientServiceService = ClientServiceService;
exports.ClientServiceService = ClientServiceService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ClientServiceService);
//# sourceMappingURL=client-service.service.js.map