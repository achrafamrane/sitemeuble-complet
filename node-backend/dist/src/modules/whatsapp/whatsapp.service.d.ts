import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
export interface WhatsAppMessagePayload {
    to: string;
    orderNumber: string;
    customerName: string;
    items: Array<{
        name: string;
        quantity: number;
        price: number;
    }>;
    shippingCost: number;
    total: number;
    wilaya: string;
    address: string;
}
export declare class WhatsAppService {
    private readonly configService;
    private readonly prisma;
    private readonly logger;
    constructor(configService: ConfigService, prisma: PrismaService);
    private getApiConfig;
    getStoreInfo(): Promise<{
        storePhone: string;
        storeName: string;
        storeWhatsAppLink: string | null;
    }>;
    formatPhoneNumber(phone?: string | null): string | null;
    buildOrderConfirmationMessage(data: WhatsAppMessagePayload, storeInfo: {
        storePhone: string;
        storeName: string;
        storeWhatsAppLink: string | null;
    }): string;
    sendTextMessage(to: string, messageText: string): Promise<boolean>;
    sendOrderConfirmation(order: any): Promise<boolean>;
    sendOrderStatusUpdate(order: any, newStatus: string): Promise<boolean>;
}
