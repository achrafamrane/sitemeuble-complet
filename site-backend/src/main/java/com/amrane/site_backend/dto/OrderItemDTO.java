package com.amrane.site_backend.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderItemDTO {
    
    private Long id;
    
    @NotNull(message = "L'ID du produit est obligatoire")
    private Long productId;
    
    @NotNull(message = "La quantité est obligatoire")
    @Min(value = 1, message = "La quantité doit être au moins 1")
    private Integer quantity;
    
    @NotNull(message = "Le prix unitaire est obligatoire")
    @DecimalMin(value = "0.0", message = "Le prix unitaire doit être positif")
    private BigDecimal unitPrice;
    
    @NotNull(message = "Le prix total est obligatoire")
    @DecimalMin(value = "0.0", message = "Le prix total doit être positif")
    private BigDecimal totalPrice;
    
    private String selectedColor;
    
    private ProductDTO product;
}