package com.amrane.site_backend.service;

import com.amrane.site_backend.entity.*;
import com.amrane.site_backend.repository.OrderRepository;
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
            Product product = productService.getProductById(item.getProduct().getId())
                    .orElseThrow(() -> new RuntimeException("Produit non trouvé avec l'ID: " + item.getProduct().getId()));
            
            item.setProduct(product);
            item.setUnitPrice(product.getPrice());
            item.setOrder(order);
            
            total = total.add(item.getTotalPrice());
        }
        
        order.setTotal(total);
        
        return orderRepository.save(order);
    }
    
    public Order updateOrderStatus(Long id, Order.OrderStatus status) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Commande non trouvée avec l'ID: " + id));
        
        order.setStatus(status);
        
        return orderRepository.save(order);
    }
    
    public Order updateOrderDeliveryDays(Long id, Integer deliveryDays) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Commande non trouvée avec l'ID: " + id));
        
        order.setDeliveryDays(deliveryDays);
        
        return orderRepository.save(order);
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
        
        return orderRepository.save(order);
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
            // Initialize each order item's product
            order.getItems().forEach(item -> {
                if (item.getProduct() != null) {
                    // Force initialization of product lazy fields if any
                    item.getProduct().getName();
                }
            });
        }
    }
    
    private String generateOrderNumber() {
        return "AM" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }
}
