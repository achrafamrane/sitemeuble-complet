import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as PDFDocument from 'pdfkit';
import * as path from 'path';
import * as fs from 'fs';

@Injectable()
export class PdfService {
  private readonly companyName: string;
  private readonly fontPath: string;

  constructor(private readonly configService: ConfigService) {
    this.companyName = this.configService.get<string>('COMPANY_NAME') || 'Amrane Meuble';
    this.fontPath = path.resolve(__dirname, '../../../../fonts/Amiri-Regular.ttf');
  }

  async generateOrdersPdf(orders: any[], searchType: string, searchValue: string): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({ margin: 40, size: 'A4' });
        const buffers: Buffer[] = [];

        doc.on('data', (chunk) => buffers.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(buffers)));
        doc.on('error', (err) => reject(err));

        // Register Arabic font if available
        if (fs.existsSync(this.fontPath)) {
          doc.registerFont('Arabic', this.fontPath);
        }

        // Header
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

        // Iterate through orders
        orders.forEach((order, index) => {
          if (index > 0) {
            doc.addPage();
          }

          // Order Box Header
          doc.rect(40, doc.y, 515, 25).fill('#34495e');
          doc.fillColor('#ffffff').fontSize(11).text(
            `Commande N°: ${order.orderNumber} | Statut: ${order.status} | Date: ${new Date(order.createdAt).toLocaleDateString('fr-FR')}`,
            50,
            doc.y - 18,
          );

          doc.moveDown(1.2);
          doc.fillColor('#2c3e50').fontSize(11).text('Informations Client & Livraison:', { underline: true });
          doc.fontSize(9).fillColor('#333333');
          doc.text(`Client: ${order.deliveryNom || ''} ${order.deliveryPrenom || ''}`);
          doc.text(`Email: ${order.deliveryEmail || ''} | Téléphone: ${order.deliveryTelephone || ''}`);
          doc.text(`Adresse: ${order.deliveryAdresse || ''}, ${order.deliveryCommune || ''}, ${order.deliveryWilaya || ''}`);
          doc.text(`Délai estimé: ${order.deliveryDays || 5} jours`);
          doc.moveDown(0.8);

          // Items Table Header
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

          items.forEach((item: any) => {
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

          // Totals
          const shippingCost = Number(order.shippingCost || 0);
          const totalOrder = Number(order.total || 0);

          doc.fontSize(10).fillColor('#333333');
          doc.text(`Frais de livraison: ${shippingCost.toFixed(2)} DA`, { align: 'right' });
          doc.fontSize(12).fillColor('#27ae60').text(`Total TTC: ${totalOrder.toFixed(2)} DA`, { align: 'right' });
          doc.moveDown(1.5);
        });

        doc.end();
      } catch (err) {
        reject(err);
      }
    });
  }
}
