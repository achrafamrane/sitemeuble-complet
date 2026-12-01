import { ContactsService } from './contacts.service';
export declare class ContactsController {
    private readonly contactsService;
    constructor(contactsService: ContactsService);
    getAllContacts(page?: string, size?: string, search?: string, status?: string): Promise<{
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
    getStatistics(): Promise<{
        total: number;
        unread: number;
        read: number;
        replied: number;
        archived: number;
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
    getById(id: string): Promise<{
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
    updateStatus(id: string, status?: string, bodyStatus?: string): Promise<{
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
    markAsRead(id: string): Promise<{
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
    markAsReplied(id: string): Promise<{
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
    archive(id: string): Promise<{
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
    update(id: string, data: any): Promise<{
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
    delete(id: string): Promise<void>;
}
