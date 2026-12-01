import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { MetaPixelsService } from '../meta-pixels/meta-pixels.service';
import { EncryptionService } from '../../common/encryption/encryption.service';
import * as crypto from 'crypto';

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

@Injectable()
export class TrackingService {
  private readonly logger = new Logger(TrackingService.name);
  private readonly GRAPH_API_VERSION = 'v21.0';
  private readonly TIMEOUT_MS = 5000;
  private readonly MAX_RETRIES = 3;

  constructor(
    private readonly prisma: PrismaService,
    private readonly metaPixelsService: MetaPixelsService,
    private readonly encryptionService: EncryptionService,
  ) {}

  /**
   * SHA-256 hash helper (required by Meta CAPI for PII)
   */
  public hash(value?: string | null): string | undefined {
    if (!value) return undefined;
    const clean = value.trim().toLowerCase();
    if (!clean) return undefined;
    return crypto.createHash('sha256').update(clean).digest('hex');
  }

  /**
   * Normalize phone number to digits only with country code 213 for Algeria
   */
  public normalizePhone(phone?: string | null): string | undefined {
    if (!phone) return undefined;
    let clean = phone.replace(/\D/g, '');
    if (clean.startsWith('0') && clean.length === 10) {
      clean = '213' + clean.substring(1);
    } else if (clean.startsWith('00')) {
      clean = clean.substring(2);
    } else if (!clean.startsWith('213') && clean.length === 9) {
      clean = '213' + clean;
    }
    return clean || undefined;
  }

  /**
   * Build clean `fbc` value if `fbclid` is supplied without full cookie string
   */
  public formatFbc(fbc?: string, fbclid?: string): string | undefined {
    if (fbc && fbc.startsWith('fb.1.')) return fbc;
    if (fbclid) return `fb.1.${Date.now()}.${fbclid}`;
    return undefined;
  }

  /**
   * Format order items from database record into standard Meta contents
   */
  private formatContents(order: any) {
    return (order.items || []).map((item: any) => ({
      id: String(item.productId || item.packId || item.id || 'item'),
      quantity: Number(item.quantity || 1),
      item_price: Number(item.unitPrice || 0),
      title: item.product?.name || item.pack?.name || undefined,
    }));
  }

  /**
   * Helper executing fetch with AbortController timeout (5s) and exponential backoff retry (max 3)
   */
  private async executeWithRetry(
    url: string,
    payload: any,
    accessToken: string,
    pixelId: string,
    eventName: string,
    eventId: string,
  ): Promise<boolean> {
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
          this.logger.log(
            `🎯 [Meta CAPI] Event '${eventName}' (ID: ${eventId}) sent successfully to Pixel ${pixelId} [Token: ${maskedToken}, events_received: ${data.events_received ?? 1}]`,
          );
          return true;
        }

