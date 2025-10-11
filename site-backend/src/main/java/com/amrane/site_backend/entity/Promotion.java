package com.amrane.site_backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import com.fasterxml.jackson.annotation.JsonIgnore;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "promotions")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Promotion {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotBlank(message = "Le titre est obligatoire")
    @Size(max = 200, message = "Le titre ne peut pas dépasser 200 caractères")
    @Column(nullable = false)
    private String title;
    
    @NotBlank(message = "La description est obligatoire")
    @Column(columnDefinition = "TEXT")
    private String description;
    
    @NotBlank(message = "L'image est obligatoire")
    @Column(nullable = false)
    private String image;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PromotionType type;
    
    @NotNull(message = "La remise est obligatoire")
    @DecimalMin(value = "0.0", message = "La remise doit être positive")
    @Column(nullable = false, precision = 5, scale = 2)
    private BigDecimal discount;
    
    @Size(max = 20, message = "Le code ne peut pas dépasser 20 caractères")
    @Column(unique = true)
    private String code;
    
    @NotNull(message = "La date de début est obligatoire")
    @Column(name = "valid_from", nullable = false)
    private LocalDateTime validFrom;
    
    @NotNull(message = "La date de fin est obligatoire")
    @Column(name = "valid_until", nullable = false)
    private LocalDateTime validUntil;
    
    @Column(name = "is_active")
    private Boolean isActive = true;
    
    @DecimalMin(value = "0.0", message = "Le montant minimum de commande doit être positif")
    @Column(name = "min_order_amount", precision = 10, scale = 2)
    private BigDecimal minOrderAmount;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "promotion_scope")
    private PromotionScope scope;
    
    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
        name = "promotion_categories",
        joinColumns = @JoinColumn(name = "promotion_id"),
        inverseJoinColumns = @JoinColumn(name = "category_id")
    )
    @JsonIgnore
    private List<Category> applicableCategories = new ArrayList<>();
    
    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
        name = "promotion_products",
        joinColumns = @JoinColumn(name = "promotion_id"),
        inverseJoinColumns = @JoinColumn(name = "product_id")
    )
    @JsonIgnore
    private List<Product> applicableProducts = new ArrayList<>();
    
    public enum PromotionType {
        PERCENTAGE("Pourcentage"),
        FIXED("Montant fixe"),
        SHIPPING("Livraison gratuite");
        
        private final String displayName;
        
        PromotionType(String displayName) {
            this.displayName = displayName;
        }
        
        public String getDisplayName() {
            return displayName;
        }
    }
    
    public enum PromotionScope {
        ALL_PRODUCTS("Tous les produits"),
        SPECIFIC_CATEGORIES("Catégories spécifiques"),
        ALL_PACKS("Tous les packs"),
        SPECIFIC_PRODUCTS("Produits spécifiques");
        
        private final String displayName;
        
        PromotionScope(String displayName) {
            this.displayName = displayName;
        }
        
        public String getDisplayName() {
            return displayName;
        }
    }
}
