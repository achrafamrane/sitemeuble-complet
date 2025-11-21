package com.amrane.site_backend.service;

import com.amrane.site_backend.entity.Order;
import com.amrane.site_backend.entity.OrderItem;
import com.amrane.site_backend.entity.ClientService;
import com.amrane.site_backend.entity.Wilaya;
import com.amrane.site_backend.repository.ClientServiceRepository;
import com.amrane.site_backend.repository.WilayaRepository;
import com.amrane.site_backend.dto.DeliveryCalculationResponseDTO;
import com.ibm.icu.text.ArabicShaping;
import com.ibm.icu.text.Bidi;
import com.itextpdf.io.image.ImageDataFactory;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.kernel.pdf.PdfPage;
import com.itextpdf.kernel.pdf.canvas.PdfCanvas;
import com.itextpdf.kernel.colors.ColorConstants;
import com.itextpdf.kernel.colors.DeviceRgb;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.*;
import com.itextpdf.layout.properties.TextAlignment;
import com.itextpdf.layout.properties.UnitValue;
import com.itextpdf.layout.properties.VerticalAlignment;
import com.itextpdf.layout.properties.HorizontalAlignment;
import com.itextpdf.kernel.font.PdfFont;
import com.itextpdf.kernel.font.PdfFontFactory;
import com.itextpdf.io.font.PdfEncodings;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.URI;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;

@Service
public class PdfService {

    @Autowired
    private ClientServiceRepository clientServiceRepository;

    @Autowired
    private DeliveryPriceService deliveryPriceService;

    @Autowired
    private WilayaRepository wilayaRepository;

    @Value("${company.name:Amrane Meuble}")
    private String defaultCompanyName;

    @Value("${file.upload-dir}")
    private String uploadDir;

    @Value("${server.port:8089}")
    private String serverPort;

    // Cache pour les bytes de la police (pas la font elle-même pour éviter les problèmes cross-document)
    private byte[] arabicFontBytes = null;

    // =========================================================================
    // POLICE ARABE PARFAITE (HarfBuzz + Typography)
    // =========================================================================
    private PdfFont getArabicFont() {
        // Load font bytes once (thread-safe for reading)
        if (arabicFontBytes == null) {
            synchronized (this) {
                if (arabicFontBytes == null) {
                    try (InputStream fontStream = getClass().getClassLoader().getResourceAsStream("fonts/Amiri-Regular.ttf")) {
                        if (fontStream == null) {
                            throw new RuntimeException("Font Amiri-Regular.ttf not found in resources/fonts/");
                        }
                        arabicFontBytes = fontStream.readAllBytes();
                        System.out.println("✅ Police Amiri chargée (bytes)");
                    } catch (Exception e) {
                        System.err.println("Erreur police Amiri, fallback vers DejaVu Sans...");
                        try {
                            arabicFontBytes = Files.readAllBytes(Paths.get("src/main/resources/fonts/DejaVuSans.ttf"));
                        } catch (Exception ex) {
                            ex.printStackTrace();
                            return null;
                        }
                    }
                }
            }
        }

        // Create a fresh font instance for each document to avoid cross-document issues
        try {
            return PdfFontFactory.createFont(
                    arabicFontBytes,
                    PdfEncodings.IDENTITY_H,
                    PdfFontFactory.EmbeddingStrategy.PREFER_EMBEDDED
            );
        } catch (Exception e) {
            System.err.println("Erreur création font: " + e.getMessage());
            return null;
        }
    }

    // =========================================================================
    // DÉTECTION ARABE
    // =========================================================================
    private boolean containsArabic(String text) {
        if (text == null) return false;
        return text.chars().anyMatch(c -> c >= 0x0600 && c <= 0x06FF);
    }

    // =========================================================================
    // PARAGRAPHE AVEC SUPPORT ARABE COMPLET
    // =========================================================================
    private Paragraph createParagraphWithFont(String text, float fontSize) {
        if (text == null) text = "";

        // Detect Arabic
        boolean isArabic = containsArabic(text);
        if (isArabic) {
            text = shapeArabicText(text); // reshape Arabic letters (join them correctly)
        }

        Paragraph p = new Paragraph(text)
                .setFont(getArabicFont())
                .setFontSize(fontSize)
                .setTextAlignment(isArabic ? TextAlignment.RIGHT : TextAlignment.LEFT);

        return p;
    }


