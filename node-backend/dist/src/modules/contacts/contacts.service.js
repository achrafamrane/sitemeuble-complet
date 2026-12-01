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
exports.ContactsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let ContactsService = class ContactsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    toContactDTO(c) {
        if (!c)
            return null;
        return {
            id: Number(c.id),
            name: c.name,
            email: c.email,
            phone: c.phone,
            subject: c.subject,
            message: c.message,
            status: c.status,
            createdAt: c.createdAt,
            updatedAt: c.updatedAt,
        };
    }
    async getAllContacts(page = 0, size = 10, search, status) {
        const where = {};
        if (status) {
            where.status = status;
        }
        if (search && search.trim()) {
            const term = search.trim();
            where.OR = [
                { name: { contains: term, mode: 'insensitive' } },
                { email: { contains: term, mode: 'insensitive' } },
                { subject: { contains: term, mode: 'insensitive' } },
                { message: { contains: term, mode: 'insensitive' } },
            ];
        }
        const skip = page * size;
        const [content, totalElements] = await Promise.all([
            this.prisma.contact.findMany({
                where,
                skip,
                take: size,
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.contact.count({ where }),
        ]);
        const totalPages = Math.ceil(totalElements / size);
        return {
            content: content.map((c) => this.toContactDTO(c)),
            totalElements,
            totalPages,
            size,
            number: page,
            numberOfElements: content.length,
            first: page === 0,
            last: page >= totalPages - 1,
            empty: content.length === 0,
            pageable: {
                pageNumber: page,
                pageSize: size,
            },
        };
    }
    async getAll() {
        const list = await this.prisma.contact.findMany({
            orderBy: { createdAt: 'desc' },
        });
        return list.map((c) => this.toContactDTO(c));
    }
    async getById(id) {
        const c = await this.prisma.contact.findUnique({
            where: { id: BigInt(id) },
        });
        if (!c)
            throw new common_1.NotFoundException(`Contact ${id} not found`);
        return this.toContactDTO(c);
    }
    async getByStatus(status) {
        const list = await this.prisma.contact.findMany({
            where: { status },
            orderBy: { createdAt: 'desc' },
        });
        return list.map((c) => this.toContactDTO(c));
    }
    async getByEmail(email) {
        const list = await this.prisma.contact.findMany({
            where: { email: { equals: email, mode: 'insensitive' } },
            orderBy: { createdAt: 'desc' },
        });
        return list.map((c) => this.toContactDTO(c));
    }
    async getStatistics() {
        const [total, unread, read, replied, archived] = await Promise.all([
            this.prisma.contact.count(),
            this.prisma.contact.count({ where: { status: { in: ['UNREAD', 'NEW'] } } }),
            this.prisma.contact.count({ where: { status: 'READ' } }),
            this.prisma.contact.count({ where: { status: 'REPLIED' } }),
            this.prisma.contact.count({ where: { status: 'ARCHIVED' } }),
        ]);
        return {
            total,
            unread,
            read,
            replied,
            archived,
        };
    }
    async create(data) {
        const c = await this.prisma.contact.create({
            data: {
                name: data.name,
                email: data.email,
                phone: data.phone,
                subject: data.subject,
                message: data.message,
                status: data.status || 'UNREAD',
            },
        });
        return this.toContactDTO(c);
    }
    async updateStatus(id, status) {
        await this.getById(id);
        const updated = await this.prisma.contact.update({
            where: { id: BigInt(id) },
            data: { status },
        });
        return this.toContactDTO(updated);
    }
    async markAsRead(id) {
        return this.updateStatus(id, 'READ');
    }
    async markAsReplied(id) {
        return this.updateStatus(id, 'REPLIED');
    }
    async archive(id) {
        return this.updateStatus(id, 'ARCHIVED');
    }
    async update(id, data) {
        await this.getById(id);
        const updated = await this.prisma.contact.update({
            where: { id: BigInt(id) },
            data: {
                name: data.name,
                email: data.email,
                phone: data.phone,
                subject: data.subject,
                message: data.message,
                status: data.status,
            },
        });
        return this.toContactDTO(updated);
    }
    async delete(id) {
        await this.getById(id);
        await this.prisma.contact.delete({
            where: { id: BigInt(id) },
        });
    }
};
exports.ContactsService = ContactsService;
exports.ContactsService = ContactsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ContactsService);
//# sourceMappingURL=contacts.service.js.map