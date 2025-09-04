package com.amrane.site_backend.dto;

import com.amrane.site_backend.entity.Promotion;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PromotionDTO {
    private Long id;
    private String title;
    private String description;
    private String image;
    private Promotion.PromotionType type;
    private BigDecimal discount;
    private String code;
    private LocalDateTime validFrom;
    private LocalDateTime validUntil;
    private Boolean isActive;
    private List<String> applicableCategories;
    private BigDecimal minOrderAmount;
}
