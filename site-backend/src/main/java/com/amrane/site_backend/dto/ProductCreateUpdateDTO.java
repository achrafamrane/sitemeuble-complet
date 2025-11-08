package com.amrane.site_backend.dto;

import com.amrane.site_backend.entity.ConditionPaiement;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductCreateUpdateDTO {
    @NotBlank(message = "Le nom du produit est obligatoire")
    @Size(max = 200, message = "Le nom ne peut pas dépasser 200 caractères")
    private String name;
    
    @NotBlank(message = "La description est obligatoire")
    private String description;
    
    @NotNull(message = "Le prix est obligatoire")
    @DecimalMin(value = "0.0", inclusive = false, message = "Le prix doit être positif")
    private BigDecimal price;
    
    @DecimalMin(value = "0.0", message = "Le prix de remise doit être positif")
    private BigDecimal discountPrice;
    
    @DecimalMin(value = "0.0", message = "Le prix original doit être positif")
    private BigDecimal originalPrice;
    
    @NotBlank(message = "L'image principale est obligatoire")
    private String image;
    
    private List<String> images;
    
    @NotBlank(message = "La catégorie est obligatoire")
    private String category; // Category slug
    
    private Boolean inStock = true;
    
    @DecimalMin(value = "0.0", message = "La note doit être positive")
    @DecimalMax(value = "5.0", message = "La note ne peut pas dépasser 5")
    private BigDecimal rating = BigDecimal.ZERO;
    
    @Min(value = 0, message = "Le nombre d'avis ne peut pas être négatif")
    private Integer reviewCount = 0;
    
    private Boolean featured = false;
    
    private String specifications;
    private List<String> features;
    
    @Size(max = 100, message = "Les dimensions ne peuvent pas dépasser 100 caractères")
    private String dimensions;
    
    @Size(max = 100, message = "Le matériau ne peut pas dépasser 100 caractères")
    private String material;
    
    @Size(max = 100, message = "Les portes/tiroirs ne peuvent pas dépasser 100 caractères")
    private String doorsDrawers;
    
    @Size(max = 100, message = "Le type d'armoire ne peut pas dépasser 100 caractères")
    private String wardrobeType;
    
    @Size(max = 200, message = "Les options supplémentaires ne peuvent pas dépasser 200 caractères")
    private String additionalOptions;
    
    @Size(max = 50, message = "Le style ne peut pas dépasser 50 caractères")
    private String style;
    
    @Size(max = 200, message = "Le rangement ne peut pas dépasser 200 caractères")
    private String storage;
    
    @Size(max = 100, message = "L'usage idéal ne peut pas dépasser 100 caractères")
    private String idealUse;
    
    private ConditionPaiement conditionPaiement = ConditionPaiement.APRES_LIVRAISON;
    
    private Boolean active = true;
    
    private Long deliveryCompanyId; // Delivery company ID (nullable)
}

