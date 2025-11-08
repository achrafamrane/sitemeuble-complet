package com.amrane.site_backend.service;

import com.amrane.site_backend.entity.OrderItem;
import com.amrane.site_backend.entity.Order;
import com.amrane.site_backend.entity.Product;
import com.amrane.site_backend.repository.OrderItemRepository;
import com.amrane.site_backend.repository.OrderRepository;
import com.amrane.site_backend.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@Transactional
public class OrderItemService {
    
    @Autowired
    private OrderItemRepository orderItemRepository;
    
    @Autowired
    private OrderRepository orderRepository;
    
    @Autowired
    private ProductRepository productRepository;
    
    /**
     * Get all order items
     */
    public List<OrderItem> getAllOrderItems() {
        return orderItemRepository.findAll();
    }
    
    /**
     * Get order item by ID
     */
    public Optional<OrderItem> getOrderItemById(Long id) {
        return orderItemRepository.findById(id);
    }
    
    /**
     * Get all items for a specific order
     */
    public List<OrderItem> getItemsByOrderId(Long orderId) {
        return orderItemRepository.findByOrderId(orderId);
    }
    
    /**
     * Get all items for a specific order with product details
     */
    public List<OrderItem> getItemsByOrderIdWithDetails(Long orderId) {
        return orderItemRepository.findByOrderIdWithProduct(orderId);
    }
    
    /**
     * Get all order items for a specific product
     */
    public List<OrderItem> getItemsByProductId(Long productId) {
        return orderItemRepository.findByProductId(productId);
    }
    
    /**
     * Create a new order item
     */
    public OrderItem createOrderItem(OrderItem orderItem) {
        // Validate that both order and product exist
        if (orderItem.getOrder() == null || orderItem.getOrder().getId() == null) {
            throw new IllegalArgumentException("Order is required for creating an order item");
        }
        
        if (orderItem.getProduct() == null || orderItem.getProduct().getId() == null) {
            throw new IllegalArgumentException("Product is required for creating an order item");
        }
        
        Optional<Order> order = orderRepository.findById(orderItem.getOrder().getId());
        if (order.isEmpty()) {
            throw new IllegalArgumentException("Order with ID " + orderItem.getOrder().getId() + " not found");
        }
        
        Optional<Product> product = productRepository.findById(orderItem.getProduct().getId());
        if (product.isEmpty()) {
            throw new IllegalArgumentException("Product with ID " + orderItem.getProduct().getId() + " not found");
        }
        
        orderItem.setOrder(order.get());
        orderItem.setProduct(product.get());
        
        // Set unit price from product if not provided
        if (orderItem.getUnitPrice() == null) {
            orderItem.setUnitPrice(product.get().getPrice());
        }
        
        // Calculate total price
        orderItem.calculateTotalPrice();
        
        return orderItemRepository.save(orderItem);
    }
    
    /**
     * Update an existing order item
     */
    public OrderItem updateOrderItem(Long id, OrderItem orderItemDetails) {
        Optional<OrderItem> existingItem = orderItemRepository.findById(id);
        if (existingItem.isEmpty()) {
            throw new IllegalArgumentException("Order item with ID " + id + " not found");
        }
        
        OrderItem orderItem = existingItem.get();
        
        // Update quantity
        if (orderItemDetails.getQuantity() != null) {
            orderItem.setQuantity(orderItemDetails.getQuantity());
        }
        
        // Update unit price
        if (orderItemDetails.getUnitPrice() != null) {
            orderItem.setUnitPrice(orderItemDetails.getUnitPrice());
        }
        
        // Update selected color
        if (orderItemDetails.getSelectedColor() != null) {
            orderItem.setSelectedColor(orderItemDetails.getSelectedColor());
        }
        
        // Update order if provided
        if (orderItemDetails.getOrder() != null && orderItemDetails.getOrder().getId() != null) {
            Optional<Order> order = orderRepository.findById(orderItemDetails.getOrder().getId());
            if (order.isEmpty()) {
                throw new IllegalArgumentException("Order with ID " + orderItemDetails.getOrder().getId() + " not found");
            }
            orderItem.setOrder(order.get());
        }
        
        // Update product if provided
        if (orderItemDetails.getProduct() != null && orderItemDetails.getProduct().getId() != null) {
            Optional<Product> product = productRepository.findById(orderItemDetails.getProduct().getId());
            if (product.isEmpty()) {
                throw new IllegalArgumentException("Product with ID " + orderItemDetails.getProduct().getId() + " not found");
            }
            orderItem.setProduct(product.get());
        }
        
        // Recalculate total price
        orderItem.calculateTotalPrice();
        
        return orderItemRepository.save(orderItem);
    }
    
