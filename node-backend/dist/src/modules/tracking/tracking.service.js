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
var TrackingService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TrackingService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const meta_pixels_service_1 = require("../meta-pixels/meta-pixels.service");
const encryption_service_1 = require("../../common/encryption/encryption.service");
const crypto = require("crypto");
let TrackingService = TrackingService_1 = class TrackingService {
    constructor(prisma, metaPixelsService, encryptionService) {
        this.prisma = prisma;
        this.metaPixelsService = metaPixelsService;
        this.encryptionService = encryptionService;
        this.logger = new common_1.Logger(TrackingService_1.name);
        this.GRAPH_API_VERSION = 'v21.0';
        this.TIMEOUT_MS = 5000;
        this.MAX_RETRIES = 3;
    }
    hash(value) {
        if (!value)
            return undefined;
        const clean = value.trim().toLowerCase();
        if (!clean)
            return undefined;
        return crypto.createHash('sha256').update(clean).digest('hex');
    }
    normalizePhone(phone) {
        if (!phone)
            return undefined;
        let clean = phone.replace(/\D/g, '');
        if (clean.startsWith('0') && clean.length === 10) {
            clean = '213' + clean.substring(1);
        }
        else if (clean.startsWith('00')) {
            clean = clean.substring(2);
        }
        else if (!clean.startsWith('213') && clean.length === 9) {
            clean = '213' + clean;
        }
        return clean || undefined;
    }
    formatFbc(fbc, fbclid) {
        if (fbc && fbc.startsWith('fb.1.'))
            return fbc;
        if (fbclid)
            return `fb.1.${Date.now()}.${fbclid}`;
        return undefined;
    }
    formatContents(order) {
        return (order.items || []).map((item) => ({
            id: String(item.productId || item.packId || item.id || 'item'),
            quantity: Number(item.quantity || 1),
            item_price: Number(item.unitPrice || 0),
            title: item.product?.name || item.pack?.name || undefined,
        }));
    }
    async executeWithRetry(url, payload, accessToken, pixelId, eventName, eventId) {
        const maskedToken = this.encryptionService.maskToken(accessToken);
        for (let attempt = 1; attempt <= this.MAX_RETRIES; attempt++) {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), this.TIMEOUT_MS);
            try {
                const response = await fetch(url, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${accessToken}`,
                    },
                    body: JSON.stringify(payload),
                    signal: controller.signal,
                });
                clearTimeout(timeoutId);
                const data = await response.json();
                if (response.ok && !data.error) {
                    this.logger.log(`🎯 [Meta CAPI] Event '${eventName}' (ID: ${eventId}) sent successfully to Pixel ${pixelId} [Token: ${maskedToken}, events_received: ${data.events_received ?? 1}]`);
                    return true;
                }
                this.logger.warn(`⚠️ [Meta CAPI] Attempt ${attempt}/${this.MAX_RETRIES} failed for Pixel ${pixelId}: ${JSON.stringify(data.error || data)}`);
            }
            catch (err) {
                clearTimeout(timeoutId);
                const isTimeout = err.name === 'AbortError';
                this.logger.warn(`⚠️ [Meta CAPI] Attempt ${attempt}/${this.MAX_RETRIES} error for Pixel ${pixelId}: ${isTimeout ? 'Request timed out after 5000ms' : err.message}`);
            }
            if (attempt < this.MAX_RETRIES) {
                const delay = Math.pow(2, attempt) * 500;
                await new Promise((res) => setTimeout(res, delay));
            }
        }
        this.logger.error(`❌ [Meta CAPI] All ${this.MAX_RETRIES} attempts failed for Event '${eventName}' (ID: ${eventId}) on Pixel ${pixelId}`);
        return false;
    }
    async trackPurchase(ctx) {
        const { order } = ctx;
        if (!order)
            return false;
        if (order.capiSentAt) {
            this.logger.log(`[Meta CAPI] Purchase for order #${order.orderNumber} was already sent at ${order.capiSentAt}. Skipping duplicate.`);
            return true;
        }
        const rawPixelId = ctx.pixelId || order.metaPixelId;
        const pixelConfig = await this.metaPixelsService.findActiveByPixelId(rawPixelId);
        if (!pixelConfig) {
            this.logger.warn(`[Meta CAPI] No active or default pixel found in database. CAPI send skipped for order #${order.orderNumber}.`);
            return false;
        }
        const pixelId = pixelConfig.pixelId;
        try {
            if (order.id && order.metaPixelId !== pixelId) {
                await this.prisma.order.update({
                    where: { id: BigInt(order.id) },
                    data: { metaPixelId: pixelId },
                });
            }
        }
        catch (saveErr) {
            this.logger.warn(`Could not persist meta_pixel_id on order: ${saveErr.message}`);
        }
        const email = order.deliveryEmail || '';
        const phone = this.normalizePhone(order.deliveryTelephone);
        const orderTotal = Number(order.total || 0);
        const orderNumber = String(order.orderNumber || order.id);
        const contents = this.formatContents(order);
        const contentIds = contents.map((c) => c.id);
        const fbc = this.formatFbc(ctx.fbc, ctx.fbclid);
        const userData = {};
        if (email)
            userData.em = [this.hash(email)];
        if (phone)
            userData.ph = [this.hash(phone)];
        if (ctx.clientIp)
            userData.client_ip_address = ctx.clientIp;
        if (ctx.userAgent)
            userData.client_user_agent = ctx.userAgent;
        if (ctx.fbp)
            userData.fbp = ctx.fbp;
        if (fbc)
            userData.fbc = fbc;
        const eventPayload = {
            event_name: 'Purchase',
            event_time: Math.floor(Date.now() / 1000),
            event_id: orderNumber,
            event_source_url: ctx.eventSourceUrl || 'https://amranemeuble.com/commander',
            action_source: 'website',
            user_data: userData,
            custom_data: {
                currency: 'DZD',
                value: orderTotal,
                order_id: orderNumber,
                content_type: 'product',
                content_ids: contentIds,
                contents,
                num_items: contents.reduce((acc, c) => acc + c.quantity, 0),
            },
        };
        const requestBody = {
            data: [eventPayload],
        };
        if (pixelConfig.testEventCode) {
            requestBody.test_event_code = pixelConfig.testEventCode;
        }
        const url = `https://graph.facebook.com/${this.GRAPH_API_VERSION}/${pixelConfig.pixelId}/events`;
        const success = await this.executeWithRetry(url, requestBody, pixelConfig.accessToken, pixelConfig.pixelId, 'Purchase', orderNumber);
        if (success && order.id) {
            try {
                await this.prisma.order.update({
                    where: { id: BigInt(order.id) },
                    data: { capiSentAt: new Date() },
                });
            }
            catch (err) {
                this.logger.warn(`Could not set capi_sent_at on order: ${err.message}`);
            }
        }
        return success;
    }
    async trackGenericEvent(dto) {
        if (!dto.pixelId || !/^\d{10,25}$/.test(dto.pixelId.trim())) {
            return false;
        }
        const pixelConfig = await this.metaPixelsService.findActiveByPixelId(dto.pixelId);
        if (!pixelConfig) {
            this.logger.warn(`[Meta CAPI] No active or default pixel found in DB. Event '${dto.eventName}' skipped.`);
            return false;
        }
        const userData = {};
        if (dto.userData?.email)
            userData.em = [this.hash(dto.userData.email)];
        if (dto.userData?.phone)
            userData.ph = [this.hash(this.normalizePhone(dto.userData.phone))];
        if (dto.clientIp)
            userData.client_ip_address = dto.clientIp;
        if (dto.userAgent)
            userData.client_user_agent = dto.userAgent;
        if (dto.fbp)
            userData.fbp = dto.fbp;
        if (dto.fbc)
            userData.fbc = dto.fbc;
        const eventPayload = {
            event_name: dto.eventName,
            event_time: Math.floor(Date.now() / 1000),
            event_id: dto.eventId,
            event_source_url: dto.eventSourceUrl || 'https://amranemeuble.com',
            action_source: 'website',
            user_data: userData,
        };
        if (dto.customData) {
            eventPayload.custom_data = {
                currency: 'DZD',
                ...dto.customData,
            };
        }
        const requestBody = {
            data: [eventPayload],
        };
        if (pixelConfig.testEventCode) {
            requestBody.test_event_code = pixelConfig.testEventCode;
        }
        const url = `https://graph.facebook.com/${this.GRAPH_API_VERSION}/${pixelConfig.pixelId}/events`;
        return this.executeWithRetry(url, requestBody, pixelConfig.accessToken, pixelConfig.pixelId, dto.eventName, dto.eventId);
    }
};
exports.TrackingService = TrackingService;
exports.TrackingService = TrackingService = TrackingService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        meta_pixels_service_1.MetaPixelsService,
        encryption_service_1.EncryptionService])
], TrackingService);
//# sourceMappingURL=tracking.service.js.map