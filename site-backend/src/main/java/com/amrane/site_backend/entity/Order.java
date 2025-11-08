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
@Table(name = "orders")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Order {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotBlank(message = "Le numéro de commande est obligatoire")
    @Column(name = "order_number", nullable = false, unique = true)
    private String orderNumber;
    
    @NotNull(message = "Le total est obligatoire")
    @DecimalMin(value = "0.0", message = "Le total doit être positif")
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal total;
    
    @DecimalMin(value = "0.0", message = "Les frais de livraison doivent être positifs")
    @Column(name = "shipping_cost", precision = 10, scale = 2)
    private BigDecimal shippingCost = BigDecimal.ZERO;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private OrderStatus status = OrderStatus.PENDING;
    
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    // Informations de livraison
    @NotBlank(message = "Le nom est obligatoire")
    @Size(max = 100, message = "Le nom ne peut pas dépasser 100 caractères")
    @Column(name = "delivery_nom", nullable = false)
    private String deliveryNom;
    
    @NotBlank(message = "Le prénom est obligatoire")
    @Size(max = 100, message = "Le prénom ne peut pas dépasser 100 caractères")
    @Column(name = "delivery_prenom", nullable = false)
    private String deliveryPrenom;
    
    @NotBlank(message = "L'email est obligatoire")
    @Email(message = "L'email doit être valide")
    @Size(max = 255, message = "L'email ne peut pas dépasser 255 caractères")
    @Column(name = "delivery_email", nullable = false)
    private String deliveryEmail;
    
    @NotBlank(message = "Le téléphone est obligatoire")
    @Pattern(regexp = "^[0-9]{10}$", message = "Le téléphone doit contenir 10 chiffres")
    @Column(name = "delivery_telephone", nullable = false)
    private String deliveryTelephone;
    
    @NotBlank(message = "La wilaya est obligatoire")
    @Size(max = 100, message = "La wilaya ne peut pas dépasser 100 caractères")
    @Column(name = "delivery_wilaya", nullable = false)
    private String deliveryWilaya;
    
    @NotBlank(message = "La commune est obligatoire")
    @Size(max = 100, message = "La commune ne peut pas dépasser 100 caractères")
    @Column(name = "delivery_commune", nullable = false)
    private String deliveryCommune;
    
    @NotBlank(message = "L'adresse est obligatoire")
    @Size(max = 500, message = "L'adresse ne peut pas dépasser 500 caractères")
    @Column(name = "delivery_adresse", nullable = false)
    private String deliveryAdresse;
    
    @Min(value = 1, message = "Le nombre de jours de livraison doit être au moins 1")
    @Max(value = 30, message = "Le nombre de jours de livraison ne peut pas dépasser 30")
    @Column(name = "delivery_days", nullable = false)
    private Integer deliveryDays = 5; // Default 5 working days
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "delivery_company_id")
    private DeliveryCompany deliveryCompany;
    
    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, fetch = FetchType.LAZY, orphanRemoval = true)
    private List<OrderItem> items = new ArrayList<>();
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
    
    public enum OrderStatus {
        PENDING("En attente"),
        CONFIRMED("Confirmée"),
        PROCESSING("En traitement"),
        SHIPPED("Expédiée"),
        DELIVERED("Livrée"),
        CANCELLED("Annulée");
        
        private final String displayName;
        
        OrderStatus(String displayName) {
            this.displayName = displayName;
        }
        
        public String getDisplayName() {
            return displayName;
        }
    }
}
