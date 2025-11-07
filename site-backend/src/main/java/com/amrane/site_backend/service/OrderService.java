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
import java.util.List;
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
    
    public List<Order> getOrdersByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        return orderRepository.findByDateRange(startDate, endDate);
    }
    
    public List<Order> getOrdersByEmailAndStatus(String email, Order.OrderStatus status) {
        return orderRepository.findByEmailAndStatus(email, status);
    }
    
    public Long getOrderCountByStatus(Order.OrderStatus status) {
        return orderRepository.countByStatus(status);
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
        return savedOrder;
    }
    
    public Order updateOrderStatus(Long id, Order.OrderStatus status) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Commande non trouvée avec l'ID: " + id));
        
        order.setStatus(status);
        
        Order savedOrder = orderRepository.save(order);
        initializeLazyCollections(savedOrder);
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
