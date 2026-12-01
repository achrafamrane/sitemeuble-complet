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
var WhatsAppService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsAppService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../../prisma/prisma.service");
let WhatsAppService = WhatsAppService_1 = class WhatsAppService {
    constructor(configService, prisma) {
        this.configService = configService;
        this.prisma = prisma;
        this.logger = new common_1.Logger(WhatsAppService_1.name);
    }
    getApiConfig() {
        const apiToken = process.env.WHATSAPP_API_TOKEN ||
            this.configService.get('WHATSAPP_API_TOKEN', '') ||
            '';
        const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID ||
            this.configService.get('WHATSAPP_PHONE_NUMBER_ID', '') ||
            '';
        const apiVersion = process.env.WHATSAPP_API_VERSION ||
            this.configService.get('WHATSAPP_API_VERSION', 'v19.0');
        const enabled = (process.env.WHATSAPP_ENABLED ?? this.configService.get('WHATSAPP_ENABLED', 'true')) !== 'false' &&
            !!apiToken &&
            !!phoneNumberId;
        return { apiToken, phoneNumberId, apiVersion, enabled };
    }
    async getStoreInfo() {
        try {
            const activeService = await this.prisma.clientService.findFirst({
                where: { active: true },
                orderBy: { id: 'desc' },
            });
            const storePhone = activeService?.phone ||
                process.env.COMPANY_PHONE ||
                this.configService.get('COMPANY_PHONE', '') ||
                '';
            const storeName = activeService?.companyName ||
                process.env.COMPANY_NAME ||
                this.configService.get('COMPANY_NAME', 'Amrane Meuble');
            const formattedStorePhone = this.formatPhoneNumber(storePhone);
            const storeWhatsAppLink = formattedStorePhone ? `https://wa.me/${formattedStorePhone}` : null;
            return { storePhone, storeName, storeWhatsAppLink };
        }
        catch (err) {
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
    formatPhoneNumber(phone) {
        if (!phone)
            return null;
        let cleaned = phone.replace(/\D/g, '');
        if (cleaned.startsWith('0') && cleaned.length === 10) {
            cleaned = '213' + cleaned.substring(1);
        }
        else if (cleaned.startsWith('213') && cleaned.length === 12) {
        }
        else if (cleaned.startsWith('00')) {
            cleaned = cleaned.substring(2);
        }
        if (cleaned.length < 8) {
            return null;
        }
        return cleaned;
    }
    buildOrderConfirmationMessage(data, storeInfo) {
        const itemsList = data.items
            .map((item) => `• *${item.name}* (x${item.quantity}) : ${Number(item.price * item.quantity).toLocaleString('fr-FR')} DZD`)
            .join('\n');
        const contactLine = storeInfo.storeWhatsAppLink
            ? `💬 *Notre WhatsApp Service Client :*\n👉 ${storeInfo.storeWhatsAppLink}\n(Vous pouvez nous contacter directement sur ce lien pour le suivi de votre livraison)\n\n`
            : storeInfo.storePhone
                ? `📞 *Service Client :* ${storeInfo.storePhone}\n\n`
                : '';
        return (`🛋️ *Confirmation de Commande - ${storeInfo.storeName}*\n\n` +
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
            `— *${storeInfo.storeName}*`);
    }
    async sendTextMessage(to, messageText) {
        const formattedPhone = this.formatPhoneNumber(to);
        if (!formattedPhone) {
            this.logger.warn(`Could not send WhatsApp message: invalid recipient phone '${to}'`);
            return false;
        }
        const { apiToken, phoneNumberId, apiVersion, enabled } = this.getApiConfig();
        if (!enabled) {
            this.logger.debug(`[DRY RUN - WhatsApp API not configured] Message to client ${formattedPhone}:\n${messageText}`);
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
                this.logger.error(`❌ WhatsApp API Error (${response.status}): ${JSON.stringify(responseData)}`);
                return false;
            }
            this.logger.log(`✅ WhatsApp message sent to client ${formattedPhone} (ID: ${responseData?.messages?.[0]?.id})`);
            return true;
        }
        catch (error) {
            this.logger.error(`❌ Failed to send WhatsApp message to ${formattedPhone}: ${error.message}`);
            return false;
        }
    }
    async sendOrderConfirmation(order) {
        const clientPhone = order.deliveryTelephone || order.telephone;
        if (!clientPhone) {
            this.logger.warn(`Order ${order.orderNumber} has no telephone number for customer WhatsApp.`);
            return false;
        }
        const customerName = `${order.deliveryPrenom || order.prenom || ''} ${order.deliveryNom || order.nom || ''}`.trim() ||
            'Cher Client';
        const items = (order.items || []).map((item) => {
            const name = item.product?.name ||
                item.productName ||
                item.pack?.name ||
                item.packName ||
                'Article';
            const quantity = Number(item.quantity || 1);
            const price = Number(item.unitPrice || 0);
            return { name, quantity, price };
        });
        const payload = {
            to: clientPhone,
            orderNumber: order.orderNumber,
            customerName,
            items,
            shippingCost: Number(order.shippingCost || 0),
            total: Number(order.total || 0),
            wilaya: order.deliveryWilayaName || order.deliveryWilaya || '',
            address: order.deliveryAdresse || order.adresse || '',
        };
        const storeInfo = await this.getStoreInfo();
        const text = this.buildOrderConfirmationMessage(payload, storeInfo);
        return this.sendTextMessage(clientPhone, text);
    }
    async sendOrderStatusUpdate(order, newStatus) {
        const clientPhone = order.deliveryTelephone || order.telephone;
        if (!clientPhone)
            return false;
        const customerName = `${order.deliveryPrenom || order.prenom || ''} ${order.deliveryNom || order.nom || ''}`.trim() ||
            'Cher Client';
        const storeInfo = await this.getStoreInfo();
        let statusLabel = newStatus;
        let messageBody = '';
        if (newStatus === 'CONFIRMED') {
            statusLabel = 'Confirmée';
            messageBody = `Bonne nouvelle ! Votre commande *#${order.orderNumber}* a été validée et confirmée par notre équipe. Elle est en cours de préparation dans notre atelier.`;
        }
        else if (newStatus === 'SHIPPED') {
            statusLabel = 'Expédiée';
            messageBody = `Votre commande *#${order.orderNumber}* a été expédiée et est en route vers votre wilaya (${order.deliveryWilaya || ''}). Le transporteur vous contactera très bientôt.`;
        }
        else if (newStatus === 'DELIVERED') {
            statusLabel = 'Livrée';
            messageBody = `Votre commande *#${order.orderNumber}* a bien été livrée. Nous vous remercions pour votre achat et espérons que vous profiterez de vos nouveaux meubles !`;
        }
        else if (newStatus === 'CANCELLED') {
            statusLabel = 'Annulée';
            messageBody = `Votre commande *#${order.orderNumber}* a été annulée. Si vous souhaitez des renseignements, notre service client reste à votre entière disposition.`;
        }
        else {
            return false;
        }
        const contactLine = storeInfo.storeWhatsAppLink
            ? `💬 *Notre WhatsApp Service Client :*\n👉 ${storeInfo.storeWhatsAppLink}\n\n`
            : '';
        const text = `🛋️ *Mise à jour de votre commande - ${storeInfo.storeName}*\n\n` +
            `Bonjour *${customerName}*,\n\n` +
            `${messageBody}\n\n` +
            `• *N° de commande :* ${order.orderNumber}\n` +
            `• *Statut :* *${statusLabel}*\n` +
            `• *Total :* ${Number(order.total || 0).toLocaleString('fr-FR')} DZD\n\n` +
            contactLine +
            `— *${storeInfo.storeName}*`;
        return this.sendTextMessage(clientPhone, text);
    }
};
exports.WhatsAppService = WhatsAppService;
exports.WhatsAppService = WhatsAppService = WhatsAppService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        prisma_service_1.PrismaService])
], WhatsAppService);
//# sourceMappingURL=whatsapp.service.js.map