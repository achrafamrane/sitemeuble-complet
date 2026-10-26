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
Object.defineProperty(exports, "__esModule", { value: true });
exports.PdfService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const PDFDocument = require("pdfkit");
const path = require("path");
const fs = require("fs");
let PdfService = class PdfService {
    constructor(configService) {
        this.configService = configService;
        this.companyName = this.configService.get('COMPANY_NAME') || 'Amrane Meuble';
        this.fontPath = path.resolve(__dirname, '../../../../fonts/Amiri-Regular.ttf');
    }
    async generateOrdersPdf(orders, searchType, searchValue) {
        return new Promise((resolve, reject) => {
            try {
                const doc = new PDFDocument({ margin: 40, size: 'A4' });
                const buffers = [];
                doc.on('data', (chunk) => buffers.push(chunk));
                doc.on('end', () => resolve(Buffer.concat(buffers)));
                doc.on('error', (err) => reject(err));
                if (fs.existsSync(this.fontPath)) {
                    doc.registerFont('Arabic', this.fontPath);
                }
                doc.fontSize(22).fillColor('#2c3e50').text(this.companyName, { align: 'center' });
                doc.moveDown(0.3);
                doc.fontSize(14).fillColor('#7f8c8d').text('RÉCAPITULATIF DES COMMANDES', { align: 'center' });
                doc.moveDown(0.5);
                doc.fontSize(10).fillColor('#333333').text(`Recherche par ${searchType}: ${searchValue}`, { align: 'center' });
                doc.text(`Date d'exportation: ${new Date().toLocaleDateString('fr-FR')}`, { align: 'center' });
                doc.moveDown(1.5);
                if (!orders || orders.length === 0) {
                    doc.fontSize(12).fillColor('#e74c3c').text('Aucune commande trouvée.', { align: 'center' });
                    doc.end();
                    return;
                }
                orders.forEach((order, index) => {
                    if (index > 0) {
                        doc.addPage();
                    }
                    doc.rect(40, doc.y, 515, 25).fill('#34495e');
                    doc.fillColor('#ffffff').fontSize(11).text(`Commande N°: ${order.orderNumber} | Statut: ${order.status} | Date: ${new Date(order.createdAt).toLocaleDateString('fr-FR')}`, 50, doc.y - 18);
                    doc.moveDown(1.2);
                    doc.fillColor('#2c3e50').fontSize(11).text('Informations Client & Livraison:', { underline: true });
                    doc.fontSize(9).fillColor('#333333');
                    doc.text(`Client: ${order.deliveryNom || ''} ${order.deliveryPrenom || ''}`);
                    doc.text(`Email: ${order.deliveryEmail || ''} | Téléphone: ${order.deliveryTelephone || ''}`);
                    doc.text(`Adresse: ${order.deliveryAdresse || ''}, ${order.deliveryCommune || ''}, ${order.deliveryWilaya || ''}`);
                    doc.text(`Délai estimé: ${order.deliveryDays || 5} jours`);
                    doc.moveDown(0.8);
                    const tableTop = doc.y;
                    doc.rect(40, tableTop, 515, 20).fill('#ecf0f1');
                    doc.fillColor('#2c3e50').fontSize(9);
                    doc.text('Article / Produit', 50, tableTop + 5);
                    doc.text('Couleur', 260, tableTop + 5);
                    doc.text('Qté', 350, tableTop + 5);
                    doc.text('Prix Unit.', 400, tableTop + 5);
                    doc.text('Total', 480, tableTop + 5);
                    let currentY = tableTop + 25;
                    const items = order.items || [];
                    items.forEach((item) => {
                        const name = item.product?.name || item.productName || item.pack?.name || item.packName || 'Article';
                        const color = item.selectedColor || '-';
                        const qty = item.quantity || 1;
                        const price = Number(item.unitPrice || 0).toFixed(2) + ' DA';
                        const total = Number(item.totalPrice || 0).toFixed(2) + ' DA';
                        doc.fillColor('#333333').fontSize(9);
                        doc.text(name.substring(0, 35), 50, currentY);
                        doc.text(color, 260, currentY);
                        doc.text(String(qty), 350, currentY);
                        doc.text(price, 400, currentY);
                        doc.text(total, 480, currentY);
                        currentY += 20;
                    });
                    doc.moveDown(1);
                    doc.y = currentY + 10;
                    const shippingCost = Number(order.shippingCost || 0);
                    const totalOrder = Number(order.total || 0);
                    doc.fontSize(10).fillColor('#333333');
                    doc.text(`Frais de livraison: ${shippingCost.toFixed(2)} DA`, { align: 'right' });
                    doc.fontSize(12).fillColor('#27ae60').text(`Total TTC: ${totalOrder.toFixed(2)} DA`, { align: 'right' });
                    doc.moveDown(1.5);
                });
                doc.end();
            }
            catch (err) {
                reject(err);
            }
        });
    }
};
exports.PdfService = PdfService;
exports.PdfService = PdfService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], PdfService);
//# sourceMappingURL=pdf.service.js.map