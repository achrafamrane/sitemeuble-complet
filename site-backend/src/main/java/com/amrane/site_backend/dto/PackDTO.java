package com.amrane.site_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PackDTO {
    private Long id;
    private String name;
    private String description;
    private String image;
    private List<String> products;
    private BigDecimal originalPrice;
    private BigDecimal packPrice;
    private BigDecimal savings;
    private List<String> features;
    private Boolean isAvailable;
    private LocalDateTime validUntil;
    private String deliveryCompany;
    
    // Promotion fields
    private Boolean hasPromotion;
    private String promotionType; // PERCENTAGE or FIXED_AMOUNT
    private BigDecimal promotionDiscount;
    private BigDecimal promotionAmount; // Calculated amount
    private BigDecimal promotionalPrice; // Price after promotion
}
