package com.amrane.site_backend.dto;

import com.amrane.site_backend.entity.Promotion;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PromotionCreateDTO {
    
    @NotBlank(message = "Le titre est obligatoire")
    @Size(max = 200, message = "Le titre ne peut pas dépasser 200 caractères")
    private String title;
    
    @NotBlank(message = "La description est obligatoire")
    private String description;
    
    @NotBlank(message = "L'image est obligatoire")
    private String image;
    
    @NotNull(message = "Le type de promotion est obligatoire")
    private Promotion.PromotionType type;
    
    @NotNull(message = "La remise est obligatoire")
    @DecimalMin(value = "0.0", message = "La remise doit être positive")
    private BigDecimal discount;
    
    @Size(max = 20, message = "Le code ne peut pas dépasser 20 caractères")
    private String code;
    
    @NotNull(message = "La date de début est obligatoire")
    private LocalDateTime validFrom;
    
    @NotNull(message = "La date de fin est obligatoire")
    private LocalDateTime validUntil;
    
    @DecimalMin(value = "0.0", message = "Le montant minimum de commande doit être positif")
    private BigDecimal minOrderAmount;
    
    @NotNull(message = "La portée de la promotion est obligatoire")
    private Promotion.PromotionScope scope;
    
    // For SPECIFIC_CATEGORIES scope
    private List<Long> categoryIds;
    
    // For SPECIFIC_PRODUCTS scope
    private List<Long> productIds;
}
