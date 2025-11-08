package com.amrane.site_backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "delivery_companies")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DeliveryCompany {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotBlank(message = "Company name is required")
    @Size(max = 100, message = "Company name cannot exceed 100 characters")
    @Column(name = "name", nullable = false, unique = true)
    private String name;
    
    @Size(max = 200, message = "Description cannot exceed 200 characters")
    @Column(name = "description")
    private String description;
    
    @Size(max = 20, message = "Code cannot exceed 20 characters")
    @Column(name = "code", unique = true)
    private String code;
    
    @Column(name = "is_active", nullable = false)
    private Boolean active = true;
    
    @Column(name = "delivery_time_days")
    private Integer deliveryTimeDays;
    
    @Column(name = "delivery_cost")
    private Double deliveryCost;
    
    @Column(name = "free_delivery_threshold")
    private Double freeDeliveryThreshold;
    
    @Column(name = "contact_phone")
    private String contactPhone;
    
    @Column(name = "contact_email")
    private String contactEmail;
    
    @Column(name = "website")
    private String website;
    
    // Constructors
    public DeliveryCompany(String name, String description, String code) {
        this.name = name;
        this.description = description;
        this.code = code;
        this.active = true;
    }
    
    public DeliveryCompany(String name, String description, String code, Integer deliveryTimeDays, Double deliveryCost) {
        this.name = name;
        this.description = description;
        this.code = code;
        this.deliveryTimeDays = deliveryTimeDays;
        this.deliveryCost = deliveryCost;
        this.active = true;
    }
    
    @Override
    public String toString() {
        return "DeliveryCompany{" +
                "id=" + id +
                ", name='" + name + '\'' +
                ", code='" + code + '\'' +
                ", active=" + active +
                ", deliveryTimeDays=" + deliveryTimeDays +
                ", deliveryCost=" + deliveryCost +
                '}';
    }
}
