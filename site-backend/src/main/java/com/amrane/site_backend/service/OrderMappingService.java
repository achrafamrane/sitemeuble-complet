package com.amrane.site_backend.service;

import com.amrane.site_backend.dto.OrderDTO;
import com.amrane.site_backend.dto.OrderItemDTO;
import com.amrane.site_backend.entity.Order;
import com.amrane.site_backend.entity.OrderItem;
import com.amrane.site_backend.entity.Product;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class OrderMappingService {
    
    @Autowired
    private ProductService productService;
    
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
        
        // Get product from database
        Product product = productService.getProductById(orderItemDTO.getProductId())
                .orElseThrow(() -> new RuntimeException("Produit non trouvé avec l'ID: " + orderItemDTO.getProductId()));
        
        orderItem.setProduct(product);
        orderItem.setQuantity(orderItemDTO.getQuantity());
        orderItem.setUnitPrice(orderItemDTO.getUnitPrice());
        orderItem.setTotalPrice(orderItemDTO.getTotalPrice());
        orderItem.setSelectedColor(orderItemDTO.getSelectedColor());
        
        return orderItem;
    }
}
