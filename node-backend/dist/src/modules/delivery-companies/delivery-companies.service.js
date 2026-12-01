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
exports.DeliveryCompaniesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let DeliveryCompaniesService = class DeliveryCompaniesService {
    constructor(prisma) {
        this.prisma = prisma;
    }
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
    async getById(id) {
        const company = await this.prisma.deliveryCompany.findUnique({
            where: { id: BigInt(id) },
        });
        if (!company)
            throw new common_1.NotFoundException(`Delivery company with ID ${id} not found`);
        return company;
    }
    async getByName(name) {
        const company = await this.prisma.deliveryCompany.findFirst({
            where: { name: { equals: name, mode: 'insensitive' } },
        });
        if (!company)
            throw new common_1.NotFoundException(`Delivery company ${name} not found`);
        return company;
    }
    async getByCode(code) {
        const company = await this.prisma.deliveryCompany.findUnique({
            where: { code },
        });
        if (!company)
            throw new common_1.NotFoundException(`Delivery company with code ${code} not found`);
        return company;
    }
    async search(query) {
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
    async searchActive(query) {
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
    async getTimeRange(minDays, maxDays) {
        return this.prisma.deliveryCompany.findMany({
            where: {
                deliveryTimeDays: {
                    gte: minDays,
                    lte: maxDays,
                },
            },
        });
    }
    async getActiveTimeRange(minDays, maxDays) {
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
    async create(data) {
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
    async update(id, data) {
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
    async delete(id) {
        await this.getById(id);
        await this.prisma.deliveryCompany.delete({
            where: { id: BigInt(id) },
        });
    }
    async toggleStatus(id) {
        const comp = await this.getById(id);
        return this.prisma.deliveryCompany.update({
            where: { id: BigInt(id) },
            data: { active: !comp.active },
        });
    }
    async activate(id) {
        await this.getById(id);
        return this.prisma.deliveryCompany.update({
            where: { id: BigInt(id) },
            data: { active: true },
        });
    }
    async deactivate(id) {
        await this.getById(id);
        return this.prisma.deliveryCompany.update({
            where: { id: BigInt(id) },
            data: { active: false },
        });
    }
    async existsByName(name) {
        const count = await this.prisma.deliveryCompany.count({
            where: { name: { equals: name, mode: 'insensitive' } },
        });
        return count > 0;
    }
    async existsByCode(code) {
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
};
exports.DeliveryCompaniesService = DeliveryCompaniesService;
exports.DeliveryCompaniesService = DeliveryCompaniesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], DeliveryCompaniesService);
//# sourceMappingURL=delivery-companies.service.js.map