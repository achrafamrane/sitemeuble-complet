import {
  Controller,
  Get,
  Post,
  Body,
  Req,
  HttpCode,
  HttpStatus,
  BadRequestException,
  HttpException,
} from '@nestjs/common';
import { Request } from 'express';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { TrackingService } from './tracking.service';
import { MetaPixelsService } from '../meta-pixels/meta-pixels.service';

// In-memory rate limiting map: ip -> { count, expiresAt }
const rateLimitMap = new Map<string, { count: number; expiresAt: number }>();
const WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 60; // 60 requests/minute per IP

@ApiTags('Tracking')
@Controller('api/tracking')
export class TrackingController {
  constructor(
    private readonly trackingService: TrackingService,
    private readonly metaPixelsService: MetaPixelsService,
  ) {}

  private checkRateLimit(ip: string) {
    const now = Date.now();
    const entry = rateLimitMap.get(ip);

    if (!entry || now > entry.expiresAt) {
      rateLimitMap.set(ip, { count: 1, expiresAt: now + WINDOW_MS });
      return;
    }

    if (entry.count >= MAX_REQUESTS_PER_WINDOW) {
      throw new HttpException('Too many tracking requests', HttpStatus.TOO_MANY_REQUESTS);
    }

    entry.count += 1;
  }

  @ApiOperation({ summary: 'Get public tracking configuration (default active pixel ID only, never tokens)' })
  @Get('config')
  async getConfig() {
    const pixelId = await this.metaPixelsService.getDefaultPixelId();
    return { pixelId };
  }

  @ApiOperation({ summary: 'Send companion web event to Meta CAPI' })
  @Post('events')
  @HttpCode(HttpStatus.OK)
  async trackEvent(@Body() body: any, @Req() req: Request) {
    const rawIp =
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      req.socket?.remoteAddress ||
      '';
    const clientIp = rawIp.replace(/^::ffff:/, '');
    this.checkRateLimit(clientIp || 'unknown');

    const { pixelId, eventName, eventId, eventSourceUrl, fbp, fbc, customData, userData } = body || {};

    let sanitizedPixelId: string | undefined = undefined;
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
      throw new BadRequestException(`Event '${eventName}' is not allowed`);
    }

    if (!eventId || typeof eventId !== 'string') {
      throw new BadRequestException('Valid eventId is required');
    }

    const userAgent = req.headers['user-agent'] || '';

    // Asynchronously dispatch CAPI tracking without blocking caller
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
      .catch(() => {});

    return { received: true };
  }
}
