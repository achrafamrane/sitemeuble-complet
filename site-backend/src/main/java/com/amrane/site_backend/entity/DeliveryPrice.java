package com.amrane.site_backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Entity
@Table(name = "delivery_prices")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DeliveryPrice {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    // Product relationship (optional - only one of product or pack should be set)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id")
    @JsonIgnoreProperties({"images", "availableColors", "orderItems", "packProducts", "reviews"})
    private Product product;
    
    // Pack relationship (optional - only one of product or pack should be set)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pack_id")
    @JsonIgnoreProperties({"products"})
    private Pack pack;
    
    // Wilaya relationship (optional - only one of wilaya or region should be set)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "wilaya_id")
    private Wilaya wilaya;
    
    // Region relationship (optional - only one of wilaya or region should be set)
    @Enumerated(EnumType.STRING)
    @Column(name = "region")
    private Region region;
    
    @NotNull(message = "Le prix de livraison est obligatoire")
    @DecimalMin(value = "0.0", message = "Le prix de livraison doit être positif")
    @Column(name = "price", nullable = false, precision = 10, scale = 2)
    private BigDecimal price;
    
    @Column(name = "is_active", nullable = false)
    private Boolean active = true;
    
    @Column(name = "estimation_min_days", nullable = false)
    private Integer estimationMinDays = 1;
    
    @Column(name = "estimation_max_days", nullable = false)
    private Integer estimationMaxDays = 3;
    
    // Constructors
    public DeliveryPrice(Product product, Wilaya wilaya, BigDecimal price) {
        this.product = product;
        this.wilaya = wilaya;
        this.price = price;
        this.active = true;
        this.estimationMinDays = 1;
        this.estimationMaxDays = 3;
    }
    
    public DeliveryPrice(Product product, Wilaya wilaya, BigDecimal price, Integer estimationMinDays, Integer estimationMaxDays) {
        this.product = product;
        this.wilaya = wilaya;
        this.price = price;
        this.active = true;
        this.estimationMinDays = estimationMinDays;
        this.estimationMaxDays = estimationMaxDays;
    }
    
    public DeliveryPrice(Product product, Region region, BigDecimal price) {
        this.product = product;
        this.region = region;
        this.price = price;
        this.active = true;
        this.estimationMinDays = 1;
        this.estimationMaxDays = 3;
    }
    
    public DeliveryPrice(Product product, Region region, BigDecimal price, Integer estimationMinDays, Integer estimationMaxDays) {
        this.product = product;
        this.region = region;
        this.price = price;
        this.active = true;
        this.estimationMinDays = estimationMinDays;
        this.estimationMaxDays = estimationMaxDays;
    }
    
    public DeliveryPrice(Pack pack, Wilaya wilaya, BigDecimal price) {
        this.pack = pack;
        this.wilaya = wilaya;
        this.price = price;
        this.active = true;
        this.estimationMinDays = 1;
        this.estimationMaxDays = 3;
    }
    
    public DeliveryPrice(Pack pack, Wilaya wilaya, BigDecimal price, Integer estimationMinDays, Integer estimationMaxDays) {
        this.pack = pack;
        this.wilaya = wilaya;
        this.price = price;
        this.active = true;
        this.estimationMinDays = estimationMinDays;
        this.estimationMaxDays = estimationMaxDays;
    }
    
    public DeliveryPrice(Pack pack, Region region, BigDecimal price) {
        this.pack = pack;
        this.region = region;
        this.price = price;
        this.active = true;
        this.estimationMinDays = 1;
        this.estimationMaxDays = 3;
    }
    
    public DeliveryPrice(Pack pack, Region region, BigDecimal price, Integer estimationMinDays, Integer estimationMaxDays) {
        this.pack = pack;
        this.region = region;
        this.price = price;
        this.active = true;
        this.estimationMinDays = estimationMinDays;
        this.estimationMaxDays = estimationMaxDays;
    }
    
    // Validation method to ensure only one of product/pack and one of wilaya/region is set
    @PrePersist
    @PreUpdate
    public void validate() {
        if (product == null && pack == null) {
            throw new IllegalArgumentException("Either product or pack must be set");
        }
        if (product != null && pack != null) {
            throw new IllegalArgumentException("Only one of product or pack can be set");
        }
        if (wilaya == null && region == null) {
            throw new IllegalArgumentException("Either wilaya or region must be set");
        }
        if (wilaya != null && region != null) {
            throw new IllegalArgumentException("Only one of wilaya or region can be set");
        }
    }
}
