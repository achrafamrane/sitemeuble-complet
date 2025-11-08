package com.amrane.site_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductDTO {
    private Long id;
    private String name;
    private String description;
    private BigDecimal price;
    private BigDecimal discountPrice;
    private BigDecimal originalPrice;
    private String image;
    private List<String> images;
    private String category;
    private Boolean inStock;
    private BigDecimal rating;
    private Integer reviewCount;
    private Boolean featured;
    private List<ColorDTO> availableColors;
    private String specifications;
    private List<String> features;
    private String dimensions;
    private String material;
    private String doorsDrawers;
    private String wardrobeType;
    private String additionalOptions;
    private String style;
    private String storage;
    private String idealUse;
    private String conditionPaiement;
    private Boolean active;
    private String deliveryCompany;
    private Long deliveryCompanyId;
    
    // Promotion fields
    private Boolean hasPromotion;
    private String promotionType; // PERCENTAGE or FIXED_AMOUNT
    private BigDecimal promotionDiscount;
    private BigDecimal promotionAmount; // Calculated amount
    private BigDecimal promotionalPrice; // Price after promotion
}
