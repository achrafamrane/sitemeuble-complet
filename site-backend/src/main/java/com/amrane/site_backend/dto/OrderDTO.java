package com.amrane.site_backend.dto;

import com.amrane.site_backend.entity.Order;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderDTO {
    private Long id;
    private String orderNumber;
    private List<OrderItemDTO> items;
    private BigDecimal total;
    private BigDecimal shippingCost;
    private Order.OrderStatus status;
    private LocalDateTime createdAt;
    private OrderAddressDTO address;
}

