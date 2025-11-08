package com.amrane.site_backend.service;

import com.amrane.site_backend.entity.*;
import com.amrane.site_backend.repository.OrderRepository;
import com.amrane.site_backend.repository.WilayaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
@Transactional
public class OrderService {
    
    @Autowired
    private OrderRepository orderRepository;
    
    @Autowired
    private ProductService productService;
    
    @Autowired
    private PackService packService;
    
    @Autowired
    private DeliveryPriceService deliveryPriceService;
    
    @Autowired
    private WilayaRepository wilayaRepository;
    
    @Autowired
    @org.springframework.context.annotation.Lazy
    private PromotionService promotionService;
    
    @Autowired
    private NotificationService notificationService;
    
    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }
    
    public Page<Order> getAllOrders(Pageable pageable) {
        return orderRepository.findAllOrderByCreatedAtDesc(pageable);
    }
    
    public Optional<Order> getOrderById(Long id) {
        return orderRepository.findById(id);
    }
    
    public Optional<Order> getOrderByOrderNumber(String orderNumber) {
        return orderRepository.findByOrderNumber(orderNumber);
    }
    
    public List<Order> getOrdersByEmail(String email) {
        return orderRepository.findByEmail(email);
    }
    
    public Page<Order> getOrdersByEmail(String email, Pageable pageable) {
        Page<Order> result = orderRepository.findByEmailPaged(email, pageable);
        // Initialize lazy collections to avoid LazyInitializationException
        result.getContent().forEach(this::initializeLazyCollections);
        return result;
    }
    
    public Page<Order> getOrdersByPhone(String phone, Pageable pageable) {
        System.out.println("OrderService.getOrdersByPhone called with phone: " + phone);
        try {
            // Sanitize phone number to ensure it's only digits
            String sanitizedPhone = phone.replaceAll("\\D", "");
            System.out.println("Sanitized phone: " + sanitizedPhone);
            
            Page<Order> result = orderRepository.findByPhone(sanitizedPhone, pageable);
            System.out.println("Repository returned " + result.getTotalElements() + " orders");
            
            if (result.getTotalElements() == 0) {
                System.out.println("No orders found for phone: " + sanitizedPhone);
            } else {
                // Initialize lazy collections to avoid LazyInitializationException
                result.getContent().forEach(this::initializeLazyCollections);
            }
            
            return result;
        } catch (Exception e) {
            System.err.println("Error in OrderService.getOrdersByPhone: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }
    
    public Page<Order> getOrdersByStatus(Order.OrderStatus status, Pageable pageable) {
        return orderRepository.findByStatus(status, pageable);
    }
    
    public Page<Order> searchOrders(String search, Order.OrderStatus status, Pageable pageable) {
        Page<Order> result = orderRepository.searchOrders(search, status, pageable);
        // Initialize lazy collections to avoid LazyInitializationException
        result.getContent().forEach(this::initializeLazyCollections);
        return result;
    }
    
    public List<Order> getOrdersByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        return orderRepository.findByDateRange(startDate, endDate);
    }
    
    public List<Order> getOrdersByEmailAndStatus(String email, Order.OrderStatus status) {
        return orderRepository.findByEmailAndStatus(email, status);
    }
    
    public Long getOrderCountByStatus(Order.OrderStatus status) {
        return orderRepository.countByStatus(status);
    }
    
    @Transactional(readOnly = true)
    public Map<String, Object> getTodayOrdersStatistics() {
        Map<String, Object> stats = new HashMap<>();
        
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime startOfDay = now.toLocalDate().atStartOfDay();
        LocalDateTime endOfDay = startOfDay.plusDays(1);
        
        long ordersCount = orderRepository.countOrdersToday(startOfDay, endOfDay);
        BigDecimal revenue = orderRepository.sumRevenueToday(startOfDay, endOfDay);
        
        // Calculate trend: compare this month with last month
        LocalDateTime startOfThisMonth = now.toLocalDate().withDayOfMonth(1).atStartOfDay();
        LocalDateTime endOfThisMonth = startOfThisMonth.plusMonths(1);
        LocalDateTime startOfLastMonth = startOfThisMonth.minusMonths(1);
        LocalDateTime endOfLastMonth = startOfThisMonth;
        
        long ordersThisMonth = orderRepository.countOrdersThisMonth(startOfThisMonth, endOfThisMonth);
        long ordersLastMonth = orderRepository.countOrdersLastMonth(startOfLastMonth, endOfLastMonth);
        
        // Calculate trend percentage
        double trendPercentage = 0.0;
        boolean isPositive = true;
        
        if (ordersLastMonth > 0) {
            double change = ((double) (ordersThisMonth - ordersLastMonth) / ordersLastMonth) * 100;
            trendPercentage = Math.abs(change);
            isPositive = change >= 0;
        } else if (ordersThisMonth > 0) {
            // If last month had no orders but this month has orders, it's 100% increase
            trendPercentage = 100.0;
            isPositive = true;
        }
        
        stats.put("ordersCount", ordersCount);
        stats.put("revenue", revenue != null ? revenue : BigDecimal.ZERO);
        stats.put("trendPercentage", trendPercentage);
        stats.put("isPositive", isPositive);
        
        return stats;
    }
    
    @Transactional(readOnly = true)
    public Map<String, Object> getMonthOrdersStatistics() {
        Map<String, Object> stats = new HashMap<>();
        
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime startOfMonth = now.toLocalDate().withDayOfMonth(1).atStartOfDay();
        LocalDateTime endOfMonth = startOfMonth.plusMonths(1);
        LocalDateTime startOfLastMonth = startOfMonth.minusMonths(1);
        LocalDateTime endOfLastMonth = startOfMonth;
        
        // Get confirmed orders count (not total orders)
        long confirmedOrdersThisMonth = orderRepository.countConfirmedOrdersThisMonth(Order.OrderStatus.CONFIRMED, startOfMonth, endOfMonth);
        long confirmedOrdersLastMonth = orderRepository.countConfirmedOrdersLastMonth(Order.OrderStatus.CONFIRMED, startOfLastMonth, endOfLastMonth);
        
        // Get revenue from confirmed orders only
        BigDecimal revenue = orderRepository.sumConfirmedRevenueThisMonth(Order.OrderStatus.CONFIRMED, startOfMonth, endOfMonth);
        
        // Calculate trend percentage comparing confirmed orders this month vs last month
        double trendPercentage = 0.0;
        boolean isPositive = true;
        
        if (confirmedOrdersLastMonth > 0) {
            double change = ((double) (confirmedOrdersThisMonth - confirmedOrdersLastMonth) / confirmedOrdersLastMonth) * 100;
            trendPercentage = Math.abs(change);
            isPositive = change >= 0;
        } else if (confirmedOrdersThisMonth > 0) {
            // If last month had no confirmed orders but this month has, it's 100% increase
            trendPercentage = 100.0;
            isPositive = true;
        }
        
        stats.put("ordersCount", confirmedOrdersThisMonth); // Count of confirmed orders
        stats.put("revenue", revenue != null ? revenue : BigDecimal.ZERO);
        stats.put("trendPercentage", trendPercentage);
        stats.put("isPositive", isPositive);
        
        return stats;
    }
    
    @Transactional(readOnly = true)
    public Map<String, Object> getYearOrdersStatistics() {
        Map<String, Object> stats = new HashMap<>();
        
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime startOfThisYear = now.toLocalDate().withDayOfYear(1).atStartOfDay();
        LocalDateTime endOfThisYear = startOfThisYear.plusYears(1);
        LocalDateTime startOfLastYear = startOfThisYear.minusYears(1);
        LocalDateTime endOfLastYear = startOfThisYear;
        
        // Get confirmed orders count for this year and last year
        long confirmedOrdersThisYear = orderRepository.countConfirmedOrdersThisYear(Order.OrderStatus.CONFIRMED, startOfThisYear, endOfThisYear);
        long confirmedOrdersLastYear = orderRepository.countConfirmedOrdersLastYear(Order.OrderStatus.CONFIRMED, startOfLastYear, endOfLastYear);
        
        // Get revenue from confirmed orders only
        BigDecimal revenue = orderRepository.sumConfirmedRevenueThisYear(Order.OrderStatus.CONFIRMED, startOfThisYear, endOfThisYear);
        
        // Calculate trend percentage comparing confirmed orders this year vs last year
        double trendPercentage = 0.0;
        boolean isPositive = true;
        
        if (confirmedOrdersLastYear > 0) {
            double change = ((double) (confirmedOrdersThisYear - confirmedOrdersLastYear) / confirmedOrdersLastYear) * 100;
            trendPercentage = Math.abs(change);
            isPositive = change >= 0;
        } else if (confirmedOrdersThisYear > 0) {
            // If last year had no confirmed orders but this year has, it's 100% increase
            trendPercentage = 100.0;
            isPositive = true;
        }
        
        stats.put("ordersCount", confirmedOrdersThisYear); // Count of confirmed orders
        stats.put("revenue", revenue != null ? revenue : BigDecimal.ZERO);
        stats.put("trendPercentage", trendPercentage);
        stats.put("isPositive", isPositive);
        
        return stats;
    }
    
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getMonthlySales(int monthsCount) {
        List<Map<String, Object>> monthlySales = new java.util.ArrayList<>();
        
        LocalDateTime now = LocalDateTime.now();
        java.time.YearMonth currentYearMonth = java.time.YearMonth.from(now);
        
        // Get sales for the last N months
        for (int i = monthsCount - 1; i >= 0; i--) {
            java.time.YearMonth yearMonth = currentYearMonth.minusMonths(i);
            int year = yearMonth.getYear();
            int month = yearMonth.getMonthValue();
            
            BigDecimal revenue = orderRepository.sumRevenueByMonth(Order.OrderStatus.CONFIRMED, year, month);
            if (revenue == null) {
                revenue = BigDecimal.ZERO;
            }
            
            Map<String, Object> monthData = new HashMap<>();
            monthData.put("year", year);
            monthData.put("month", month);
            monthData.put("monthName", getMonthName(month));
            monthData.put("sales", revenue);
            
            monthlySales.add(monthData);
        }
        
        return monthlySales;
    }
    
    private String getMonthName(int month) {
        String[] monthNames = {
            "Jan", "Fév", "Mar", "Avr", "Mai", "Juin",
            "Juil", "Août", "Sep", "Oct", "Nov", "Déc"
        };
        return monthNames[month - 1];
    }
    
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getDeliveriesByRegion() {
        List<Map<String, Object>> deliveriesByRegion = new java.util.ArrayList<>();
        
        // Get orders count by region from repository
        List<Object[]> results = orderRepository.countOrdersByRegion();
        
        // Convert results to list of maps
        for (Object[] result : results) {
            Region region = (Region) result[0];
            Long count = (Long) result[1];
            
            Map<String, Object> regionData = new HashMap<>();
            regionData.put("region", region.getDisplayName());
            regionData.put("total", count != null ? count : 0L);
            
            deliveriesByRegion.add(regionData);
        }
        
        // If no deliveries found, return empty list with all regions initialized to 0
        if (deliveriesByRegion.isEmpty()) {
            for (Region region : Region.values()) {
                Map<String, Object> regionData = new HashMap<>();
                regionData.put("region", region.getDisplayName());
                regionData.put("total", 0L);
                deliveriesByRegion.add(regionData);
            }
        }
        
        return deliveriesByRegion;
    }
    
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getWeeklyOrdersStatistics() {
        List<Map<String, Object>> weeklyOrders = new java.util.ArrayList<>();
        
        LocalDateTime now = LocalDateTime.now();
        java.time.LocalDate today = now.toLocalDate();
        java.time.LocalDate startDate = today.minusDays(6); // Last 7 days including today
        
        System.out.println("📊 Weekly Orders Statistics - Start Date: " + startDate + ", Today: " + today);
        
        // Get orders count by day from repository (using start of day at 00:00:00)
        LocalDateTime startDateTime = startDate.atStartOfDay();
        System.out.println("📊 Query startDateTime: " + startDateTime);
        
        List<Object[]> results = orderRepository.countOrdersByDay(startDateTime);
        
        System.out.println("📊 Found " + results.size() + " days with orders in database");
        
        // Create a map of date to count for quick lookup
        Map<java.time.LocalDate, Long> ordersByDate = new HashMap<>();
        for (Object[] result : results) {
            try {
                java.time.LocalDate date = null;
                Object dateObj = result[0];
                
                // Handle different date types from PostgreSQL
                if (dateObj instanceof java.sql.Date) {
                    date = ((java.sql.Date) dateObj).toLocalDate();
                } else if (dateObj instanceof java.sql.Timestamp) {
                    date = ((java.sql.Timestamp) dateObj).toLocalDateTime().toLocalDate();
                } else if (dateObj instanceof java.util.Date) {
                    date = ((java.util.Date) dateObj).toInstant()
                        .atZone(java.time.ZoneId.systemDefault())
                        .toLocalDate();
                } else if (dateObj instanceof java.time.LocalDate) {
                    date = (java.time.LocalDate) dateObj;
                } else if (dateObj instanceof String) {
                    // PostgreSQL might return date as string
                    date = java.time.LocalDate.parse((String) dateObj);
                } else {
                    // Try to parse as string as last resort
                    String dateStr = dateObj.toString();
                    // Handle format like "2024-01-15" or "2024-01-15 00:00:00"
                    if (dateStr.contains(" ")) {
                        dateStr = dateStr.split(" ")[0];
                    }
                    date = java.time.LocalDate.parse(dateStr);
                }
                
                Long count = null;
                if (result[1] instanceof Number) {
                    count = ((Number) result[1]).longValue();
                } else {
                    count = Long.parseLong(result[1].toString());
                }
                
                ordersByDate.put(date, count != null ? count : 0L);
                System.out.println("📅 Date: " + date + " - Orders: " + count);
            } catch (Exception e) {
                // Skip invalid entries but log the error
                System.err.println("❌ Error parsing date/count - Row: [" + result[0] + ", " + result[1] + "]");
                System.err.println("   Error: " + e.getMessage());
                e.printStackTrace();
            }
        }
        
        // Also get total orders count for debugging
        long totalOrdersInRange = orderRepository.findAll().stream()
            .filter(order -> {
                if (order.getCreatedAt() == null) return false;
                java.time.LocalDate orderDate = order.getCreatedAt().toLocalDate();
                return !orderDate.isBefore(startDate) && !orderDate.isAfter(today);
            })
            .count();
        System.out.println("📊 Total orders in date range (all statuses): " + totalOrdersInRange);
        
        // Generate data for last 7 days (from 6 days ago to today)
        String[] dayNames = {"Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"};
        for (int i = 6; i >= 0; i--) {
            java.time.LocalDate date = today.minusDays(i);
            Long count = ordersByDate.getOrDefault(date, 0L);
            // Get day of week (1=Monday, 7=Sunday)
            int dayOfWeekValue = date.getDayOfWeek().getValue();
            // Convert to array index (0=Sunday, 1=Monday, ..., 6=Saturday)
            // getValue() returns 1-7 (Monday-Sunday), we need 0-6 (Sunday-Saturday)
            int dayIndex = (dayOfWeekValue == 7) ? 0 : dayOfWeekValue;
            String dayName = dayNames[dayIndex];
            
            Map<String, Object> dayData = new HashMap<>();
            dayData.put("day", dayName);
            dayData.put("orders", count);
            dayData.put("date", date.toString());
            
            weeklyOrders.add(dayData);
            System.out.println("✅ Added: " + dayName + " (" + date + ") - " + count + " orders");
        }
        
        long totalWeeklyOrders = weeklyOrders.stream()
            .mapToLong(d -> ((Number) d.get("orders")).longValue())
            .sum();
        System.out.println("📊 Total weekly orders returned: " + totalWeeklyOrders);
        
        return weeklyOrders;
    }
    
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getConfirmedOrdersByWilaya() {
        List<Map<String, Object>> ordersByWilaya = new java.util.ArrayList<>();
        
        System.out.println("📊 Getting confirmed orders by wilaya...");
        
        // Get confirmed orders count by wilaya from repository
        List<Object[]> results = orderRepository.countConfirmedOrdersByWilaya(Order.OrderStatus.CONFIRMED);
        
        System.out.println("📊 Found " + results.size() + " wilayas with confirmed orders");
        
        // Convert results to map
        for (Object[] result : results) {
            try {
                String wilayaName = (String) result[0];
                Long count = ((Number) result[1]).longValue();
                
                Map<String, Object> wilayaData = new HashMap<>();
                wilayaData.put("wilaya", wilayaName != null ? wilayaName : "Inconnu");
                wilayaData.put("count", count != null ? count : 0L);
                
                ordersByWilaya.add(wilayaData);
                System.out.println("📅 Wilaya: " + wilayaName + " - Confirmed Orders: " + count);
            } catch (Exception e) {
                System.err.println("❌ Error parsing wilaya data: " + e.getMessage());
                e.printStackTrace();
            }
        }
        
        // Sort by count descending
        ordersByWilaya.sort((a, b) -> {
            Long countA = ((Number) a.get("count")).longValue();
            Long countB = ((Number) b.get("count")).longValue();
            return countB.compareTo(countA);
        });
        
        System.out.println("📊 Total wilayas with confirmed orders: " + ordersByWilaya.size());
        
        return ordersByWilaya;
    }
    
    public Order createOrder(Order order) {
        // Générer un numéro de commande unique
        String orderNumber = generateOrderNumber();
        while (orderRepository.existsByOrderNumber(orderNumber)) {
            orderNumber = generateOrderNumber();
        }
        order.setOrderNumber(orderNumber);
        
        // Calculer le total de la commande
        BigDecimal total = BigDecimal.ZERO;
        for (OrderItem item : order.getItems()) {
            if (item.getProduct() != null) {
                // Handle product
                Product product = productService.getProductById(item.getProduct().getId())
                        .orElseThrow(() -> new RuntimeException("Produit non trouvé avec l'ID: " + item.getProduct().getId()));
                item.setProduct(product);
                
                // Calculate promotional price if there's an active promotion
                BigDecimal productPrice = product.getPrice();
                Long categoryId = product.getCategory() != null ? product.getCategory().getId() : null;
                Optional<Promotion> bestPromotion = promotionService.getBestPromotionForProduct(
                    product.getId(), categoryId, productPrice);
                
                if (bestPromotion.isPresent()) {
                    // Use promotional price
                    BigDecimal promotionalPrice = promotionService.calculatePromotionalPrice(
                        bestPromotion.get(), productPrice);
                    item.setUnitPrice(promotionalPrice);
                    System.out.println("OrderService: Product " + product.getId() + " has promotion. " +
                        "Original price: " + productPrice + ", Promotional price: " + promotionalPrice);
                } else {
                    // Use regular price or discount price if available
                    item.setUnitPrice(product.getDiscountPrice() != null && product.getDiscountPrice().compareTo(BigDecimal.ZERO) > 0 
                        ? product.getDiscountPrice() : productPrice);
                }
            } else if (item.getPack() != null) {
                // Handle pack
                Pack pack = packService.getPackById(item.getPack().getId())
                        .orElseThrow(() -> new RuntimeException("Pack non trouvé avec l'ID: " + item.getPack().getId()));
                item.setPack(pack);
                
                // Calculate promotional price if there's an active promotion
                BigDecimal packPrice = pack.getPackPrice();
                Optional<Promotion> bestPromotion = promotionService.getBestPromotionForPack(packPrice);
                
                if (bestPromotion.isPresent()) {
                    // Use promotional price
                    BigDecimal promotionalPrice = promotionService.calculatePromotionalPrice(
                        bestPromotion.get(), packPrice);
                    item.setUnitPrice(promotionalPrice);
                    System.out.println("OrderService: Pack " + pack.getId() + " has promotion. " +
                        "Original price: " + packPrice + ", Promotional price: " + promotionalPrice);
                } else {
                    // Use regular pack price
                    item.setUnitPrice(packPrice);
                }
            }
            
            item.setOrder(order);
            total = total.add(item.getTotalPrice());
        }
        
        // Calculer les frais de livraison basés sur la wilaya et les produits
        BigDecimal shippingCost = calculateShippingCost(order);
        order.setShippingCost(shippingCost);
        
        // Ajouter les frais de livraison au total
        order.setTotal(total.add(shippingCost));
        
        Order savedOrder = orderRepository.save(order);
        initializeLazyCollections(savedOrder);
        
        // Send WebSocket notification for new order (after transaction commits)
        // Use @Async or send after transaction to ensure it's sent properly
        try {
            System.out.println("🔔 Sending WebSocket notification for order: " + savedOrder.getOrderNumber());
            notificationService.notifyNewOrder(savedOrder);
            System.out.println("✅ WebSocket notification sent successfully for order: " + savedOrder.getOrderNumber());
        } catch (Exception e) {
            // Log error but don't fail the order creation
            System.err.println("❌ Error sending order notification: " + e.getMessage());
            e.printStackTrace();
        }
        
        return savedOrder;
    }
    
    public Order updateOrderStatus(Long id, Order.OrderStatus status) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Commande non trouvée avec l'ID: " + id));
        
        order.setStatus(status);
        
        Order savedOrder = orderRepository.save(order);
        initializeLazyCollections(savedOrder);
        
        // Send WebSocket notification for order status update
        try {
            notificationService.notifyOrderStatusUpdate(savedOrder);
        } catch (Exception e) {
            // Log error but don't fail the status update
            System.err.println("Error sending order status update notification: " + e.getMessage());
        }
        
        return savedOrder;
    }
    
    public Order updateOrderDeliveryDays(Long id, Integer deliveryDays) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Commande non trouvée avec l'ID: " + id));
        
        order.setDeliveryDays(deliveryDays);
        
        Order savedOrder = orderRepository.save(order);
        initializeLazyCollections(savedOrder);
        return savedOrder;
    }
    
    public Order updateOrder(Long id, Order orderDetails) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Commande non trouvée avec l'ID: " + id));
        
        // Mettre à jour les informations de livraison
        order.setDeliveryNom(orderDetails.getDeliveryNom());
        order.setDeliveryPrenom(orderDetails.getDeliveryPrenom());
        order.setDeliveryEmail(orderDetails.getDeliveryEmail());
        order.setDeliveryTelephone(orderDetails.getDeliveryTelephone());
        order.setDeliveryWilaya(orderDetails.getDeliveryWilaya());
        order.setDeliveryCommune(orderDetails.getDeliveryCommune());
        order.setDeliveryAdresse(orderDetails.getDeliveryAdresse());
        
        Order savedOrder = orderRepository.save(order);
        initializeLazyCollections(savedOrder);
        return savedOrder;
    }
    
    public void deleteOrder(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Commande non trouvée avec l'ID: " + id));
        
        orderRepository.delete(order);
    }
    
    private void initializeLazyCollections(Order order) {
        if (order != null && order.getItems() != null) {
            // Force initialization of lazy collection
            order.getItems().size();
            // Initialize each order item's product or pack
            order.getItems().forEach(item -> {
                if (item.getProduct() != null) {
                    // Force initialization of product lazy fields if any
                    item.getProduct().getName();
                }
                if (item.getPack() != null) {
                    // Force initialization of pack lazy fields if any
                    item.getPack().getName();
                }
            });
        }
    }
    
    private String generateOrderNumber() {
        return "AM" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }
    
    /**
     * Calculate shipping cost based on delivery prices for products and wilaya
     */
    private BigDecimal calculateShippingCost(Order order) {
        BigDecimal totalShippingCost = BigDecimal.ZERO;
        
        // Get wilaya from order
        String wilayaCode = order.getDeliveryWilaya();
        if (wilayaCode == null || wilayaCode.trim().isEmpty()) {
            return BigDecimal.ZERO; // No wilaya specified, no shipping cost
        }
        
        // Find wilaya entity
        Optional<Wilaya> wilayaOpt = wilayaRepository.findByCode(wilayaCode);
        if (wilayaOpt.isEmpty()) {
            return BigDecimal.ZERO; // Wilaya not found, no shipping cost
        }
        
        Wilaya wilaya = wilayaOpt.get();
        
        // Calculate shipping cost for each product or pack in the order
        for (OrderItem item : order.getItems()) {
            if (item.getProduct() != null) {
                // Handle product
                Product product = item.getProduct();
                
                // Try to find delivery price for this product and wilaya
                Optional<DeliveryPrice> deliveryPriceOpt = deliveryPriceService
                        .getDeliveryPriceForProductAndWilaya(product.getId(), wilaya.getId());
                
                if (deliveryPriceOpt.isPresent()) {
                    // Use specific wilaya delivery price
                    DeliveryPrice deliveryPrice = deliveryPriceOpt.get();
                    totalShippingCost = totalShippingCost.add(deliveryPrice.getPrice());
                } else {
                    // Try to find delivery price for this product and region
                    Optional<DeliveryPrice> regionDeliveryPriceOpt = deliveryPriceService
                            .getDeliveryPriceForProductAndRegion(product.getId(), wilaya.getRegion());
                    
                    if (regionDeliveryPriceOpt.isPresent()) {
                        // Use region-based delivery price
                        DeliveryPrice deliveryPrice = regionDeliveryPriceOpt.get();
                        totalShippingCost = totalShippingCost.add(deliveryPrice.getPrice());
                    } else {
                        // No delivery price found for this product, use default or skip
                        System.out.println("No delivery price found for product " + product.getId() + 
                                         " and wilaya " + wilaya.getCode());
                    }
                }
            } else if (item.getPack() != null) {
                // Handle pack
                Pack pack = item.getPack();
                
                // Try to find delivery price for this pack and wilaya
                Optional<DeliveryPrice> deliveryPriceOpt = deliveryPriceService
                        .getDeliveryPriceForPackAndWilaya(pack.getId(), wilaya.getId());
                
                if (deliveryPriceOpt.isPresent()) {
                    // Use specific wilaya delivery price
                    DeliveryPrice deliveryPrice = deliveryPriceOpt.get();
                    totalShippingCost = totalShippingCost.add(deliveryPrice.getPrice());
                } else {
                    // Try to find delivery price for this pack and region
                    Optional<DeliveryPrice> regionDeliveryPriceOpt = deliveryPriceService
                            .getDeliveryPriceForPackAndRegion(pack.getId(), wilaya.getRegion());
                    
                    if (regionDeliveryPriceOpt.isPresent()) {
                        // Use region-based delivery price
                        DeliveryPrice deliveryPrice = regionDeliveryPriceOpt.get();
                        totalShippingCost = totalShippingCost.add(deliveryPrice.getPrice());
                    } else {
                        // No delivery price found for this pack, use default or skip
                        System.out.println("No delivery price found for pack " + pack.getId() + 
                                         " and wilaya " + wilaya.getCode());
                    }
                }
            }
        }
        
        return totalShippingCost;
    }
}
