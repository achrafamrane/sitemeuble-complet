import { PrismaService } from '../../prisma/prisma.service';
export declare class ContactsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    toContactDTO(c: any): {
        id: number;
        name: any;
        email: any;
        phone: any;
        subject: any;
        message: any;
        status: any;
        createdAt: any;
        updatedAt: any;
    };
    getAllContacts(page?: number, size?: number, search?: string, status?: string): Promise<{
        content: {
            id: number;
            name: any;
            email: any;
            phone: any;
            subject: any;
            message: any;
            status: any;
            createdAt: any;
            updatedAt: any;
        }[];
        totalElements: number;
        totalPages: number;
        size: number;
        number: number;
        numberOfElements: number;
        first: boolean;
        last: boolean;
        empty: boolean;
        pageable: {
            pageNumber: number;
            pageSize: number;
        };
    }>;
    getAll(): Promise<{
        id: number;
        name: any;
        email: any;
        phone: any;
        subject: any;
        message: any;
        status: any;
        createdAt: any;
        updatedAt: any;
    }[]>;
    getById(id: string | number | bigint): Promise<{
        id: number;
        name: any;
        email: any;
        phone: any;
        subject: any;
        message: any;
        status: any;
        createdAt: any;
        updatedAt: any;
    }>;
    getByStatus(status: string): Promise<{
        id: number;
        name: any;
        email: any;
        phone: any;
        subject: any;
        message: any;
        status: any;
        createdAt: any;
        updatedAt: any;
    }[]>;
    getByEmail(email: string): Promise<{
        id: number;
        name: any;
        email: any;
        phone: any;
        subject: any;
        message: any;
        status: any;
        createdAt: any;
        updatedAt: any;
    }[]>;
    getStatistics(): Promise<{
        total: number;
        unread: number;
        read: number;
        replied: number;
        archived: number;
    }>;
    create(data: any): Promise<{
        id: number;
        name: any;
        email: any;
        phone: any;
        subject: any;
        message: any;
        status: any;
        createdAt: any;
        updatedAt: any;
    }>;
    updateStatus(id: string | number | bigint, status: string): Promise<{
        id: number;
        name: any;
        email: any;
        phone: any;
        subject: any;
        message: any;
        status: any;
        createdAt: any;
        updatedAt: any;
    }>;
    markAsRead(id: string | number | bigint): Promise<{
        id: number;
        name: any;
        email: any;
        phone: any;
        subject: any;
        message: any;
        status: any;
        createdAt: any;
        updatedAt: any;
    }>;
    markAsReplied(id: string | number | bigint): Promise<{
        id: number;
        name: any;
        email: any;
        phone: any;
        subject: any;
        message: any;
        status: any;
        createdAt: any;
        updatedAt: any;
    }>;
    archive(id: string | number | bigint): Promise<{
        id: number;
        name: any;
        email: any;
        phone: any;
        subject: any;
        message: any;
        status: any;
        createdAt: any;
        updatedAt: any;
    }>;
    update(id: string | number | bigint, data: any): Promise<{
        id: number;
        name: any;
        email: any;
        phone: any;
        subject: any;
        message: any;
        status: any;
        createdAt: any;
        updatedAt: any;
    }>;
    delete(id: string | number | bigint): Promise<void>;
}
