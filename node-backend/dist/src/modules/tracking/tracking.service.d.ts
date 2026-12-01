import { PrismaService } from '../../prisma/prisma.service';
import { MetaPixelsService } from '../meta-pixels/meta-pixels.service';
import { EncryptionService } from '../../common/encryption/encryption.service';
export interface TrackingOrderContext {
    order: any;
    clientIp?: string;
    userAgent?: string;
    pixelId?: string;
    fbclid?: string;
    fbc?: string;
    fbp?: string;
    eventSourceUrl?: string;
}
export interface GenericTrackingEventDto {
    pixelId?: string;
    eventName: string;
    eventId: string;
    eventSourceUrl?: string;
    fbp?: string;
    fbc?: string;
    clientIp?: string;
    userAgent?: string;
    customData?: Record<string, any>;
    userData?: {
        email?: string;
        phone?: string;
    };
}
export declare class TrackingService {
    private readonly prisma;
    private readonly metaPixelsService;
    private readonly encryptionService;
    private readonly logger;
    private readonly GRAPH_API_VERSION;
    private readonly TIMEOUT_MS;
    private readonly MAX_RETRIES;
    constructor(prisma: PrismaService, metaPixelsService: MetaPixelsService, encryptionService: EncryptionService);
    hash(value?: string | null): string | undefined;
    normalizePhone(phone?: string | null): string | undefined;
    formatFbc(fbc?: string, fbclid?: string): string | undefined;
    private formatContents;
    private executeWithRetry;
    trackPurchase(ctx: TrackingOrderContext): Promise<boolean>;
    trackGenericEvent(dto: GenericTrackingEventDto): Promise<boolean>;
}