    /**
     * Delete an order item
     */
    public void deleteOrderItem(Long id) {
        if (!orderItemRepository.existsById(id)) {
            throw new IllegalArgumentException("Order item with ID " + id + " not found");
        }
        orderItemRepository.deleteById(id);
    }
    
    /**
     * Delete all items from an order
     */
    public void deleteAllItemsFromOrder(Long orderId) {
        List<OrderItem> orderItems = orderItemRepository.findByOrderId(orderId);
        orderItemRepository.deleteAll(orderItems);
    }
    
    /**
     * Delete a specific product from an order
     */
    public void deleteProductFromOrder(Long orderId, Long productId) {
        List<OrderItem> orderItems = orderItemRepository.findByOrderId(orderId)
                .stream()
                .filter(oi -> oi.getProduct().getId().equals(productId))
                .toList();
        
        if (orderItems.isEmpty()) {
            throw new IllegalArgumentException("Product with ID " + productId + " not found in order with ID " + orderId);
        }
        
        orderItemRepository.deleteAll(orderItems);
    }
    
    /**
     * Check if an order item exists
     */
    public boolean existsById(Long id) {
        return orderItemRepository.existsById(id);
    }
    
    /**
     * Check if a product is in an order
     */
    public boolean isProductInOrder(Long orderId, Long productId) {
        return orderItemRepository.findByOrderId(orderId)
                .stream()
                .anyMatch(oi -> oi.getProduct().getId().equals(productId));
    }
    
    /**
     * Get count of items in an order
     */
    public long getItemCountInOrder(Long orderId) {
        return orderItemRepository.findByOrderId(orderId).size();
    }
    
    /**
     * Get total quantity of a product across all orders
     */
    public long getTotalQuantityForProduct(Long productId) {
        return orderItemRepository.findByProductId(productId)
                .stream()
                .mapToLong(OrderItem::getQuantity)
                .sum();
    }
    
    /**
     * Get total value of items in an order
     */
    public BigDecimal getTotalValueForOrder(Long orderId) {
        return orderItemRepository.findByOrderId(orderId)
                .stream()
                .map(OrderItem::getTotalPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
    
    /**
     * Get total value of a product across all orders
     */
    public BigDecimal getTotalValueForProduct(Long productId) {
        return orderItemRepository.findByProductId(productId)
                .stream()
                .map(OrderItem::getTotalPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
    
    /**
     * Update quantity of an order item
     */
    public OrderItem updateQuantity(Long id, Integer quantity) {
        Optional<OrderItem> orderItem = orderItemRepository.findById(id);
        if (orderItem.isEmpty()) {
            throw new IllegalArgumentException("Order item with ID " + id + " not found");
        }
        
        OrderItem item = orderItem.get();
        item.setQuantity(quantity);
        item.calculateTotalPrice();
        
        return orderItemRepository.save(item);
    }
    
    /**
     * Update unit price of an order item
     */
    public OrderItem updateUnitPrice(Long id, BigDecimal unitPrice) {
        Optional<OrderItem> orderItem = orderItemRepository.findById(id);
        if (orderItem.isEmpty()) {
            throw new IllegalArgumentException("Order item with ID " + id + " not found");
        }
        
        OrderItem item = orderItem.get();
        item.setUnitPrice(unitPrice);
        item.calculateTotalPrice();
        
        return orderItemRepository.save(item);
    }
    
    /**
     * Get top selling products
     */
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getTopSellingProducts(int limit) {
        List<Object[]> results = orderItemRepository.findTopSellingProducts(Order.OrderStatus.CONFIRMED);
        List<Map<String, Object>> topProducts = new ArrayList<>();
        
        // Limit results and convert to map
        int count = 0;
        for (Object[] result : results) {
            if (count >= limit) break;
            
            Map<String, Object> productData = new HashMap<>();
            productData.put("id", result[0]);
            productData.put("name", result[1]);
            productData.put("sales", ((Number) result[2]).longValue());
            
            topProducts.add(productData);
            count++;
        }
        
        return topProducts;
    }
    
    /**
     * Get top selling packs
     */
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getTopSellingPacks(int limit) {
        List<Object[]> results = orderItemRepository.findTopSellingPacks(Order.OrderStatus.CONFIRMED);
        List<Map<String, Object>> topPacks = new ArrayList<>();
        
        // Limit results and convert to map
        int count = 0;
        for (Object[] result : results) {
            if (count >= limit) break;
            
            Map<String, Object> packData = new HashMap<>();
            packData.put("id", result[0]);
            packData.put("name", result[1]);
            packData.put("sales", ((Number) result[2]).longValue());
            
            topPacks.add(packData);
            count++;
        }
        
        return topPacks;
    }
}
