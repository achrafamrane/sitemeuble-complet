package com.amrane.site_backend.service;

import com.amrane.site_backend.dto.OrderDTO;
import com.amrane.site_backend.dto.OrderItemDTO;
import com.amrane.site_backend.entity.Order;
import com.amrane.site_backend.entity.OrderItem;
import com.amrane.site_backend.entity.Product;
import com.amrane.site_backend.entity.Pack;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class OrderMappingService {
    
    @Autowired
    private ProductService productService;
    
    @Autowired
    private PackService packService;
    
    public Order convertToEntity(OrderDTO orderDTO) {
        Order order = new Order();
        
        // Set basic order information
        order.setTotal(orderDTO.getTotal());
        order.setShippingCost(orderDTO.getShippingCost());
        
        // Set delivery information
        order.setDeliveryNom(orderDTO.getDeliveryNom());
        order.setDeliveryPrenom(orderDTO.getDeliveryPrenom());
        order.setDeliveryEmail(orderDTO.getDeliveryEmail());
        order.setDeliveryTelephone(orderDTO.getDeliveryTelephone());
        order.setDeliveryWilaya(orderDTO.getDeliveryWilaya());
        order.setDeliveryCommune(orderDTO.getDeliveryCommune());
        order.setDeliveryAdresse(orderDTO.getDeliveryAdresse());
        order.setDeliveryDays(orderDTO.getDeliveryDays());
        
        // Convert order items
        List<OrderItem> orderItems = orderDTO.getItems().stream()
                .map(this::convertToOrderItem)
                .collect(Collectors.toList());
        
        // Set the order relationship for each item
        for (OrderItem item : orderItems) {
            item.setOrder(order);
        }
        
        order.setItems(orderItems);
        
        return order;
    }
    
    private OrderItem convertToOrderItem(OrderItemDTO orderItemDTO) {
        OrderItem orderItem = new OrderItem();
        
        // Debug logging
        System.out.println("OrderMappingService: Converting OrderItemDTO - productId: " + orderItemDTO.getProductId() + ", packId: " + orderItemDTO.getPackId());
        
        // Validate that we have either productId or packId, but not both
        if (orderItemDTO.getProductId() != null && orderItemDTO.getPackId() != null) {
            throw new RuntimeException("Un item de commande ne peut pas avoir à la fois un produit et un pack");
        }
        
        // Handle product or pack
        if (orderItemDTO.getProductId() != null) {
            // Get product from database
            System.out.println("OrderMappingService: Processing product with ID: " + orderItemDTO.getProductId());
            Product product = productService.getProductById(orderItemDTO.getProductId())
                    .orElseThrow(() -> new RuntimeException("Produit non trouvé avec l'ID: " + orderItemDTO.getProductId()));
            orderItem.setProduct(product);
        } else if (orderItemDTO.getPackId() != null) {
            // Get pack from database
            System.out.println("OrderMappingService: Processing pack with ID: " + orderItemDTO.getPackId());
            Pack pack = packService.getPackById(orderItemDTO.getPackId())
                    .orElseThrow(() -> new RuntimeException("Pack non trouvé avec l'ID: " + orderItemDTO.getPackId()));
            orderItem.setPack(pack);
        } else {
            throw new RuntimeException("Un item de commande doit avoir soit un produit soit un pack");
        }
        
        orderItem.setQuantity(orderItemDTO.getQuantity());
        orderItem.setUnitPrice(orderItemDTO.getUnitPrice());
        orderItem.setTotalPrice(orderItemDTO.getTotalPrice());
        orderItem.setSelectedColor(orderItemDTO.getSelectedColor());
        
        System.out.println("OrderMappingService: OrderItem created successfully - has product: " + (orderItem.getProduct() != null) + ", has pack: " + (orderItem.getPack() != null));
        
        return orderItem;
    }
}
