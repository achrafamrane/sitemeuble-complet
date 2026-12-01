import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';

export interface WhatsAppMessagePayload {
  to: string;
  orderNumber: string;
  customerName: string;
  items: Array<{ name: string; quantity: number; price: number }>;
  shippingCost: number;
  total: number;
  wilaya: string;
  address: string;
}

@Injectable()
export class WhatsAppService {
  private readonly logger = new Logger(WhatsAppService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  /**
   * Dynamically fetch WhatsApp API credentials from environment (always fresh at runtime)
   */
  private getApiConfig() {
    const apiToken =
      process.env.WHATSAPP_API_TOKEN ||
      this.configService.get<string>('WHATSAPP_API_TOKEN', '') ||
      '';
    const phoneNumberId =
      process.env.WHATSAPP_PHONE_NUMBER_ID ||
      this.configService.get<string>('WHATSAPP_PHONE_NUMBER_ID', '') ||
      '';
    const apiVersion =
      process.env.WHATSAPP_API_VERSION ||
      this.configService.get<string>('WHATSAPP_API_VERSION', 'v19.0');
    const enabled =
      (process.env.WHATSAPP_ENABLED ?? this.configService.get<string>('WHATSAPP_ENABLED', 'true')) !== 'false' &&
      !!apiToken &&
      !!phoneNumberId;

    return { apiToken, phoneNumberId, apiVersion, enabled };
  }

  /**
   * Dynamically fetch store info (phone & company name) from the active ClientService table
   */
  public async getStoreInfo(): Promise<{ storePhone: string; storeName: string; storeWhatsAppLink: string | null }> {
    try {
      const activeService = await this.prisma.clientService.findFirst({
        where: { active: true },
        orderBy: { id: 'desc' },
      });

      const storePhone =
        activeService?.phone ||
        process.env.COMPANY_PHONE ||
        this.configService.get<string>('COMPANY_PHONE', '') ||
        '';

      const storeName =
        activeService?.companyName ||
        process.env.COMPANY_NAME ||
        this.configService.get<string>('COMPANY_NAME', 'Amrane Meuble');

      const formattedStorePhone = this.formatPhoneNumber(storePhone);
      const storeWhatsAppLink = formattedStorePhone ? `https://wa.me/${formattedStorePhone}` : null;

      return { storePhone, storeName, storeWhatsAppLink };
    } catch (err: any) {
      this.logger.warn(`Could not load store info from ClientService: ${err.message}`);
      const fallbackPhone = process.env.COMPANY_PHONE || '';
      const fallbackFormatted = this.formatPhoneNumber(fallbackPhone);
      return {
        storePhone: fallbackPhone,
        storeName: process.env.COMPANY_NAME || 'Amrane Meuble',
        storeWhatsAppLink: fallbackFormatted ? `https://wa.me/${fallbackFormatted}` : null,
      };
    }
  }

  /**
   * Normalize phone number to international WhatsApp format (E.164 without leading '+').
   * Supports Algerian numbers (05, 06, 07 -> 2135, 2136, 2137) and international numbers.
   */
  public formatPhoneNumber(phone?: string | null): string | null {
    if (!phone) return null;

    // Remove all non-digits
    let cleaned = phone.replace(/\D/g, '');

    // Algerian local formats (0550..., 0650..., 0750...)
    if (cleaned.startsWith('0') && cleaned.length === 10) {
      cleaned = '213' + cleaned.substring(1);
    } else if (cleaned.startsWith('213') && cleaned.length === 12) {
      // already valid Algerian format
    } else if (cleaned.startsWith('00')) {
      cleaned = cleaned.substring(2);
    }

    if (cleaned.length < 8) {
      return null;
    }

    return cleaned;
  }

  /**
   * Build human-readable formatted order confirmation message
   */
  public buildOrderConfirmationMessage(
    data: WhatsAppMessagePayload,
    storeInfo: { storePhone: string; storeName: string; storeWhatsAppLink: string | null },
  ): string {
    const itemsList = data.items
      .map(
        (item) =>
          `• *${item.name}* (x${item.quantity}) : ${Number(item.price * item.quantity).toLocaleString('fr-FR')} DZD`,
      )
      .join('\n');

    const contactLine = storeInfo.storeWhatsAppLink
      ? `💬 *Notre WhatsApp Service Client :*\n👉 ${storeInfo.storeWhatsAppLink}\n(Vous pouvez nous contacter directement sur ce lien pour le suivi de votre livraison)\n\n`
      : storeInfo.storePhone
        ? `📞 *Service Client :* ${storeInfo.storePhone}\n\n`
        : '';

    return (
      `🛋️ *Confirmation de Commande - ${storeInfo.storeName}*\n\n` +
      `Bonjour *${data.customerName || 'Cher Client'}*,\n\n` +
      `Nous avons bien reçu votre commande ! Elle a été enregistrée avec succès et est en cours de préparation.\n\n` +
      `📋 *Récapitulatif de votre commande :*\n` +
      `• *N° de commande :* ${data.orderNumber}\n` +
      `• *Wilaya de livraison :* ${data.wilaya || 'Non spécifiée'}\n` +
      `• *Adresse de livraison :* ${data.address || 'Non spécifiée'}\n\n` +
      `📦 *Articles commandés :*\n` +
      `${itemsList}\n\n` +
      `🚚 *Frais de livraison :* ${Number(data.shippingCost || 0).toLocaleString('fr-FR')} DZD\n` +
      `💰 *Total à payer à la livraison :* *${Number(data.total).toLocaleString('fr-FR')} DZD*\n\n` +
      contactLine +
      `Notre équipe vous appellera très bientôt pour confirmer l'expédition.\n\n` +
      `Merci pour votre confiance !\n` +
      `— *${storeInfo.storeName}*`
    );
  }

  /**
   * Send WhatsApp text message via Meta WhatsApp Cloud API
   */
  public async sendTextMessage(to: string, messageText: string): Promise<boolean> {
    const formattedPhone = this.formatPhoneNumber(to);
    if (!formattedPhone) {
      this.logger.warn(`Could not send WhatsApp message: invalid recipient phone '${to}'`);
      return false;
    }

    const { apiToken, phoneNumberId, apiVersion, enabled } = this.getApiConfig();

    if (!enabled) {
      this.logger.debug(
        `[DRY RUN - WhatsApp API not configured] Message to client ${formattedPhone}:\n${messageText}`,
      );
      return false;
    }

    const url = `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`;

    const body = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: formattedPhone,
      type: 'text',
      text: {
        preview_url: false,
        body: messageText,
      },
    };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const responseData = await response.json();

      if (!response.ok) {
        this.logger.error(
          `❌ WhatsApp API Error (${response.status}): ${JSON.stringify(responseData)}`,
        );
        return false;
      }

      this.logger.log(
        `✅ WhatsApp message sent to client ${formattedPhone} (ID: ${responseData?.messages?.[0]?.id})`,
      );
      return true;
    } catch (error: any) {
      this.logger.error(`❌ Failed to send WhatsApp message to ${formattedPhone}: ${error.message}`);
      return false;
    }
  }

  /**
   * Send Order Confirmation message to the client's telephone
   */
  public async sendOrderConfirmation(order: any): Promise<boolean> {
    // Client WhatsApp destination is their telephone number provided during command checkout
    const clientPhone = order.deliveryTelephone || order.telephone;
    if (!clientPhone) {
      this.logger.warn(`Order ${order.orderNumber} has no telephone number for customer WhatsApp.`);
      return false;
    }

    const customerName =
      `${order.deliveryPrenom || order.prenom || ''} ${order.deliveryNom || order.nom || ''}`.trim() ||
      'Cher Client';

    const items = (order.items || []).map((item: any) => {
      const name =
        item.product?.name ||
        item.productName ||
        item.pack?.name ||
        item.packName ||
        'Article';
      const quantity = Number(item.quantity || 1);
      const price = Number(item.unitPrice || 0);
      return { name, quantity, price };
    });

    const payload: WhatsAppMessagePayload = {
      to: clientPhone,
      orderNumber: order.orderNumber,
      customerName,
      items,
      shippingCost: Number(order.shippingCost || 0),
      total: Number(order.total || 0),
      wilaya: order.deliveryWilayaName || order.deliveryWilaya || '',
      address: order.deliveryAdresse || order.adresse || '',
    };

    // Dynamically retrieve the store's phone number from Service Client table
    const storeInfo = await this.getStoreInfo();
    const text = this.buildOrderConfirmationMessage(payload, storeInfo);

    return this.sendTextMessage(clientPhone, text);
  }

  /**
   * Send order status update message (e.g. When status is confirmed by admin)
   */
  public async sendOrderStatusUpdate(order: any, newStatus: string): Promise<boolean> {
    const clientPhone = order.deliveryTelephone || order.telephone;
    if (!clientPhone) return false;

    const customerName =
      `${order.deliveryPrenom || order.prenom || ''} ${order.deliveryNom || order.nom || ''}`.trim() ||
      'Cher Client';

    const storeInfo = await this.getStoreInfo();

    let statusLabel = newStatus;
    let messageBody = '';

    if (newStatus === 'CONFIRMED') {
      statusLabel = 'Confirmée';
      messageBody = `Bonne nouvelle ! Votre commande *#${order.orderNumber}* a été validée et confirmée par notre équipe. Elle est en cours de préparation dans notre atelier.`;
    } else if (newStatus === 'SHIPPED') {
      statusLabel = 'Expédiée';
      messageBody = `Votre commande *#${order.orderNumber}* a été expédiée et est en route vers votre wilaya (${order.deliveryWilaya || ''}). Le transporteur vous contactera très bientôt.`;
    } else if (newStatus === 'DELIVERED') {
      statusLabel = 'Livrée';
      messageBody = `Votre commande *#${order.orderNumber}* a bien été livrée. Nous vous remercions pour votre achat et espérons que vous profiterez de vos nouveaux meubles !`;
    } else if (newStatus === 'CANCELLED') {
      statusLabel = 'Annulée';
      messageBody = `Votre commande *#${order.orderNumber}* a été annulée. Si vous souhaitez des renseignements, notre service client reste à votre entière disposition.`;
    } else {
      return false;
    }

    const contactLine = storeInfo.storeWhatsAppLink
      ? `💬 *Notre WhatsApp Service Client :*\n👉 ${storeInfo.storeWhatsAppLink}\n\n`
      : '';

    const text =
      `🛋️ *Mise à jour de votre commande - ${storeInfo.storeName}*\n\n` +
      `Bonjour *${customerName}*,\n\n` +
      `${messageBody}\n\n` +
      `• *N° de commande :* ${order.orderNumber}\n` +
      `• *Statut :* *${statusLabel}*\n` +
      `• *Total :* ${Number(order.total || 0).toLocaleString('fr-FR')} DZD\n\n` +
      contactLine +
      `— *${storeInfo.storeName}*`;

    return this.sendTextMessage(clientPhone, text);
  }
}
