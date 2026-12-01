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
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const bcrypt = require("bcrypt");
let UsersService = class UsersService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    formatUser(user) {
        if (!user)
            return user;
        return {
            ...user,
            id: Number(user.id),
            active: user.isActive,
            isActive: user.isActive,
        };
    }
    async getAllUsersPaged(page = 0, size = 10, search) {
        const skip = page * size;
        const where = {};
        if (search && search.trim()) {
            const q = search.trim();
            where.OR = [
                { username: { contains: q, mode: 'insensitive' } },
                { email: { contains: q, mode: 'insensitive' } },
                { firstName: { contains: q, mode: 'insensitive' } },
                { lastName: { contains: q, mode: 'insensitive' } },
            ];
        }
        const [content, totalElements] = await Promise.all([
            this.prisma.adminUser.findMany({
                where,
                skip,
                take: size,
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.adminUser.count({ where }),
        ]);
        const totalPages = Math.ceil(totalElements / size);
        return {
            content: content.map((u) => this.formatUser(u)),
            pageable: {
                pageNumber: page,
                pageSize: size,
                sort: { empty: true, sorted: false, unsorted: true },
                offset: skip,
                paged: true,
                unpaged: false,
            },
            totalElements,
            totalPages,
            last: page >= totalPages - 1,
            size,
            number: page,
            sort: { empty: true, sorted: false, unsorted: true },
            numberOfElements: content.length,
            first: page === 0,
            empty: content.length === 0,
        };
    }
    async getAllUsers(search) {
        const where = {};
        if (search && search.trim()) {
            const q = search.trim();
            where.OR = [
                { username: { contains: q, mode: 'insensitive' } },
                { email: { contains: q, mode: 'insensitive' } },
                { firstName: { contains: q, mode: 'insensitive' } },
                { lastName: { contains: q, mode: 'insensitive' } },
            ];
        }
        const users = await this.prisma.adminUser.findMany({
            where,
            orderBy: { createdAt: 'desc' },
        });
        return users.map((u) => this.formatUser(u));
    }
    async getUserById(id) {
        const user = await this.prisma.adminUser.findUnique({
            where: { id: BigInt(id) },
        });
        if (!user) {
            throw new common_1.NotFoundException(`User with ID ${id} not found`);
        }
        return this.formatUser(user);
    }
    async getUserByUsername(username) {
        const user = await this.prisma.adminUser.findUnique({
            where: { username },
        });
        if (!user) {
            throw new common_1.NotFoundException(`User with username ${username} not found`);
        }
        return this.formatUser(user);
    }
    async checkUsername(username) {
        const count = await this.prisma.adminUser.count({
            where: { username },
        });
        return { exists: count > 0 };
    }
    async checkEmail(email) {
        const count = await this.prisma.adminUser.count({
            where: { email },
        });
        return { exists: count > 0 };
    }
    async createUser(data) {
        const username = data.username?.trim();
        const email = data.email?.trim();
        const existingUsername = await this.prisma.adminUser.findUnique({
            where: { username },
        });
        if (existingUsername) {
            throw new common_1.BadRequestException('Username is already taken!');
        }
        const existingEmail = await this.prisma.adminUser.findUnique({
            where: { email },
        });
        if (existingEmail) {
            throw new common_1.BadRequestException('Email is already in use!');
        }
        const hashedPassword = await bcrypt.hash(data.password, 10);
        const active = data.active !== undefined
            ? Boolean(data.active)
            : data.isActive !== undefined
                ? Boolean(data.isActive)
                : true;
        const created = await this.prisma.adminUser.create({
            data: {
                username,
                email,
                password: hashedPassword,
                firstName: data.firstName || null,
                lastName: data.lastName || null,
                isActive: active,
            },
        });
        return this.formatUser(created);
    }
    async updateUser(id, data) {
        const user = await this.prisma.adminUser.findUnique({
            where: { id: BigInt(id) },
        });
        if (!user) {
            throw new common_1.NotFoundException(`User with ID ${id} not found`);
        }
        const updateData = {};
        if (data.username && data.username.trim() !== user.username) {
            const existing = await this.prisma.adminUser.findUnique({
                where: { username: data.username.trim() },
            });
            if (existing) {
                throw new common_1.BadRequestException('Username is already taken!');
            }
            updateData.username = data.username.trim();
        }
        if (data.email && data.email.trim() !== user.email) {
            const existing = await this.prisma.adminUser.findUnique({
                where: { email: data.email.trim() },
            });
            if (existing) {
                throw new common_1.BadRequestException('Email is already in use!');
            }
            updateData.email = data.email.trim();
        }
        if (data.password && data.password.trim() !== '') {
            updateData.password = await bcrypt.hash(data.password, 10);
        }
        if (data.firstName !== undefined)
            updateData.firstName = data.firstName;
        if (data.lastName !== undefined)
            updateData.lastName = data.lastName;
        if (data.active !== undefined)
            updateData.isActive = Boolean(data.active);
        if (data.isActive !== undefined)
            updateData.isActive = Boolean(data.isActive);
        const updated = await this.prisma.adminUser.update({
            where: { id: BigInt(id) },
            data: updateData,
        });
        return this.formatUser(updated);
    }
    async updateStatus(id, active) {
        const user = await this.prisma.adminUser.findUnique({
            where: { id: BigInt(id) },
        });
        if (!user) {
            throw new common_1.NotFoundException(`User with ID ${id} not found`);
        }
        const newStatus = active !== undefined ? Boolean(active) : !user.isActive;
        const updated = await this.prisma.adminUser.update({
            where: { id: BigInt(id) },
            data: { isActive: newStatus },
        });
        return this.formatUser(updated);
    }
    async updatePassword(id, newPassword) {
        const user = await this.prisma.adminUser.findUnique({
            where: { id: BigInt(id) },
        });
        if (!user) {
            throw new common_1.NotFoundException(`User with ID ${id} not found`);
        }
        if (!newPassword || newPassword.trim().length < 6) {
            throw new common_1.BadRequestException('Password must be at least 6 characters');
        }
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        const updated = await this.prisma.adminUser.update({
            where: { id: BigInt(id) },
            data: { password: hashedPassword },
        });
        return this.formatUser(updated);
    }
    async deleteUser(id) {
        const user = await this.prisma.adminUser.findUnique({
            where: { id: BigInt(id) },
        });
        if (!user) {
            throw new common_1.NotFoundException(`User with ID ${id} not found`);
        }
        await this.prisma.adminUser.delete({
            where: { id: BigInt(id) },
        });
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], UsersService);
//# sourceMappingURL=users.service.js.map