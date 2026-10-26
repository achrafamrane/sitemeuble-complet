import { ConfigService } from '@nestjs/config';
export declare class PdfService {
    private readonly configService;
    private readonly companyName;
    private readonly fontPath;
    constructor(configService: ConfigService);
    generateOrdersPdf(orders: any[], searchType: string, searchValue: string): Promise<Buffer>;
}
