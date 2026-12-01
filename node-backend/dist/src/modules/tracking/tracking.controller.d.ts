import { Request } from 'express';
import { TrackingService } from './tracking.service';
import { MetaPixelsService } from '../meta-pixels/meta-pixels.service';
export declare class TrackingController {
    private readonly trackingService;
    private readonly metaPixelsService;
    constructor(trackingService: TrackingService, metaPixelsService: MetaPixelsService);
    private checkRateLimit;
    getConfig(): Promise<{
        pixelId: string;
    }>;
    trackEvent(body: any, req: Request): Promise<{
        received: boolean;
    }>;
}
