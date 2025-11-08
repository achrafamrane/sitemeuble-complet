package com.amrane.site_backend.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PackCreateUpdateDTO {
    
    @NotBlank(message = "Le nom du pack est obligatoire")
    @Size(max = 200, message = "Le nom ne peut pas dépasser 200 caractères")
    private String name;
    
    @NotBlank(message = "La description est obligatoire")
    private String description;
    
    @NotBlank(message = "L'image est obligatoire")
    private String image;
    
    @NotNull(message = "Le prix original est obligatoire")
    @DecimalMin(value = "0.0", message = "Le prix original doit être positif")
    private BigDecimal originalPrice;
    
    @NotNull(message = "Le prix du pack est obligatoire")
    @DecimalMin(value = "0.0", message = "Le prix du pack doit être positif")
    private BigDecimal packPrice;
    
    @Size(max = 1000, message = "Les caractéristiques ne peuvent pas dépasser 1000 caractères")
    private String features;
    
    private Boolean isAvailable;
    private LocalDateTime validUntil;
    private Long deliveryCompanyId;
}

