package com.amrane.site_backend.dto;

import jakarta.validation.Valid;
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
public class OrderDTO {
    
    private Long id;
    
    private String orderNumber;
    
    @NotNull(message = "Le total est obligatoire")
    @DecimalMin(value = "0.0", message = "Le total doit être positif")
    private BigDecimal total;
    
    @DecimalMin(value = "0.0", message = "Les frais de livraison doivent être positifs")
    private BigDecimal shippingCost = BigDecimal.ZERO;
    
    private String status;
    
    private LocalDateTime createdAt;
    
    private LocalDateTime updatedAt;
    
    // Informations de livraison
    @NotBlank(message = "Le nom est obligatoire")
    @Size(max = 100, message = "Le nom ne peut pas dépasser 100 caractères")
    private String deliveryNom;
    
    @NotBlank(message = "Le prénom est obligatoire")
    @Size(max = 100, message = "Le prénom ne peut pas dépasser 100 caractères")
    private String deliveryPrenom;
    
    @NotBlank(message = "L'email est obligatoire")
    @Email(message = "L'email doit être valide")
    @Size(max = 255, message = "L'email ne peut pas dépasser 255 caractères")
    private String deliveryEmail;
    
    @NotBlank(message = "Le téléphone est obligatoire")
    @Pattern(regexp = "^[0-9]{10}$", message = "Le téléphone doit contenir 10 chiffres")
    private String deliveryTelephone;
    
    @NotBlank(message = "La wilaya est obligatoire")
    @Size(max = 100, message = "La wilaya ne peut pas dépasser 100 caractères")
    private String deliveryWilaya;
    
    @NotBlank(message = "La commune est obligatoire")
    @Size(max = 100, message = "La commune ne peut pas dépasser 100 caractères")
    private String deliveryCommune;
    
    @NotBlank(message = "L'adresse est obligatoire")
    @Size(max = 500, message = "L'adresse ne peut pas dépasser 500 caractères")
    private String deliveryAdresse;
    
    @Min(value = 1, message = "Le nombre de jours de livraison doit être au moins 1")
    @Max(value = 30, message = "Le nombre de jours de livraison ne peut pas dépasser 30")
    private Integer deliveryDays = 5; // Default 5 working days
    
    private String deliveryCompany;
    
    @Valid
    @NotEmpty(message = "La commande doit contenir au moins un article")
    private List<OrderItemDTO> items;
    
    private OrderAddressDTO address;
}