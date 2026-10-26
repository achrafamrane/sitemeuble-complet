import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  private formatUser(user: any) {
    if (!user) return user;
    return {
      ...user,
      id: Number(user.id),
      active: user.isActive,
      isActive: user.isActive,
    };
  }

  async getAllUsersPaged(page = 0, size = 10, search?: string) {
    const skip = page * size;
    const where: any = {};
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

  async getAllUsers(search?: string) {
    const where: any = {};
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

  async getUserById(id: string | number | bigint) {
    const user = await this.prisma.adminUser.findUnique({
      where: { id: BigInt(id) },
    });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return this.formatUser(user);
  }

  async getUserByUsername(username: string) {
    const user = await this.prisma.adminUser.findUnique({
      where: { username },
    });
    if (!user) {
      throw new NotFoundException(`User with username ${username} not found`);
    }
    return this.formatUser(user);
  }

  async checkUsername(username: string) {
    const count = await this.prisma.adminUser.count({
      where: { username },
    });
    return { exists: count > 0 };
  }

  async checkEmail(email: string) {
    const count = await this.prisma.adminUser.count({
      where: { email },
    });
    return { exists: count > 0 };
  }

  async createUser(data: any) {
    const username = data.username?.trim();
    const email = data.email?.trim();

    const existingUsername = await this.prisma.adminUser.findUnique({
      where: { username },
    });
    if (existingUsername) {
      throw new BadRequestException('Username is already taken!');
    }

    const existingEmail = await this.prisma.adminUser.findUnique({
      where: { email },
    });
    if (existingEmail) {
      throw new BadRequestException('Email is already in use!');
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const active =
      data.active !== undefined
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

  async updateUser(id: string | number | bigint, data: any) {
    const user = await this.prisma.adminUser.findUnique({
      where: { id: BigInt(id) },
    });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    const updateData: any = {};
    if (data.username && data.username.trim() !== user.username) {
      const existing = await this.prisma.adminUser.findUnique({
        where: { username: data.username.trim() },
      });
      if (existing) {
        throw new BadRequestException('Username is already taken!');
      }
      updateData.username = data.username.trim();
    }

    if (data.email && data.email.trim() !== user.email) {
      const existing = await this.prisma.adminUser.findUnique({
        where: { email: data.email.trim() },
      });
      if (existing) {
        throw new BadRequestException('Email is already in use!');
      }
      updateData.email = data.email.trim();
    }

    if (data.password && data.password.trim() !== '') {
      updateData.password = await bcrypt.hash(data.password, 10);
    }

    if (data.firstName !== undefined) updateData.firstName = data.firstName;
    if (data.lastName !== undefined) updateData.lastName = data.lastName;
    if (data.active !== undefined) updateData.isActive = Boolean(data.active);
    if (data.isActive !== undefined) updateData.isActive = Boolean(data.isActive);

    const updated = await this.prisma.adminUser.update({
      where: { id: BigInt(id) },
      data: updateData,
    });

    return this.formatUser(updated);
  }

  async updateStatus(id: string | number | bigint, active?: boolean) {
    const user = await this.prisma.adminUser.findUnique({
      where: { id: BigInt(id) },
    });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    const newStatus = active !== undefined ? Boolean(active) : !user.isActive;

    const updated = await this.prisma.adminUser.update({
      where: { id: BigInt(id) },
      data: { isActive: newStatus },
    });

    return this.formatUser(updated);
  }

  async updatePassword(id: string | number | bigint, newPassword: string) {
    const user = await this.prisma.adminUser.findUnique({
      where: { id: BigInt(id) },
    });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    if (!newPassword || newPassword.trim().length < 6) {
      throw new BadRequestException('Password must be at least 6 characters');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const updated = await this.prisma.adminUser.update({
      where: { id: BigInt(id) },
      data: { password: hashedPassword },
    });

    return this.formatUser(updated);
  }

  async deleteUser(id: string | number | bigint) {
    const user = await this.prisma.adminUser.findUnique({
      where: { id: BigInt(id) },
    });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    await this.prisma.adminUser.delete({
      where: { id: BigInt(id) },
    });
  }
}
