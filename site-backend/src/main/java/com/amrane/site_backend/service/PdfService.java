package com.amrane.site_backend.service;

import com.amrane.site_backend.entity.Order;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.kernel.pdf.PdfPage;
import com.itextpdf.kernel.pdf.canvas.PdfCanvas;
import com.itextpdf.kernel.colors.ColorConstants;
import com.itextpdf.kernel.geom.Rectangle;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.element.Cell;
import com.itextpdf.layout.properties.TextAlignment;
import com.itextpdf.layout.properties.UnitValue;
import com.itextpdf.kernel.font.PdfFont;
import com.itextpdf.kernel.font.PdfFontFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class PdfService {
    
    @Value("${company.name:Amrane Meuble}")
    private String companyName;
    
    @Value("${company.watermark:AMRANE MEUBLE}")
    private String watermarkText;
    
    public byte[] generateOrdersPdf(List<Order> orders, String searchType, String searchValue) {
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        
        try {
            PdfWriter writer = new PdfWriter(outputStream);
            PdfDocument pdf = new PdfDocument(writer);
            Document document = new Document(pdf);
            
            // Add title
            Paragraph title = new Paragraph("Liste des Commandes - " + companyName)
                    .setTextAlignment(TextAlignment.CENTER)
                    .setFontSize(18)
                    .setBold();
            document.add(title);
            
            // Add search info
            if (searchType != null && searchValue != null) {
                String searchInfo = String.format("Recherche par %s: %s", 
                    searchType.equals("email") ? "Email" : "Téléphone", searchValue);
                Paragraph searchParagraph = new Paragraph(searchInfo)
                        .setTextAlignment(TextAlignment.CENTER)
                        .setFontSize(12)
                        .setItalic();
                document.add(searchParagraph);
            }
            
            // Add generation date
            String currentDate = java.time.LocalDateTime.now()
                    .format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm"));
            Paragraph dateParagraph = new Paragraph("Généré le: " + currentDate)
                    .setTextAlignment(TextAlignment.CENTER)
                    .setFontSize(10);
            document.add(dateParagraph);
            
            // Add space
            document.add(new Paragraph("\n"));
            
            if (orders.isEmpty()) {
                Paragraph noOrders = new Paragraph("Aucune commande trouvée")
                        .setTextAlignment(TextAlignment.CENTER)
                        .setFontSize(14);
                document.add(noOrders);
            } else {
                // Create table
                Table table = new Table(UnitValue.createPercentArray(new float[]{2, 3, 2, 2, 2, 2}))
                        .useAllAvailableWidth();
                
                // Add header
                addTableHeader(table);
                
                // Add order data
                for (Order order : orders) {
                    addOrderRow(table, order);
                }
                
                document.add(table);
            }
            
            // Add watermark to all pages before closing document
            addWatermarkToAllPages(pdf);
            
            document.close();
            
        } catch (Exception e) {
            throw new RuntimeException("Erreur lors de la génération du PDF", e);
        }
        
        return outputStream.toByteArray();
    }
    
    private void addTableHeader(Table table) {
        String[] headers = {"N° Commande", "Client", "Total", "Statut", "Date", "Livraison"};
        
        for (String header : headers) {
            Cell cell = new Cell()
                    .add(new Paragraph(header))
                    .setBold()
                    .setTextAlignment(TextAlignment.CENTER)
                    .setBackgroundColor(com.itextpdf.kernel.colors.ColorConstants.LIGHT_GRAY);
            table.addHeaderCell(cell);
        }
    }
    
    private void addOrderRow(Table table, Order order) {
        // Order Number
        table.addCell(new Cell().add(new Paragraph(order.getOrderNumber()))
                .setTextAlignment(TextAlignment.CENTER));
        
        // Customer Info
        String customerInfo = String.format("%s %s\n%s", 
            order.getDeliveryPrenom(), 
            order.getDeliveryNom(),
            order.getDeliveryEmail());
        table.addCell(new Cell().add(new Paragraph(customerInfo))
                .setTextAlignment(TextAlignment.LEFT));
        
        // Total
        table.addCell(new Cell().add(new Paragraph(String.format("%.2f DA", order.getTotal())))
                .setTextAlignment(TextAlignment.RIGHT));
        
        // Status
        table.addCell(new Cell().add(new Paragraph(getStatusText(order.getStatus())))
                .setTextAlignment(TextAlignment.CENTER));
        
        // Date
        String orderDate = order.getCreatedAt()
                .format(DateTimeFormatter.ofPattern("dd/MM/yyyy"));
        table.addCell(new Cell().add(new Paragraph(orderDate))
                .setTextAlignment(TextAlignment.CENTER));
        
        // Delivery Days
        table.addCell(new Cell().add(new Paragraph(order.getDeliveryDays() + " jours"))
                .setTextAlignment(TextAlignment.CENTER));
    }
    
    private String getStatusText(Order.OrderStatus status) {
        switch (status) {
            case PENDING: return "En attente";
            case CONFIRMED: return "Confirmée";
            case SHIPPED: return "Expédiée";
            case DELIVERED: return "Livrée";
            case CANCELLED: return "Annulée";
            default: return status.name();
        }
    }
    
    private void addWatermarkToAllPages(PdfDocument pdf) {
        try {
            PdfFont font = PdfFontFactory.createFont();
            
            for (int i = 1; i <= pdf.getNumberOfPages(); i++) {
                PdfPage page = pdf.getPage(i);
                Rectangle pageSize = page.getPageSize();
                
                // Create canvas for watermark
                PdfCanvas canvas = new PdfCanvas(page);
                
                // Save graphics state
                canvas.saveState();
                
                // Set color (light gray)
                canvas.setFillColor(ColorConstants.LIGHT_GRAY);
                
                // Set font size and position
                canvas.beginText()
                      .setFontAndSize(font, 48);
                
                // Calculate position for perfectly centered watermark
                float textWidth = font.getWidth(watermarkText, 48); // Calculate actual text width
                float x = (pageSize.getWidth() - textWidth) / 2; // Perfect horizontal center
                float y = pageSize.getHeight() / 2; // Center vertically
                
                // Move to position and draw watermark text
                canvas.moveText(x, y)
                      .showText(watermarkText)
                      .endText();
                
                // Restore graphics state
                canvas.restoreState();
            }
        } catch (Exception e) {
            // If watermark fails, continue without it
            System.err.println("Erreur lors de l'ajout du watermark: " + e.getMessage());
        }
    }
}
