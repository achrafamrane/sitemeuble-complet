import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
export interface CompanyInfo {
    name: string;
    address: string;
    phone: string;
    email: string;
    workingDays?: string;
    workingHours?: string;
    website?: string;
    logoUrl?: string;
}
export interface StatusBadge {
    label: string;
    bg: string;
    text: string;
    border: string;
}
export declare class PdfService {
    private readonly configService;
    private readonly prisma;
    private readonly logger;
    private readonly defaultCompanyName;
    private readonly watermarkText;
    private readonly uploadDir;
    private readonly fontPath;
    constructor(configService: ConfigService, prisma: PrismaService);
    private getCompanyInfo;
    private getStatusBadge;
    private formatCurrency;
    private formatDate;
    private resolveLocalImagePath;
    private createPdfDocument;
    private renderText;
    private renderHeader;
    private renderClientDeliveryCard;
    private renderItemsTable;
    private renderOrderTotals;
    private renderExecutiveReportingOverview;
    private finalizeAllPages;
    generateOrderPdf(order: any): Promise<Buffer>;
    generateOrdersPdf(orders: any[], searchType?: string, searchValue?: string): Promise<Buffer>;
}
