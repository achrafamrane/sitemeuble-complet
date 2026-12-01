import { NotificationsService } from './notifications.service';
export declare class NotificationsController {
    private readonly notificationsService;
    constructor(notificationsService: NotificationsService);
    getAllNotifications(page?: string, size?: string): Promise<{
        content: {
            id: bigint;
            createdAt: Date;
            title: string;
            type: string;
            deliveryCommune: string | null;
            deliveryDays: number | null;
            deliveryEmail: string | null;
            deliveryNom: string | null;
            deliveryPrenom: string | null;
            deliveryTelephone: string | null;
            deliveryWilaya: string | null;
            message: string;
            orderId: bigint | null;
            orderNumber: string | null;
            read: boolean;
            shippingCost: import("@prisma/client/runtime/library").Decimal | null;
            status: string | null;
            total: import("@prisma/client/runtime/library").Decimal | null;
        }[];
        totalElements: number;
        totalPages: number;
        currentPage: number;
        number: number;
        size: number;
        unreadCount: number;
        first: boolean;
        last: boolean;
        empty: boolean;
    }>;
    getAll(): Promise<{
        content: {
            id: bigint;
            createdAt: Date;
            title: string;
            type: string;
            deliveryCommune: string | null;
            deliveryDays: number | null;
            deliveryEmail: string | null;
            deliveryNom: string | null;
            deliveryPrenom: string | null;
            deliveryTelephone: string | null;
            deliveryWilaya: string | null;
            message: string;
            orderId: bigint | null;
            orderNumber: string | null;
            read: boolean;
            shippingCost: import("@prisma/client/runtime/library").Decimal | null;
            status: string | null;
            total: import("@prisma/client/runtime/library").Decimal | null;
        }[];
        totalElements: number;
        unreadCount: number;
        success: boolean;
    }>;
    getByType(type: string, page?: string, size?: string): Promise<{
        content: {
            id: bigint;
            createdAt: Date;
            title: string;
            type: string;
            deliveryCommune: string | null;
            deliveryDays: number | null;
            deliveryEmail: string | null;
            deliveryNom: string | null;
            deliveryPrenom: string | null;
            deliveryTelephone: string | null;
            deliveryWilaya: string | null;
            message: string;
            orderId: bigint | null;
            orderNumber: string | null;
            read: boolean;
            shippingCost: import("@prisma/client/runtime/library").Decimal | null;
            status: string | null;
            total: import("@prisma/client/runtime/library").Decimal | null;
        }[];
        totalElements: number;
        totalPages: number;
        currentPage: number;
        number: number;
        size: number;
        first: boolean;
        last: boolean;
        empty: boolean;
    }>;
    getUnreadNotifications(page?: string, size?: string): Promise<{
        content: {
            id: bigint;
            createdAt: Date;
            title: string;
            type: string;
            deliveryCommune: string | null;
            deliveryDays: number | null;
            deliveryEmail: string | null;
            deliveryNom: string | null;
            deliveryPrenom: string | null;
            deliveryTelephone: string | null;
            deliveryWilaya: string | null;
            message: string;
            orderId: bigint | null;
            orderNumber: string | null;
            read: boolean;
            shippingCost: import("@prisma/client/runtime/library").Decimal | null;
            status: string | null;
            total: import("@prisma/client/runtime/library").Decimal | null;
        }[];
        totalElements: number;
        totalPages: number;
        currentPage: number;
        number: number;
        size: number;
        first: boolean;
        last: boolean;
        empty: boolean;
    }>;
    getUnreadCount(): Promise<{
        unreadCount: number;
        count: number;
        success: boolean;
    }>;
    markAsRead(id: string): Promise<{
        success: boolean;
    }>;
    markAllAsRead(): Promise<{
        message: string;
    }>;
    deleteNotification(id: string): Promise<{
        success: boolean;
        message: string;
    }>;
}
