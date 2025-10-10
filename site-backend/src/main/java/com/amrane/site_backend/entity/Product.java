package com.amrane.site_backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "products")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Product {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotBlank(message = "Le nom du produit est obligatoire")
    @Size(max = 200, message = "Le nom ne peut pas dépasser 200 caractères")
    @Column(nullable = false)
    private String name;
    
    @NotBlank(message = "La description est obligatoire")
    @Column(columnDefinition = "TEXT")
    private String description;
    
    @NotNull(message = "Le prix est obligatoire")
    @DecimalMin(value = "0.0", inclusive = false, message = "Le prix doit être positif")
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;
    
    @DecimalMin(value = "0.0", message = "Le prix de remise doit être positif")
    @Column(precision = 10, scale = 2)
    private BigDecimal discountPrice;
    
    @DecimalMin(value = "0.0", message = "Le prix original doit être positif")
    @Column(precision = 10, scale = 2)
    private BigDecimal originalPrice;
    
    @NotBlank(message = "L'image principale est obligatoire")
    @Column(nullable = false)
    private String image;
    
    @Column(name = "in_stock")
    private Boolean inStock = true;
    
    @DecimalMin(value = "0.0", message = "La note doit être positive")
    @DecimalMax(value = "5.0", message = "La note ne peut pas dépasser 5")
    @Column(precision = 2, scale = 1)
    private BigDecimal rating = BigDecimal.ZERO;
    
    @Min(value = 0, message = "Le nombre d'avis ne peut pas être négatif")
    @Column(name = "review_count")
    private Integer reviewCount = 0;
    
    @Column(name = "is_featured")
    private Boolean featured = false;
    
    @Size(max = 1000, message = "Les spécifications ne peuvent pas dépasser 1000 caractères")
    @Column(columnDefinition = "TEXT")
    private String specifications;
    
    @Size(max = 1000, message = "Les caractéristiques ne peuvent pas dépasser 1000 caractères")
    @Column(columnDefinition = "TEXT")
    private String features;
    
    @Size(max = 100, message = "Les dimensions ne peuvent pas dépasser 100 caractères")
    private String dimensions;
    
    @Size(max = 100, message = "Le matériau ne peut pas dépasser 100 caractères")
    private String material;
    
    @Size(max = 100, message = "Les portes/tiroirs ne peuvent pas dépasser 100 caractères")
    @Column(name = "doors_drawers")
    private String doorsDrawers;
    
    @Size(max = 100, message = "Le type d'armoire ne peut pas dépasser 100 caractères")
    @Column(name = "wardrobe_type")
    private String wardrobeType;
    
    @Size(max = 200, message = "Les options supplémentaires ne peuvent pas dépasser 200 caractères")
    @Column(name = "additional_options")
    private String additionalOptions;
    
    @Size(max = 50, message = "Le style ne peut pas dépasser 50 caractères")
    private String style;
    
    @Size(max = 200, message = "Le rangement ne peut pas dépasser 200 caractères")
    private String storage;
    
    @Size(max = 100, message = "L'usage idéal ne peut pas dépasser 100 caractères")
    @Column(name = "ideal_use")
    private String idealUse;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "condition_paiement", nullable = false)
    private ConditionPaiement conditionPaiement = ConditionPaiement.APRES_LIVRAISON;
    
    @Column(name = "is_active", nullable = false)
    private Boolean active = true;
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "delivery_company_id")
    private DeliveryCompany deliveryCompany;
    
    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, fetch = FetchType.LAZY, orphanRemoval = true)
    private List<ProductImage> images = new ArrayList<>();
    
    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, fetch = FetchType.LAZY, orphanRemoval = true)
    private List<ProductColor> availableColors = new ArrayList<>();
    
    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<OrderItem> orderItems = new ArrayList<>();
    
    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<PackProduct> packProducts = new ArrayList<>();
    
    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Review> reviews = new ArrayList<>();
}
