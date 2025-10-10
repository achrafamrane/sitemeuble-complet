package com.amrane.site_backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "packs")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Pack {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotBlank(message = "Le nom du pack est obligatoire")
    @Size(max = 200, message = "Le nom ne peut pas dépasser 200 caractères")
    @Column(nullable = false)
    private String name;
    
    @NotBlank(message = "La description est obligatoire")
    @Column(columnDefinition = "TEXT")
    private String description;
    
    @NotBlank(message = "L'image est obligatoire")
    @Column(nullable = false)
    private String image;
    
    @NotNull(message = "Le prix original est obligatoire")
    @DecimalMin(value = "0.0", message = "Le prix original doit être positif")
    @Column(name = "original_price", nullable = false, precision = 10, scale = 2)
    private BigDecimal originalPrice;
    
    @NotNull(message = "Le prix du pack est obligatoire")
    @DecimalMin(value = "0.0", message = "Le prix du pack doit être positif")
    @Column(name = "pack_price", nullable = false, precision = 10, scale = 2)
    private BigDecimal packPrice;
    
    @NotNull(message = "Les économies sont obligatoires")
    @DecimalMin(value = "0.0", message = "Les économies doivent être positives")
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal savings;
    
    @Size(max = 1000, message = "Les caractéristiques ne peuvent pas dépasser 1000 caractères")
    @Column(columnDefinition = "TEXT")
    private String features;
    
    @NotBlank(message = "La catégorie est obligatoire")
    @Size(max = 100, message = "La catégorie ne peut pas dépasser 100 caractères")
    @Column(nullable = false)
    private String category;
    
    @Column(name = "is_available")
    private Boolean isAvailable = true;
    
    @Column(name = "valid_until")
    private LocalDateTime validUntil;
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "delivery_company_id")
    private DeliveryCompany deliveryCompany;
    
    @OneToMany(mappedBy = "pack", cascade = CascadeType.ALL, fetch = FetchType.EAGER, orphanRemoval = true)
    private List<PackProduct> products = new ArrayList<>();
    
    @PrePersist
    @PreUpdate
    public void calculateSavings() {
        if (originalPrice != null && packPrice != null) {
            this.savings = originalPrice.subtract(packPrice);
        }
    }
}
