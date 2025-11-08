package com.amrane.site_backend.dto;

import com.amrane.site_backend.entity.Order;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderNotificationDTO {
    private Long id;
    private String orderNumber;
    private BigDecimal total;
    private BigDecimal shippingCost;
    private String status;
    private LocalDateTime createdAt;
    
    // Delivery information
    private String deliveryNom;
    private String deliveryPrenom;
    private String deliveryEmail;
    private String deliveryTelephone;
    private String deliveryWilaya;
    private String deliveryCommune;
    private Integer deliveryDays;
    
    // Notification metadata
    private String type; // "NEW_ORDER", "ORDER_UPDATED", etc.
    private String message;
    
    public static OrderNotificationDTO fromOrder(Order order, String type, String message) {
        OrderNotificationDTO dto = new OrderNotificationDTO();
        dto.setId(order.getId());
        dto.setOrderNumber(order.getOrderNumber());
        dto.setTotal(order.getTotal());
        dto.setShippingCost(order.getShippingCost());
        dto.setStatus(order.getStatus().name());
        dto.setCreatedAt(order.getCreatedAt());
        dto.setDeliveryNom(order.getDeliveryNom());
        dto.setDeliveryPrenom(order.getDeliveryPrenom());
        dto.setDeliveryEmail(order.getDeliveryEmail());
        dto.setDeliveryTelephone(order.getDeliveryTelephone());
        dto.setDeliveryWilaya(order.getDeliveryWilaya());
        dto.setDeliveryCommune(order.getDeliveryCommune());
        dto.setDeliveryDays(order.getDeliveryDays());
        dto.setType(type);
        dto.setMessage(message);
        return dto;
    }
}

