package com.amrane.site_backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Notification {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotNull(message = "Le type de notification est obligatoire")
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private NotificationType type;
    
    @NotBlank(message = "Le titre est obligatoire")
    @Size(max = 200, message = "Le titre ne peut pas dépasser 200 caractères")
    @Column(nullable = false)
    private String title;
    
    @NotBlank(message = "Le message est obligatoire")
    @Size(max = 1000, message = "Le message ne peut pas dépasser 1000 caractères")
    @Column(nullable = false, columnDefinition = "TEXT")
    private String message;
    
    @Column(name = "order_id")
    private Long orderId;
    
    @Size(max = 50)
    @Column(name = "order_number")
    private String orderNumber;
    
    @Column(name = "read", nullable = false)
    private Boolean read = false;
    
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;
    
    // Order specific fields (stored as JSON or separate columns)
    @Column(precision = 10, scale = 2)
    private BigDecimal total;
    
    @Column(name = "shipping_cost", precision = 10, scale = 2)
    private BigDecimal shippingCost;
    
    @Size(max = 50)
    @Column(name = "status")
    private String status;
    
    @Size(max = 100)
    @Column(name = "delivery_nom")
    private String deliveryNom;
    
    @Size(max = 100)
    @Column(name = "delivery_prenom")
    private String deliveryPrenom;
    
    @Size(max = 255)
    @Column(name = "delivery_email")
    private String deliveryEmail;
    
    @Size(max = 50)
    @Column(name = "delivery_telephone")
    private String deliveryTelephone;
    
    @Size(max = 100)
    @Column(name = "delivery_wilaya")
    private String deliveryWilaya;
    
    @Size(max = 100)
    @Column(name = "delivery_commune")
    private String deliveryCommune;
    
    @Column(name = "delivery_days")
    private Integer deliveryDays;
    
    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (read == null) {
            read = false;
        }
    }
    
    public enum NotificationType {
        NEW_ORDER,
        ORDER_UPDATED,
        CONTACT_MESSAGE,
        SYSTEM
    }
}

