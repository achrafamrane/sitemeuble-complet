import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ContactsService {
  constructor(private readonly prisma: PrismaService) {}

  toContactDTO(c: any) {
    if (!c) return null;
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

  async getAllContacts(page = 0, size = 10, search?: string, status?: string) {
    const where: any = {};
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

  async getById(id: string | number | bigint) {
    const c = await this.prisma.contact.findUnique({
      where: { id: BigInt(id) },
    });
    if (!c) throw new NotFoundException(`Contact ${id} not found`);
    return this.toContactDTO(c);
  }

  async getByStatus(status: string) {
    const list = await this.prisma.contact.findMany({
      where: { status },
      orderBy: { createdAt: 'desc' },
    });
    return list.map((c) => this.toContactDTO(c));
  }

  async getByEmail(email: string) {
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

  async create(data: any) {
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

  async updateStatus(id: string | number | bigint, status: string) {
    await this.getById(id);
    const updated = await this.prisma.contact.update({
      where: { id: BigInt(id) },
      data: { status },
    });
    return this.toContactDTO(updated);
  }

  async markAsRead(id: string | number | bigint) {
    return this.updateStatus(id, 'READ');
  }

  async markAsReplied(id: string | number | bigint) {
    return this.updateStatus(id, 'REPLIED');
  }

  async archive(id: string | number | bigint) {
    return this.updateStatus(id, 'ARCHIVED');
  }

  async update(id: string | number | bigint, data: any) {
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

  async delete(id: string | number | bigint) {
    await this.getById(id);
    await this.prisma.contact.delete({
      where: { id: BigInt(id) },
    });
  }
}