        this.logger.warn(
          `⚠️ [Meta CAPI] Attempt ${attempt}/${this.MAX_RETRIES} failed for Pixel ${pixelId}: ${JSON.stringify(
            data.error || data,
          )}`,
        );
      } catch (err: any) {
        clearTimeout(timeoutId);
        const isTimeout = err.name === 'AbortError';
        this.logger.warn(
          `⚠️ [Meta CAPI] Attempt ${attempt}/${this.MAX_RETRIES} error for Pixel ${pixelId}: ${
            isTimeout ? 'Request timed out after 5000ms' : err.message
          }`,
        );
      }

      if (attempt < this.MAX_RETRIES) {
        const delay = Math.pow(2, attempt) * 500; // 1s, 2s, 4s
        await new Promise((res) => setTimeout(res, delay));
      }
    }

    this.logger.error(
      `❌ [Meta CAPI] All ${this.MAX_RETRIES} attempts failed for Event '${eventName}' (ID: ${eventId}) on Pixel ${pixelId}`,
    );
    return false;
  }

  /**
   * Process Purchase event server-side with deduplication and database persistence
   */
  public async trackPurchase(ctx: TrackingOrderContext): Promise<boolean> {
    const { order } = ctx;
    if (!order) return false;

    // 1. Prevent duplicate sends (deduplication guard)
    if (order.capiSentAt) {
      this.logger.log(
        `[Meta CAPI] Purchase for order #${order.orderNumber} was already sent at ${order.capiSentAt}. Skipping duplicate.`,
      );
      return true;
    }

    // 2. Lookup active pixel in database (direct pixelId, order.metaPixelId, or fallback to default pixel)
    const rawPixelId = ctx.pixelId || order.metaPixelId;
    const pixelConfig = await this.metaPixelsService.findActiveByPixelId(rawPixelId);
    if (!pixelConfig) {
      this.logger.warn(
        `[Meta CAPI] No active or default pixel found in database. CAPI send skipped for order #${order.orderNumber}.`,
      );
      return false;
    }

    const pixelId = pixelConfig.pixelId;

    // 3. Save pixelId on the order record if not already saved
    try {
      if (order.id && order.metaPixelId !== pixelId) {
        await this.prisma.order.update({
          where: { id: BigInt(order.id) },
          data: { metaPixelId: pixelId },
        });
      }
    } catch (saveErr: any) {
      this.logger.warn(`Could not persist meta_pixel_id on order: ${saveErr.message}`);
    }

    // 5. Construct payload: compute value server-side from order
    const email = order.deliveryEmail || '';
    const phone = this.normalizePhone(order.deliveryTelephone);
    const orderTotal = Number(order.total || 0);
    const orderNumber = String(order.orderNumber || order.id);
    const contents = this.formatContents(order);
    const contentIds = contents.map((c) => c.id);
    const fbc = this.formatFbc(ctx.fbc, ctx.fbclid);

    const userData: Record<string, any> = {};
    if (email) userData.em = [this.hash(email)];
    if (phone) userData.ph = [this.hash(phone)];
    if (ctx.clientIp) userData.client_ip_address = ctx.clientIp;
    if (ctx.userAgent) userData.client_user_agent = ctx.userAgent;
    if (ctx.fbp) userData.fbp = ctx.fbp;
    if (fbc) userData.fbc = fbc;

    const eventPayload: Record<string, any> = {
      event_name: 'Purchase',
      event_time: Math.floor(Date.now() / 1000),
      event_id: orderNumber, // Matches browser Purchase eventID for deduplication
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

    const requestBody: Record<string, any> = {
      data: [eventPayload],
    };

    if (pixelConfig.testEventCode) {
      requestBody.test_event_code = pixelConfig.testEventCode;
    }

    const url = `https://graph.facebook.com/${this.GRAPH_API_VERSION}/${pixelConfig.pixelId}/events`;

    const success = await this.executeWithRetry(
      url,
      requestBody,
      pixelConfig.accessToken,
      pixelConfig.pixelId,
      'Purchase',
      orderNumber,
    );

    // 6. Record capi_sent_at on order upon success
    if (success && order.id) {
      try {
        await this.prisma.order.update({
          where: { id: BigInt(order.id) },
          data: { capiSentAt: new Date() },
        });
      } catch (err: any) {
        this.logger.warn(`Could not set capi_sent_at on order: ${err.message}`);
      }
    }

    return success;
  }

  /**
   * Process standard companion web events (PageView, ViewContent, AddToCart, InitiateCheckout)
   */
  public async trackGenericEvent(dto: GenericTrackingEventDto): Promise<boolean> {
    if (!dto.pixelId || !/^\d{10,25}$/.test(dto.pixelId.trim())) {
      return false;
    }

    const pixelConfig = await this.metaPixelsService.findActiveByPixelId(dto.pixelId);
    if (!pixelConfig) {
      this.logger.warn(
        `[Meta CAPI] No active or default pixel found in DB. Event '${dto.eventName}' skipped.`,
      );
      return false;
    }

    const userData: Record<string, any> = {};
    if (dto.userData?.email) userData.em = [this.hash(dto.userData.email)];
    if (dto.userData?.phone) userData.ph = [this.hash(this.normalizePhone(dto.userData.phone))];
    if (dto.clientIp) userData.client_ip_address = dto.clientIp;
    if (dto.userAgent) userData.client_user_agent = dto.userAgent;
    if (dto.fbp) userData.fbp = dto.fbp;
    if (dto.fbc) userData.fbc = dto.fbc;

    const eventPayload: Record<string, any> = {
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

    const requestBody: Record<string, any> = {
      data: [eventPayload],
    };

    if (pixelConfig.testEventCode) {
      requestBody.test_event_code = pixelConfig.testEventCode;
    }

    const url = `https://graph.facebook.com/${this.GRAPH_API_VERSION}/${pixelConfig.pixelId}/events`;

    return this.executeWithRetry(
      url,
      requestBody,
      pixelConfig.accessToken,
      pixelConfig.pixelId,
      dto.eventName,
      dto.eventId,
    );
  }
}
