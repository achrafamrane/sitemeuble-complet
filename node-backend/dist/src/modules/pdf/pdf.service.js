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
var PdfService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PdfService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../../prisma/prisma.service");
const PDFDocument = require("pdfkit");
const path = require("path");
const fs = require("fs");
const arabic_helper_1 = require("./arabic-helper");
let PdfService = PdfService_1 = class PdfService {
    constructor(configService, prisma) {
        this.configService = configService;
        this.prisma = prisma;
        this.logger = new common_1.Logger(PdfService_1.name);
        this.fontPath = null;
        this.defaultCompanyName =
            this.configService.get('COMPANY_NAME') || 'Amrane Meuble';
        this.watermarkText =
            this.configService.get('COMPANY_WATERMARK') ||
                this.defaultCompanyName.toUpperCase();
        this.uploadDir =
            this.configService.get('UPLOAD_DIR') ||
                process.env.UPLOAD_DIR ||
                '';
        const possibleFontPaths = [
            path.resolve(process.cwd(), 'fonts/Amiri-Regular.ttf'),
            path.resolve(process.cwd(), 'node-backend/fonts/Amiri-Regular.ttf'),
            path.resolve(__dirname, '../../../fonts/Amiri-Regular.ttf'),
            path.resolve(__dirname, '../../../../fonts/Amiri-Regular.ttf'),
            path.resolve(__dirname, '../../fonts/Amiri-Regular.ttf'),
            path.resolve(__dirname, 'fonts/Amiri-Regular.ttf'),
        ];
        for (const p of possibleFontPaths) {
            if (fs.existsSync(p)) {
                this.fontPath = p;
                this.logger.log(`Amiri font found at: ${p}`);
                break;
            }
        }
        if (!this.fontPath) {
            this.logger.warn('Amiri font not found, falling back to default PDF fonts');
        }
    }
    async getCompanyInfo() {
        try {
            const cs = await this.prisma.clientService.findFirst({
                where: { active: true },
                orderBy: { id: 'desc' },
            });
            if (cs) {
                return {
                    name: cs.companyName?.trim() || this.defaultCompanyName,
                    address: cs.address?.trim() || '',
                    phone: cs.phone?.trim() || '',
                    email: cs.email?.trim() || '',
                    workingDays: cs.workingDays?.trim() || '',
                    workingHours: cs.workingHours?.trim() || '',
                    website: cs.websiteUrl?.trim() || '',
                    logoUrl: cs.logoUrl?.trim() || undefined,
                };
            }
        }
        catch (err) {
            this.logger.warn(`Could not load ClientService: ${err.message}`);
        }
        return {
            name: this.defaultCompanyName,
            address: '',
            phone: '',
            email: '',
        };
    }
    getStatusBadge(status) {
        const s = (status || '').toUpperCase().trim();
        switch (s) {
            case 'CONFIRMED':
            case 'CONFIRMEE':
            case 'CONFIRMÉE':
                return {
                    label: 'CONFIRMÉE',
                    bg: '#DBEAFE',
                    text: '#1E40AF',
                    border: '#BFDBFE',
                };
            case 'DELIVERED':
            case 'LIVREE':
            case 'LIVRÉE':
                return {
                    label: 'LIVRÉE',
                    bg: '#D1FAE5',
                    text: '#065F46',
                    border: '#A7F3D0',
                };
            case 'SHIPPED':
            case 'EXPEDIEE':
            case 'EXPÉDIÉE':
                return {
                    label: 'EXPÉDIÉE',
                    bg: '#E0E7FF',
                    text: '#3730A3',
                    border: '#C7D2FE',
                };
            case 'PROCESSING':
            case 'EN TRAITEMENT':
                return {
                    label: 'EN TRAITEMENT',
                    bg: '#F3E8FF',
                    text: '#6B21A8',
                    border: '#E9D5FF',
                };
            case 'CANCELLED':
            case 'ANNULEE':
            case 'ANNULÉE':
                return {
                    label: 'ANNULÉE',
                    bg: '#FFE4E6',
                    text: '#9F1239',
                    border: '#FECDD3',
                };
            case 'PENDING':
            case 'EN ATTENTE':
            default:
                return {
                    label: 'EN ATTENTE',
                    bg: '#FEF3C7',
                    text: '#92400E',
                    border: '#FDE68A',
                };
        }
    }
    formatCurrency(amount) {
        const num = Number(amount || 0);
        const parts = num.toFixed(2).split('.');
        const integerPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
        return `${integerPart},${parts[1]} DA`;
    }
    formatDate(date) {
        if (!date)
            return '-';
        try {
            const d = new Date(date);
            if (isNaN(d.getTime()))
                return String(date);
            return (d.toLocaleDateString('fr-FR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
            }) +
                ' à ' +
                d.toLocaleTimeString('fr-FR', {
                    hour: '2-digit',
                    minute: '2-digit',
                }));
        }
        catch {
            return String(date);
        }
    }
    resolveLocalImagePath(imageUrl) {
        if (!imageUrl || typeof imageUrl !== 'string')
            return null;
        let clean = imageUrl.trim();
        if (clean.includes('/uploads/')) {
            clean = clean.substring(clean.indexOf('/uploads/') + '/uploads/'.length);
        }
        else if (clean.startsWith('uploads/')) {
            clean = clean.substring('uploads/'.length);
        }
        if (this.uploadDir) {
            const diskPath = path.resolve(this.uploadDir, clean);
            if (fs.existsSync(diskPath) && fs.statSync(diskPath).isFile()) {
                return diskPath;
            }
        }
        const publicPath = path.resolve(process.cwd(), 'public', clean);
        if (fs.existsSync(publicPath) && fs.statSync(publicPath).isFile()) {
            return publicPath;
        }
        return null;
    }
    createPdfDocument() {
        const doc = new PDFDocument({
            size: 'A4',
            margin: 36,
            bufferPages: true,
            info: {
                Title: 'Document Amrane Meuble',
                Author: this.defaultCompanyName,
                Subject: 'Commandes et facturation',
            },
        });
        if (this.fontPath) {
            try {
                doc.registerFont('Amiri', this.fontPath);
            }
            catch (err) {
                this.logger.warn(`Could not register Amiri font: ${err.message}`);
            }
        }
        return doc;
    }
    renderText(doc, text, x, y, options, isBold = false) {
        const str = text || '';
        const hasArabic = (0, arabic_helper_1.isArabic)(str);
        if (hasArabic && this.fontPath) {
            doc.font('Amiri');
            if (x !== undefined && y !== undefined) {
                doc.text(str, x, y, options);
            }
            else if (options !== undefined) {
                doc.text(str, options);
            }
            else {
                doc.text(str);
            }
        }
        else {
            doc.font(isBold ? 'Helvetica-Bold' : 'Helvetica');
            if (x !== undefined && y !== undefined) {
                doc.text(str, x, y, options);
            }
            else if (options !== undefined) {
                doc.text(str, options);
            }
            else {
                doc.text(str);
            }
        }
    }
    renderHeader(doc, company, docTitle, subtitle, orderNumber, status) {
        const startY = 36;
        const pageWidth = 595.28;
        const contentWidth = pageWidth - 72;
        doc
            .rect(36, startY, contentWidth, 3)
            .fill('#D97706');
        const logoPath = this.resolveLocalImagePath(company.logoUrl);
        let logoRendered = false;
        if (logoPath) {
            try {
                doc.image(logoPath, 36, startY + 10, { fit: [110, 48] });
                logoRendered = true;
            }
            catch (e) {
                this.logger.warn(`Failed to render logo: ${e.message}`);
            }
        }
        if (!logoRendered) {
            doc.roundedRect(36, startY + 10, 48, 48, 6).fill('#1E293B');
            const initials = company.name
                .split(' ')
                .filter((w) => w.length > 0)
                .slice(0, 2)
                .map((w) => w[0].toUpperCase())
                .join('');
            doc.fillColor('#F59E0B').fontSize(18);
            this.renderText(doc, initials, 36, startY + 22, {
                width: 48,
                align: 'center',
            }, true);
        }
        const textStartX = logoRendered ? 155 : 94;
        doc.fillColor('#0F172A').fontSize(14);
        this.renderText(doc, company.name, textStartX, startY + 10, undefined, true);
        doc.fillColor('#64748B').fontSize(8);
        let contactLineY = startY + 28;
        if (company.address) {
            this.renderText(doc, company.address, textStartX, contactLineY);
            contactLineY += 11;
        }
        const contacts = [];
        if (company.phone)
            contacts.push(`Tél: ${company.phone}`);
        if (company.email)
            contacts.push(`Email: ${company.email}`);
        if (company.website)
            contacts.push(company.website);
        if (contacts.length > 0) {
            this.renderText(doc, contacts.join('  •  '), textStartX, contactLineY);
        }
        const rightBoxWidth = 220;
        const rightBoxX = 36 + contentWidth - rightBoxWidth;
        doc.fillColor('#1E293B').fontSize(15);
        this.renderText(doc, docTitle, rightBoxX, startY + 8, {
            width: rightBoxWidth,
            align: 'right',
        }, true);
        if (orderNumber) {
            doc.fillColor('#D97706').fontSize(11);
            this.renderText(doc, `N° ${orderNumber}`, rightBoxX, startY + 26, {
                width: rightBoxWidth,
                align: 'right',
            }, true);
        }
        if (subtitle) {
            doc.fillColor('#64748B').fontSize(8.5);
            this.renderText(doc, subtitle, rightBoxX, startY + 41, {
                width: rightBoxWidth,
                align: 'right',
            });
        }
        if (status) {
            const badge = this.getStatusBadge(status);
            const badgeWidth = 95;
            const badgeHeight = 18;
            const badgeX = 36 + contentWidth - badgeWidth;
            const badgeY = startY + 56;
            doc
                .roundedRect(badgeX, badgeY, badgeWidth, badgeHeight, 4)
                .fillAndStroke(badge.bg, badge.border);
            doc.fillColor(badge.text).fontSize(8.5);
            this.renderText(doc, badge.label, badgeX, badgeY + 4, {
                width: badgeWidth,
                align: 'center',
            }, true);
        }
        const bottomY = startY + 82;
        doc
            .moveTo(36, bottomY)
            .lineTo(36 + contentWidth, bottomY)
            .lineWidth(0.75)
            .strokeColor('#E2E8F0')
            .stroke();
        return bottomY + 12;
    }
    renderClientDeliveryCard(doc, order, startY) {
        const contentWidth = 523.28;
        const cardHeight = 84;
        const colWidth = (contentWidth - 14) / 2;
        doc
            .roundedRect(36, startY, contentWidth, cardHeight, 6)
            .fillAndStroke('#F8FAFC', '#E2E8F0');
        const leftX = 46;
        doc.fillColor('#D97706').fontSize(8.5);
        this.renderText(doc, 'INFORMATIONS CLIENT', leftX, startY + 8, undefined, true);
        const clientFullName = `${order.deliveryNom || ''} ${order.deliveryPrenom || ''}`.trim() || 'Client non spécifié';
        doc.fillColor('#0F172A').fontSize(10);
        this.renderText(doc, clientFullName, leftX, startY + 22, undefined, true);
        doc.fillColor('#475569').fontSize(8.5);
        let cY = startY + 37;
        if (order.deliveryTelephone) {
            this.renderText(doc, `Téléphone : ${order.deliveryTelephone}`, leftX, cY);
            cY += 13;
        }
        if (order.deliveryEmail) {
            this.renderText(doc, `Email : ${order.deliveryEmail}`, leftX, cY);
            cY += 13;
        }
        const midX = 36 + colWidth + 7;
        doc
            .moveTo(midX, startY + 8)
            .lineTo(midX, startY + cardHeight - 8)
            .lineWidth(0.5)
            .strokeColor('#E2E8F0')
            .stroke();
        const rightX = midX + 12;
        doc.fillColor('#D97706').fontSize(8.5);
        this.renderText(doc, 'LIVRAISON & DESTINATION', rightX, startY + 8, undefined, true);
        doc.fillColor('#0F172A').fontSize(9);
        const wilayaStr = order.deliveryWilayaName || order.deliveryWilaya || '-';
        const communeStr = order.deliveryCommune || '-';
        this.renderText(doc, `${communeStr}, ${wilayaStr}`, rightX, startY + 22, undefined, true);
        doc.fillColor('#475569').fontSize(8.5);
        let dY = startY + 37;
        if (order.deliveryAdresse) {
            this.renderText(doc, `Adresse : ${order.deliveryAdresse}`, rightX, dY, {
                width: colWidth - 20,
            });
            dY += 13;
        }
        const days = order.deliveryDays || 5;
        this.renderText(doc, `Délai estimé : ${days} jours ouvrables`, rightX, dY);
        return startY + cardHeight + 14;
    }
    renderItemsTable(doc, items, startY) {
        const contentWidth = 523.28;
        const headerHeight = 22;
        doc
            .roundedRect(36, startY, contentWidth, headerHeight, 4)
            .fill('#1E293B');
        doc.fillColor('#F8FAFC').fontSize(8.5);
        this.renderText(doc, 'Article / Produit', 46, startY + 6, undefined, true);
        this.renderText(doc, 'Couleur', 276, startY + 6, { width: 80, align: 'center' }, true);
        this.renderText(doc, 'Qté', 356, startY + 6, { width: 45, align: 'center' }, true);
        this.renderText(doc, 'Prix Unit.', 401, startY + 6, { width: 75, align: 'right' }, true);
        this.renderText(doc, 'Total Ligne', 476, startY + 6, { width: 75, align: 'right' }, true);
        let currentY = startY + headerHeight;
        const rowHeight = 26;
        if (!items || items.length === 0) {
            doc.rect(36, currentY, contentWidth, 30).fill('#FAFAFA');
            doc.fillColor('#94A3B8').fontSize(9);
            this.renderText(doc, 'Aucun article dans cette commande', 36, currentY + 10, {
                width: contentWidth,
                align: 'center',
            });
            return currentY + 35;
        }
        items.forEach((item, idx) => {
            if (currentY + rowHeight > 730) {
                doc.addPage();
                currentY = 40;
            }
            const isEven = idx % 2 === 0;
            doc
                .rect(36, currentY, contentWidth, rowHeight)
                .fill(isEven ? '#FFFFFF' : '#F8FAFC');
            doc
                .moveTo(36, currentY + rowHeight)
                .lineTo(36 + contentWidth, currentY + rowHeight)
                .lineWidth(0.5)
                .strokeColor('#E2E8F0')
                .stroke();
            const name = item.productName ||
                item.product?.name ||
                item.packName ||
                item.pack?.name ||
                'Article';
            const isPack = !!item.packId || !!item.pack;
            const color = item.selectedColor || '—';
            const qty = item.quantity || 1;
            const unitPrice = Number(item.unitPrice || 0);
            const lineTotal = Number(item.totalPrice || unitPrice * qty);
            doc.fillColor('#0F172A').fontSize(9);
            const maxChars = isPack ? 38 : 46;
            const displayName = name.length > maxChars ? name.substring(0, maxChars) + '…' : name;
            let nameX = 46;
            if (isPack) {
                doc
                    .roundedRect(46, currentY + 6, 32, 14, 3)
                    .fillAndStroke('#EDE9FE', '#DDD6FE');
                doc.fillColor('#6D28D9').fontSize(7);
                this.renderText(doc, 'PACK', 46, currentY + 8.5, {
                    width: 32,
                    align: 'center',
                }, true);
                nameX = 84;
            }
            doc.fillColor('#1E293B').fontSize(8.5);
            this.renderText(doc, displayName, nameX, currentY + 8, undefined, isPack);
            doc.fillColor('#475569').fontSize(8);
            this.renderText(doc, color, 276, currentY + 8, {
                width: 80,
                align: 'center',
            });
            doc.fillColor('#0F172A').fontSize(9);
            this.renderText(doc, String(qty), 356, currentY + 8, {
                width: 45,
                align: 'center',
            }, true);
            doc.fillColor('#475569').fontSize(8.5);
            this.renderText(doc, this.formatCurrency(unitPrice), 401, currentY + 8, {
                width: 75,
                align: 'right',
            });
            doc.fillColor('#0F172A').fontSize(8.5);
            this.renderText(doc, this.formatCurrency(lineTotal), 476, currentY + 8, {
                width: 75,
                align: 'right',
            }, true);
            currentY += rowHeight;
        });
        return currentY + 10;
    }
    renderOrderTotals(doc, order, startY) {
        const contentWidth = 523.28;
        const totalsWidth = 230;
        const totalsX = 36 + contentWidth - totalsWidth;
        let currentY = startY;
        if (currentY + 110 > 740) {
            doc.addPage();
            currentY = 40;
        }
        const shipping = Number(order.shippingCost || 0);
        const totalOrder = Number(order.total || 0);
        const sousTotal = Math.max(0, totalOrder - shipping);
        doc.fillColor('#64748B').fontSize(8);
        this.renderText(doc, 'Mode de règlement : Paiement comptant à la livraison (Cash On Delivery)', 36, currentY + 6);
        this.renderText(doc, 'Tous nos produits sont vérifiés et garantis selon les conditions générales.', 36, currentY + 19);
        doc
            .roundedRect(totalsX, currentY, totalsWidth, 92, 6)
            .fillAndStroke('#F8FAFC', '#E2E8F0');
        doc.fillColor('#475569').fontSize(8.5);
        this.renderText(doc, 'Sous-total articles :', totalsX + 12, currentY + 10);
        doc.fillColor('#0F172A').fontSize(8.5);
        this.renderText(doc, this.formatCurrency(sousTotal), totalsX + 120, currentY + 10, {
            width: 98,
            align: 'right',
        });
        doc.fillColor('#475569').fontSize(8.5);
        this.renderText(doc, 'Frais de livraison :', totalsX + 12, currentY + 28);
        if (shipping > 0) {
            doc.fillColor('#0F172A').fontSize(8.5);
            this.renderText(doc, this.formatCurrency(shipping), totalsX + 120, currentY + 28, {
                width: 98,
                align: 'right',
            });
        }
        else {
            doc.fillColor('#059669').fontSize(8.5);
            this.renderText(doc, 'Gratuite (0,00 DA)', totalsX + 120, currentY + 28, {
                width: 98,
                align: 'right',
            }, true);
        }
        doc
            .moveTo(totalsX + 10, currentY + 48)
            .lineTo(totalsX + totalsWidth - 10, currentY + 48)
            .lineWidth(0.5)
            .strokeColor('#CBD5E1')
            .stroke();
        doc
            .roundedRect(totalsX + 8, currentY + 54, totalsWidth - 16, 30, 4)
            .fill('#1E293B');
        doc.fillColor('#F8FAFC').fontSize(9.5);
        this.renderText(doc, 'TOTAL TTC :', totalsX + 16, currentY + 63, undefined, true);
        doc.fillColor('#F59E0B').fontSize(12);
        this.renderText(doc, this.formatCurrency(totalOrder), totalsX + 100, currentY + 61, {
            width: totalsWidth - 116,
            align: 'right',
        }, true);
        return currentY + 106;
    }
    renderExecutiveReportingOverview(doc, orders, startY, searchType, searchValue) {
        const contentWidth = 523.28;
        let currentY = startY;
        if (searchType && searchValue) {
            const typeLabel = searchType.toLowerCase() === 'email' ? 'Email' : 'Téléphone';
            doc
                .roundedRect(36, currentY, contentWidth, 24, 4)
                .fillAndStroke('#EFF6FF', '#BFDBFE');
            doc.fillColor('#1E40AF').fontSize(9);
            this.renderText(doc, `Filtré par ${typeLabel} : ${searchValue}  •  ${orders.length} commande(s) répertoriée(s)`, 46, currentY + 6, undefined, true);
            currentY += 34;
        }
        let totalRevenue = 0;
        let totalShipping = 0;
        let totalItems = 0;
        const statusCounts = {};
        orders.forEach((o) => {
            const tot = Number(o.total || 0);
            const ship = Number(o.shippingCost || 0);
            totalRevenue += tot;
            totalShipping += ship;
            const items = o.items || [];
            items.forEach((it) => {
                totalItems += Number(it.quantity || 1);
            });
            const st = (o.status || 'PENDING').toUpperCase();
            if (!statusCounts[st])
                statusCounts[st] = { count: 0, total: 0 };
            statusCounts[st].count++;
            statusCounts[st].total += tot;
        });
        const totalSousTotal = Math.max(0, totalRevenue - totalShipping);
        const cardGap = 8;
        const numCards = 4;
        const cardW = (contentWidth - cardGap * (numCards - 1)) / numCards;
        const cardH = 58;
        const kpis = [
            {
                title: 'COMMANDES',
                value: `${orders.length}`,
                color: '#1E293B',
                accent: '#D97706',
            },
            {
                title: 'ARTICLES COMMANDÉS',
                value: `${totalItems}`,
                color: '#1E293B',
                accent: '#2563EB',
            },
            {
                title: 'FRAIS LIVRAISON',
                value: this.formatCurrency(totalShipping),
                color: '#1E293B',
                accent: '#7C3AED',
            },
            {
                title: 'TOTAL GÉNÉRAL TTC',
                value: this.formatCurrency(totalRevenue),
                color: '#1E293B',
                accent: '#059669',
                highlight: true,
            },
        ];
        kpis.forEach((kpi, idx) => {
            const kX = 36 + idx * (cardW + cardGap);
            doc
                .roundedRect(kX, currentY, cardW, cardH, 5)
                .fillAndStroke(kpi.highlight ? '#0F172A' : '#F8FAFC', '#E2E8F0');
            doc
                .rect(kX, currentY, cardW, 2.5)
                .fill(kpi.accent);
            doc
                .fillColor(kpi.highlight ? '#94A3B8' : '#64748B')
                .fontSize(7.5);
            this.renderText(doc, kpi.title, kX + 8, currentY + 10, {
                width: cardW - 16,
            }, true);
            doc
                .fillColor(kpi.highlight ? '#F59E0B' : '#0F172A')
                .fontSize(kpi.value.length > 12 ? 9.5 : 12);
            this.renderText(doc, kpi.value, kX + 8, currentY + 28, {
                width: cardW - 16,
            }, true);
        });
        currentY += cardH + 16;
        doc.fillColor('#1E293B').fontSize(10);
        this.renderText(doc, 'RÉPARTITION PAR STATUT', 36, currentY, undefined, true);
        currentY += 15;
        const statusEntries = Object.entries(statusCounts);
        if (statusEntries.length > 0) {
            const pillGap = 8;
            const pillW = Math.min(160, (contentWidth - pillGap * (statusEntries.length - 1)) /
                statusEntries.length);
            statusEntries.forEach(([st, stat], i) => {
                const badge = this.getStatusBadge(st);
                const pX = 36 + i * (pillW + pillGap);
                doc
                    .roundedRect(pX, currentY, pillW, 36, 4)
                    .fillAndStroke(badge.bg, badge.border);
                doc.fillColor(badge.text).fontSize(8);
                this.renderText(doc, `${badge.label} (${stat.count})`, pX + 6, currentY + 6, { width: pillW - 12 }, true);
                doc.fillColor('#1E293B').fontSize(8.5);
                this.renderText(doc, this.formatCurrency(stat.total), pX + 6, currentY + 20, { width: pillW - 12 }, true);
            });
            currentY += 46;
        }
        doc.fillColor('#1E293B').fontSize(10);
        this.renderText(doc, 'SYNTHÈSE DES COMMANDES DU RAPPORT', 36, currentY, undefined, true);
        currentY += 15;
        const tableH = 20;
        doc
            .roundedRect(36, currentY, contentWidth, tableH, 4)
            .fill('#334155');
        doc.fillColor('#FFFFFF').fontSize(8);
        this.renderText(doc, 'N° Commande', 44, currentY + 5, { width: 85 }, true);
        this.renderText(doc, 'Date', 130, currentY + 5, { width: 95 }, true);
        this.renderText(doc, 'Client', 230, currentY + 5, { width: 110 }, true);
        this.renderText(doc, 'Wilaya', 345, currentY + 5, { width: 75 }, true);
        this.renderText(doc, 'Statut', 425, currentY + 5, { width: 60, align: 'center' }, true);
        this.renderText(doc, 'Montant', 490, currentY + 5, { width: 65, align: 'right' }, true);
        currentY += tableH;
        orders.forEach((o, index) => {
            if (currentY + 22 > 730) {
                doc.addPage();
                currentY = 40;
            }
            const isOdd = index % 2 === 1;
            doc
                .rect(36, currentY, contentWidth, 20)
                .fill(isOdd ? '#F8FAFC' : '#FFFFFF');
            doc
                .moveTo(36, currentY + 20)
                .lineTo(36 + contentWidth, currentY + 20)
                .lineWidth(0.5)
                .strokeColor('#E2E8F0')
                .stroke();
            const badge = this.getStatusBadge(o.status);
            const clientName = `${o.deliveryNom || ''} ${o.deliveryPrenom || ''}`.trim() || '-';
            const wilaya = o.deliveryWilayaName || o.deliveryWilaya || '-';
            doc.fillColor('#0F172A').fontSize(8);
            this.renderText(doc, o.orderNumber || '-', 44, currentY + 5, { width: 85 }, true);
            doc.fillColor('#475569').fontSize(7.5);
            this.renderText(doc, this.formatDate(o.createdAt), 130, currentY + 5, { width: 95 });
            doc.fillColor('#1E293B').fontSize(7.5);
            this.renderText(doc, clientName.length > 20 ? clientName.substring(0, 19) + '…' : clientName, 230, currentY + 5, { width: 110 });
            this.renderText(doc, wilaya.length > 14 ? wilaya.substring(0, 13) + '…' : wilaya, 345, currentY + 5, { width: 75 });
            doc
                .roundedRect(425, currentY + 3.5, 55, 13, 2.5)
                .fillAndStroke(badge.bg, badge.border);
            doc.fillColor(badge.text).fontSize(6.5);
            this.renderText(doc, badge.label, 425, currentY + 5.5, {
                width: 55,
                align: 'center',
            }, true);
            doc.fillColor('#0F172A').fontSize(8);
            this.renderText(doc, this.formatCurrency(o.total), 485, currentY + 5, {
                width: 70,
                align: 'right',
            }, true);
            currentY += 20;
        });
        doc
            .roundedRect(36, currentY + 4, contentWidth, 24, 4)
            .fill('#0F172A');
        doc.fillColor('#F8FAFC').fontSize(9);
        this.renderText(doc, `TOTAL CUMULÉ (${orders.length} COMMANDES) :`, 46, currentY + 10, undefined, true);
        doc.fillColor('#F59E0B').fontSize(10.5);
        this.renderText(doc, this.formatCurrency(totalRevenue), 36, currentY + 9, {
            width: contentWidth - 14,
            align: 'right',
        }, true);
        return currentY + 36;
    }
    finalizeAllPages(doc, company, docTitle) {
        const range = doc.bufferedPageRange();
        const totalPages = range.count;
        const pageWidth = 595.28;
        const pageHeight = 841.89;
        const contentWidth = pageWidth - 72;
        for (let i = range.start; i < range.start + totalPages; i++) {
            doc.switchToPage(i);
            const originalBottomMargin = doc.page.margins.bottom;
            doc.page.margins.bottom = 0;
            doc.save();
            doc.fillColor('#CBD5E1').fillOpacity(0.08);
            doc.fontSize(44);
            doc.rotate(-30, { origin: [pageWidth / 2, pageHeight / 2] });
            this.renderText(doc, this.watermarkText, 50, pageHeight / 2 - 20, {
                width: pageWidth - 100,
                align: 'center',
                lineBreak: false,
            }, true);
            doc.restore();
            const footerY = pageHeight - 34;
            doc
                .moveTo(36, footerY - 8)
                .lineTo(36 + contentWidth, footerY - 8)
                .lineWidth(0.5)
                .strokeColor('#E2E8F0')
                .stroke();
            doc.fillColor('#64748B').fontSize(7.5);
            const companyLine = `${company.name}${company.phone ? ` • Tél : ${company.phone}` : ''}${company.email ? ` • ${company.email}` : ''}`;
            this.renderText(doc, companyLine, 36, footerY, {
                width: 320,
                lineBreak: false,
            });
            const pageNumberText = `Page ${i + 1} sur ${totalPages}`;
            doc.fillColor('#475569').fontSize(8);
            this.renderText(doc, pageNumberText, 36 + contentWidth - 120, footerY, {
                width: 120,
                align: 'right',
                lineBreak: false,
            }, true);
            doc.page.margins.bottom = originalBottomMargin;
        }
    }
    async generateOrderPdf(order) {
        const company = await this.getCompanyInfo();
        return new Promise((resolve, reject) => {
            try {
                const doc = this.createPdfDocument();
                const buffers = [];
                doc.on('data', (chunk) => buffers.push(chunk));
                doc.on('end', () => resolve(Buffer.concat(buffers)));
                doc.on('error', (err) => reject(err));
                const orderDateStr = this.formatDate(order.createdAt);
                let currentY = this.renderHeader(doc, company, 'BON DE COMMANDE', `Émis le : ${orderDateStr}`, order.orderNumber, order.status);
                currentY = this.renderClientDeliveryCard(doc, order, currentY);
                doc.fillColor('#1E293B').fontSize(10.5);
                this.renderText(doc, 'DÉTAILS DES ARTICLES COMMANDÉS', 36, currentY, undefined, true);
                currentY += 16;
                currentY = this.renderItemsTable(doc, order.items || [], currentY);
                this.renderOrderTotals(doc, order, currentY);
                this.finalizeAllPages(doc, company, 'BON DE COMMANDE');
                doc.end();
            }
            catch (err) {
                this.logger.error(`Error generating single order PDF: ${err.message}`, err.stack);
                reject(err);
            }
        });
    }
    async generateOrdersPdf(orders, searchType, searchValue) {
        const company = await this.getCompanyInfo();
        return new Promise((resolve, reject) => {
            try {
                const doc = this.createPdfDocument();
                const buffers = [];
                doc.on('data', (chunk) => buffers.push(chunk));
                doc.on('end', () => resolve(Buffer.concat(buffers)));
                doc.on('error', (err) => reject(err));
                const nowStr = this.formatDate(new Date());
                let currentY = this.renderHeader(doc, company, 'RAPPORT DES COMMANDES', `Généré le : ${nowStr}`, undefined, undefined);
                if (!orders || orders.length === 0) {
                    doc
                        .roundedRect(36, currentY + 30, 523.28, 60, 6)
                        .fillAndStroke('#FFF1F2', '#FECDD3');
                    doc.fillColor('#E11D48').fontSize(12);
                    this.renderText(doc, 'Aucune commande trouvée pour les critères spécifiés.', 36, currentY + 52, { width: 523.28, align: 'center' }, true);
                    this.finalizeAllPages(doc, company, 'RAPPORT DES COMMANDES');
                    doc.end();
                    return;
                }
                this.renderExecutiveReportingOverview(doc, orders, currentY, searchType, searchValue);
                orders.forEach((order, index) => {
                    doc.addPage();
                    let orderY = this.renderHeader(doc, company, `COMMANDE ${index + 1} / ${orders.length}`, `Émise le : ${this.formatDate(order.createdAt)}`, order.orderNumber, order.status);
                    orderY = this.renderClientDeliveryCard(doc, order, orderY);
                    doc.fillColor('#1E293B').fontSize(10);
                    this.renderText(doc, 'ARTICLES DE LA COMMANDE', 36, orderY, undefined, true);
                    orderY += 15;
                    orderY = this.renderItemsTable(doc, order.items || [], orderY);
                    this.renderOrderTotals(doc, order, orderY);
                });
                this.finalizeAllPages(doc, company, 'RAPPORT DES COMMANDES');
                doc.end();
            }
            catch (err) {
                this.logger.error(`Error generating orders PDF: ${err.message}`, err.stack);
                reject(err);
            }
        });
    }
};
exports.PdfService = PdfService;
exports.PdfService = PdfService = PdfService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        prisma_service_1.PrismaService])
], PdfService);
//# sourceMappingURL=pdf.service.js.map