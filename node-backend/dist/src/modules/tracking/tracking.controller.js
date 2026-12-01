"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TrackingController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const tracking_service_1 = require("./tracking.service");
const meta_pixels_service_1 = require("../meta-pixels/meta-pixels.service");
const rateLimitMap = new Map();
const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 60;
let TrackingController = class TrackingController {
    constructor(trackingService, metaPixelsService) {
        this.trackingService = trackingService;
        this.metaPixelsService = metaPixelsService;
    }
    checkRateLimit(ip) {
        const now = Date.now();
        const entry = rateLimitMap.get(ip);
        if (!entry || now > entry.expiresAt) {
            rateLimitMap.set(ip, { count: 1, expiresAt: now + WINDOW_MS });
            return;
        }
        if (entry.count >= MAX_REQUESTS_PER_WINDOW) {
            throw new common_1.HttpException('Too many tracking requests', common_1.HttpStatus.TOO_MANY_REQUESTS);
        }
        entry.count += 1;
    }
    async getConfig() {
        const pixelId = await this.metaPixelsService.getDefaultPixelId();
        return { pixelId };
    }
    async trackEvent(body, req) {
        const rawIp = req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
            req.socket?.remoteAddress ||
            '';
        const clientIp = rawIp.replace(/^::ffff:/, '');
        this.checkRateLimit(clientIp || 'unknown');
        const { pixelId, eventName, eventId, eventSourceUrl, fbp, fbc, customData, userData } = body || {};
        let sanitizedPixelId = undefined;
        if (pixelId && typeof pixelId === 'string' && /^\d{10,25}$/.test(pixelId.trim())) {
            sanitizedPixelId = pixelId.trim();
        }
        const ALLOWED_EVENTS = [
            'PageView',
            'ViewContent',
            'AddToCart',
            'InitiateCheckout',
            'Search',
            'Contact',
            'Lead',
        ];
        if (!eventName || !ALLOWED_EVENTS.includes(String(eventName))) {
            throw new common_1.BadRequestException(`Event '${eventName}' is not allowed`);
        }
        if (!eventId || typeof eventId !== 'string') {
            throw new common_1.BadRequestException('Valid eventId is required');
        }
        const userAgent = req.headers['user-agent'] || '';
        this.trackingService
            .trackGenericEvent({
            pixelId: sanitizedPixelId,
            eventName: String(eventName),
            eventId: String(eventId).trim(),
            eventSourceUrl: typeof eventSourceUrl === 'string' ? eventSourceUrl : undefined,
            fbp: typeof fbp === 'string' ? fbp : undefined,
            fbc: typeof fbc === 'string' ? fbc : undefined,
            clientIp,
            userAgent,
            customData: typeof customData === 'object' && customData !== null ? customData : undefined,
            userData: typeof userData === 'object' && userData !== null ? userData : undefined,
        })
            .catch(() => { });
        return { received: true };
    }
};
exports.TrackingController = TrackingController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Get public tracking configuration (default active pixel ID only, never tokens)' }),
    (0, common_1.Get)('config'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TrackingController.prototype, "getConfig", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Send companion web event to Meta CAPI' }),
    (0, common_1.Post)('events'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], TrackingController.prototype, "trackEvent", null);
exports.TrackingController = TrackingController = __decorate([
    (0, swagger_1.ApiTags)('Tracking'),
    (0, common_1.Controller)('api/tracking'),
    __metadata("design:paramtypes", [tracking_service_1.TrackingService,
        meta_pixels_service_1.MetaPixelsService])
], TrackingController);
//# sourceMappingURL=tracking.controller.js.map