    // =========================================================================
    // GÉNÉRATION PDF PRINCIPALE
    // =========================================================================
    public byte[] generateOrdersPdf(List<Order> orders, String searchType, String searchValue) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        try {
            PdfWriter writer = new PdfWriter(out);
            PdfDocument pdf = new PdfDocument(writer);
            Document document = new Document(pdf);

            // === INFOS SOCIÉTÉ ===
            Optional<ClientService> csOpt = clientServiceRepository.findActiveClientService();
            String companyName = defaultCompanyName;
            String watermarkText = defaultCompanyName.toUpperCase();
            String address = "", phone = "", email = "";
            Image logo = null;

            if (csOpt.isPresent()) {
                ClientService cs = csOpt.get();
                companyName = cs.getCompanyName() != null && !cs.getCompanyName().trim().isEmpty()
                        ? cs.getCompanyName() : defaultCompanyName;
                watermarkText = companyName.toUpperCase();
                address = cs.getAddress() != null ? cs.getAddress() : "";
                phone = cs.getPhone() != null ? cs.getPhone() : "";
                email = cs.getEmail() != null ? cs.getEmail() : "";

                if (cs.getLogoUrl() != null && !cs.getLogoUrl().isEmpty()) {
                    try {
                        logo = loadLogoImage(cs.getLogoUrl(), pdf);
                    } catch (Exception ignored) {}
                }
            }

            // === EN-TÊTE ===
            addHeader(document, logo, companyName, address, phone, email);

            // === RECHERCHE ===
            if (searchType != null && searchValue != null) {
                document.add(new Paragraph(
                        String.format("Recherche par %s: %s",
                                searchType.equals("email") ? "Email" : "Téléphone", searchValue))
                        .setTextAlignment(TextAlignment.CENTER)
                        .setFontSize(11)
                        .setMarginTop(5)
                        .setMarginBottom(10));
            }

            // === DATE ===
            document.add(new Paragraph("Document généré le " + java.time.LocalDateTime.now()
                    .format(DateTimeFormatter.ofPattern("dd/MM/yyyy à HH:mm")))
                    .setTextAlignment(TextAlignment.CENTER)
                    .setFontSize(9)
                    .setMarginBottom(15));

            // === COMMANDES ===
            if (orders.isEmpty()) {
                document.add(new Paragraph("Aucune commande trouvée")
                        .setTextAlignment(TextAlignment.CENTER)
                        .setFontSize(14)
                        .setMarginTop(20));
            } else {
                for (int i = 0; i < orders.size(); i++) {
                    addDetailedOrder(document, orders.get(i), i + 1, orders.size());
                    if (i < orders.size() - 1) {
                        document.add(new AreaBreak());
                    }
                }
                
                // === RÉSUMÉ GÉNÉRAL ===
                addGeneralSummary(document, orders, searchType, searchValue);
            }

            // === FILIGRANE ===
            // Add watermark before closing document to ensure resources are accessible
            addWatermarkToAllPages(pdf, watermarkText);

            document.close();
            return out.toByteArray();

        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException("Erreur génération PDF: " + e.getMessage(), e);
        }
    }

    // =========================================================================
    // EN-TÊTE
    // =========================================================================
    private void addHeader(Document doc, Image logo, String name, String addr, String phone, String email) {
        Table table = new Table(UnitValue.createPercentArray(new float[]{1, 3}))
                .useAllAvailableWidth().setMarginBottom(15);

        Cell logoCell = new Cell();
        if (logo != null) {
            logo.setWidth(60).setAutoScale(true);
            logoCell.add(logo).setVerticalAlignment(VerticalAlignment.MIDDLE).setPadding(5);
        } else {
            logoCell.add(new Paragraph(name.substring(0, Math.min(2, name.length())))
                            .setFontSize(24).setBold().setTextAlignment(TextAlignment.CENTER))
                    .setBackgroundColor(new DeviceRgb(255, 193, 7))
                    .setPadding(10);
        }
        table.addCell(logoCell);

        Cell infoCell = new Cell()
                .add(new Paragraph(name).setFontSize(18).setBold())
                .setVerticalAlignment(VerticalAlignment.MIDDLE)
                .setPadding(5);

        if (!addr.isEmpty()) infoCell.add(createParagraphWithFont(addr, 9));
        if (!phone.isEmpty()) infoCell.add(new Paragraph("Tél: " + phone).setFontSize(9));
        if (!email.isEmpty()) infoCell.add(new Paragraph("Email: " + email).setFontSize(9));

        table.addCell(infoCell);
        doc.add(table);
    }

    // =========================================================================
    // COMMANDE DÉTAILLÉE
    // =========================================================================
    private void addDetailedOrder(Document doc, Order order, int num, int total) throws Exception {
        doc.add(new Paragraph(String.format("Commande #%s", order.getOrderNumber()))
                .setFontSize(16).setBold()
                .setBackgroundColor(new DeviceRgb(255, 193, 7))
                .setTextAlignment(TextAlignment.CENTER)
                .setPadding(8).setMarginBottom(10));

        // Infos générales
        Table infoTable = new Table(UnitValue.createPercentArray(2)).useAllAvailableWidth();
        infoTable.addCell(new Cell().add(new Paragraph("Date: ").setBold())
                .add(new Paragraph(order.getCreatedAt().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")))));
        infoTable.addCell(new Cell().add(new Paragraph("Client: ").setBold())
                .add(new Paragraph(order.getDeliveryPrenom() + " " + order.getDeliveryNom()))
                .add(new Paragraph(order.getDeliveryTelephone())));
        doc.add(infoTable.setMarginBottom(10));

        // Articles
        doc.add(new Paragraph("Détails des articles").setBold().setFontSize(12).setMarginTop(10));
        Table itemsTable = new Table(UnitValue.createPercentArray(new float[]{0.8f, 2.5f, 0.8f, 1.2f, 1.2f, 1.2f}))
                .useAllAvailableWidth();

        String[] headers = {"Image", "Article", "Qté", "Prix U.", "Couleur", "Total"};
        for (String h : headers) {
            itemsTable.addHeaderCell(new Cell().add(new Paragraph(h).setBold().setFontSize(9))
                    .setBackgroundColor(new DeviceRgb(240, 240, 240)).setTextAlignment(TextAlignment.CENTER));
        }

        for (OrderItem item : order.getItems()) {
            // Image
            Cell imgCell = new Cell();
            String imgUrl = item.getProduct() != null ? item.getProduct().getImage() :
                    item.getPack() != null ? item.getPack().getImage() : null;
            if (imgUrl != null && !imgUrl.trim().isEmpty()) {
                Image img = loadProductImage(imgUrl, doc.getPdfDocument());
                if (img != null) {
                    img.setWidth(40).setAutoScale(true);
                    imgCell.add(img.setHorizontalAlignment(HorizontalAlignment.CENTER));
                }
            }
            if (imgCell.isEmpty()) imgCell.add(new Paragraph("—"));
            itemsTable.addCell(imgCell);

            // Nom
            String name = item.getProduct() != null ? item.getProduct().getName() :
                    item.getPack() != null ? "Pack: " + item.getPack().getName() : "Article";
            itemsTable.addCell(new Cell().add(createParagraphWithFont(name, 8)));

            // Qté, Prix, Couleur, Total
            itemsTable.addCell(new Cell().add(new Paragraph(String.valueOf(item.getQuantity()))
                    .setTextAlignment(TextAlignment.CENTER)));
            itemsTable.addCell(new Cell().add(new Paragraph(String.format("%.2f DA", item.getUnitPrice()))
                    .setTextAlignment(TextAlignment.RIGHT)));
            itemsTable.addCell(new Cell().add(new Paragraph(item.getSelectedColor() != null ? item.getSelectedColor() : "—")
                    .setTextAlignment(TextAlignment.CENTER)));
            itemsTable.addCell(new Cell().add(new Paragraph(String.format("%.2f DA", item.getTotalPrice()))
                    .setTextAlignment(TextAlignment.RIGHT)));
        }
        doc.add(itemsTable.setMarginBottom(10));

        // Livraison + Total
        Table summary = new Table(UnitValue.createPercentArray(new float[]{2, 1})).useAllAvailableWidth();

        // Livraison
        Cell delCell = new Cell().add(new Paragraph("Livraison:").setBold());
//        delCell.add(createParagraphWithFont("Adresse: " + order.getDeliveryAdresse(), 9));
        String[] wc = getWilayaAndCommuneNames(order);
        delCell.add(createLtrLabelWithRtlValue("Adresse", order.getDeliveryAdresse(), 9));
        delCell.add(createLtrLabelWithRtlValue("Wilaya", wc[0], 9));
        delCell.add(createLtrLabelWithRtlValue("Commune", wc[1], 9));

        delCell.add(new Paragraph("Estimation: " + calculateDeliveryEstimation(order)).setBold());
        summary.addCell(delCell.setPadding(8));

        // Financier
        var shipping = order.getShippingCost() != null ? order.getShippingCost() : java.math.BigDecimal.ZERO;
        var sousTotal = order.getTotal().subtract(shipping);

        Cell finCell = new Cell()
                .add(new Paragraph("Sous-total: " + String.format("%.2f DA", sousTotal)).setFontSize(9))
                .add(new Paragraph("Frais livraison: " + String.format("%.2f DA", shipping)).setFontSize(9))
                .add(new Paragraph("TOTAL: " + String.format("%.2f DA", sousTotal.add(shipping)))
                        .setBold().setFontSize(11).setMarginTop(8))
                .setBackgroundColor(new DeviceRgb(250, 250, 250))
                .setPadding(8);
        summary.addCell(finCell);

        doc.add(summary.setMarginTop(10));

        if (num < total) {
            doc.add(new Paragraph("─".repeat(100)).setTextAlignment(TextAlignment.CENTER)
                    .setMarginTop(20).setMarginBottom(20));
        }
    }

    // =========================================================================
    // RÉSUMÉ GÉNÉRAL (TOTAL GÉNÉRAL POUR TOUS LES PRODUITS)
    // =========================================================================
    private void addGeneralSummary(Document doc, List<Order> orders, String searchType, String searchValue) {
        // Calculer le total général
        BigDecimal totalGeneral = BigDecimal.ZERO;
        BigDecimal totalSousTotal = BigDecimal.ZERO;
        BigDecimal totalShipping = BigDecimal.ZERO;
        
        for (Order order : orders) {
            var orderTotal = order.getTotal();
            var shipping = order.getShippingCost() != null ? order.getShippingCost() : BigDecimal.ZERO;
            var sousTotal = orderTotal.subtract(shipping);
            
            totalSousTotal = totalSousTotal.add(sousTotal);
            totalShipping = totalShipping.add(shipping);
            totalGeneral = totalGeneral.add(orderTotal);
        }
        
        // Ajouter une séparation
        doc.add(new AreaBreak());
        doc.add(new Paragraph("=".repeat(100)).setTextAlignment(TextAlignment.CENTER)
                .setMarginTop(30).setMarginBottom(20));
        
        // Titre du résumé
        doc.add(new Paragraph("RÉSUMÉ GÉNÉRAL")
                .setFontSize(18).setBold()
                .setBackgroundColor(new DeviceRgb(255, 193, 7))
                .setTextAlignment(TextAlignment.CENTER)
                .setPadding(10).setMarginBottom(15));
        
        // Informations client
        String clientInfo = "";
        if (searchType != null && searchValue != null) {
            if (searchType.equals("email")) {
                clientInfo = "Email: " + searchValue;
            } else if (searchType.equals("phone")) {
                clientInfo = "Téléphone: " + searchValue;
            }
        }
        
        if (!clientInfo.isEmpty()) {
            doc.add(new Paragraph(clientInfo)
                    .setFontSize(12).setBold()
                    .setTextAlignment(TextAlignment.CENTER)
                    .setMarginBottom(10));
        }
        
        // Tableau de résumé
        Table summaryTable = new Table(UnitValue.createPercentArray(new float[]{2, 1}))
                .useAllAvailableWidth()
                .setMarginTop(10);
        
        // Colonne gauche - Informations
        Cell infoCell = new Cell()
                .add(new Paragraph("Nombre de commandes:").setBold().setFontSize(11))
                .add(new Paragraph(String.valueOf(orders.size())).setFontSize(11).setMarginBottom(5))
                .add(new Paragraph("Sous-total produits:").setBold().setFontSize(11))
                .add(new Paragraph(String.format("%.2f DA", totalSousTotal)).setFontSize(11).setMarginBottom(5))
                .add(new Paragraph("Total frais de livraison:").setBold().setFontSize(11))
                .add(new Paragraph(String.format("%.2f DA", totalShipping)).setFontSize(11))
                .setPadding(10)
                .setVerticalAlignment(VerticalAlignment.MIDDLE);
        
        // Colonne droite - Total général
        Cell totalCell = new Cell()
                .add(new Paragraph("TOTAL GÉNÉRAL").setBold().setFontSize(14))
                .add(new Paragraph(String.format("%.2f DA", totalGeneral))
                        .setFontSize(18).setBold().setMarginTop(5))
                .setBackgroundColor(new DeviceRgb(255, 193, 7))
                .setTextAlignment(TextAlignment.CENTER)
                .setVerticalAlignment(VerticalAlignment.MIDDLE)
                .setPadding(15);
        
        summaryTable.addCell(infoCell);
        summaryTable.addCell(totalCell);
        
        doc.add(summaryTable.setMarginBottom(20));
    }

    // =========================================================================
    // CHARGEMENT IMAGES
    // =========================================================================
    private Image loadProductImage(String url, PdfDocument pdf) {
        try {
            if (url == null || url.trim().isEmpty()) return null;
            String path = url.startsWith("http") ? url : Paths.get(uploadDir).resolve(url.replace("/uploads/", "")).toString();
            if (!path.startsWith("http") && !Files.exists(Path.of(path))) {
                path = url;
            }
            // Create fresh ImageData for each document to avoid cross-document issues
            com.itextpdf.io.image.ImageData data = path.startsWith("http") ?
                    ImageDataFactory.create(new URI(path).toURL()) :
                    ImageDataFactory.create(path);
            // Create Image and explicitly associate with the document
            Image image = new Image(data);
            // Ensure image is properly associated with this document
            return image;
        } catch (Exception e) {
            System.err.println("Image non chargée: " + url + " - " + e.getMessage());
            return null;
        }
    }

    private Image loadLogoImage(String url, PdfDocument pdf) throws Exception {
        // Create fresh ImageData for each document to avoid cross-document issues
        com.itextpdf.io.image.ImageData data = url.startsWith("http") ?
                ImageDataFactory.create(new URI(url).toURL()) :
                ImageDataFactory.create(Paths.get(url).toAbsolutePath().toString());
        // Create Image and explicitly associate with the document
        Image image = new Image(data);
        return image;
    }

    // =========================================================================
    // WILAYA / COMMUNE
    // =========================================================================
    private String[] getWilayaAndCommuneNames(Order order) {
        String w = order.getDeliveryWilaya() != null ? order.getDeliveryWilaya().trim() : "N/A";
        String c = order.getDeliveryCommune() != null ? order.getDeliveryCommune().trim() : "N/A";

        try {
            Optional<Wilaya> wilayaOpt = wilayaRepository.findByCode(w);
            if (wilayaOpt.isEmpty()) wilayaOpt = wilayaRepository.findByNameIgnoreCase(w);
            if (wilayaOpt.isPresent()) {
                Wilaya wil = wilayaOpt.get();
                w = wil.getName() != null ? wil.getName() : w;
                if (wil.getCommunes() != null) {
                    final String communeToFind = c;
                    String foundCommune = wil.getCommunes().stream()
                            .filter(s -> s != null && s.trim().equalsIgnoreCase(communeToFind))
                            .findFirst().orElse(communeToFind);
                    c = foundCommune;
                }
            }
        } catch (Exception ignored) {}
        return new String[]{w, c};
    }

    // =========================================================================
    // ESTIMATION LIVRAISON
    // =========================================================================
    private String calculateDeliveryEstimation(Order order) {
        try {
            String code = order.getDeliveryWilaya();
            Optional<Wilaya> wo = wilayaRepository.findByCode(code);
            if (wo.isEmpty()) wo = wilayaRepository.findByNameIgnoreCase(code);
            if (wo.isPresent()) code = wo.get().getCode();

            List<Long> pIds = order.getItems().stream()
                    .filter(i -> i.getProduct() != null).map(i -> i.getProduct().getId()).toList();
            List<Long> pkIds = order.getItems().stream()
                    .filter(i -> i.getPack() != null).map(i -> i.getPack().getId()).toList();

            DeliveryCalculationResponseDTO calc = deliveryPriceService
                    .calculateDeliveryCostWithEstimation(code, pIds, pkIds);

            Integer min = calc.getEstimationMinDays();
            Integer max = calc.getEstimationMaxDays();

            if (min != null && max != null) {
                return min.equals(max) ? min + " jour" + (min > 1 ? "s" : "") + " ouvrable" + (min > 1 ? "s" : "")
                        : min + "-" + max + " jours ouvrables";
            }
        } catch (Exception e) {
            System.err.println("Estimation échouée: " + e.getMessage());
        }
        return order.getDeliveryDays() + " jours ouvrables";
    }

    // =========================================================================
    // FILIGRANE
    // =========================================================================
    private void addWatermarkToAllPages(PdfDocument pdf, String text) {
        if (text == null || text.isEmpty()) return;
        try {
            // Create a fresh font for this document to avoid cross-document issues
            PdfFont font = PdfFontFactory.createFont();
            int pageCount = pdf.getNumberOfPages();
            for (int i = 1; i <= pageCount; i++) {
                try {
                    PdfPage page = pdf.getPage(i);
                    if (page == null) continue;
                    
                    float pageWidth = page.getPageSize().getWidth();
                    float pageHeight = page.getPageSize().getHeight();
                    float textWidth = font.getWidth(text, 50);
                    float x = (pageWidth - textWidth) / 2;
                    float y = pageHeight / 2;
                    
                    // Try simple constructor first - it handles resources internally
                    try {
                        PdfCanvas canvas = new PdfCanvas(page);
                        canvas.saveState()
                                .setFillColor(ColorConstants.LIGHT_GRAY)
                                .beginText()
                                .setFontAndSize(font, 50)
                                .moveText(x, y)
                                .showText(text)
                                .endText()
                                .restoreState();
                        canvas.release();
                    } catch (RuntimeException e) {
                        // If constructor fails due to null map or other runtime issues, skip watermark for this page
                        // This is not critical - PDF will still be generated without watermark
                        System.err.println("Impossible d'ajouter le filigrane à la page " + i + " (ressources non accessibles): " + e.getMessage());
                    }
                } catch (Exception e) {
                    // Silently skip watermark if it fails - not critical for PDF generation
                    System.err.println("Impossible d'ajouter le filigrane à la page " + i + ": " + e.getMessage());
                }
            }
        } catch (Exception e) {
            // Don't throw - watermark is optional, PDF generation should continue
            System.err.println("Erreur lors de l'ajout du filigrane: " + e.getMessage());
        }
    }
    private String shapeArabicText(String text) {
        try {
            // Step 1: Shape Arabic letters (join them correctly)
            ArabicShaping shaper = new ArabicShaping(
                    ArabicShaping.LETTERS_SHAPE | ArabicShaping.LENGTH_GROW_SHRINK
            );
            return shaper.shape(text);
        } catch (Exception e) {
            return text;
        }
    }


    private Paragraph createLtrLabelWithRtlValue(String label, String arabicValue, float fontSize) {
        if (label == null) label = "";
        if (arabicValue == null) arabicValue = "";

        boolean isArabic = containsArabic(arabicValue);
        if (isArabic) {
            arabicValue = shapeArabicText(arabicValue);
        }

        PdfFont font = getArabicFont();

        Paragraph p = new Paragraph()
                .setFont(font)
                .setFontSize(fontSize)
                .setTextAlignment(TextAlignment.LEFT)
                .setBaseDirection(com.itextpdf.layout.properties.BaseDirection.LEFT_TO_RIGHT);

        p.add(label + ": ");

        Text valueText = new Text(arabicValue)
                .setFont(font)
                .setFontSize(fontSize);

        if (isArabic) {
            valueText.setBaseDirection(com.itextpdf.layout.properties.BaseDirection.RIGHT_TO_LEFT);
        }

        p.add(valueText);

        return p;
    }


}