package com.amrane.site_backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "product_colors")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductColor {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotBlank(message = "Le nom de la couleur est obligatoire")
    @Column(nullable = false)
    private String name;
    
    @NotBlank(message = "Le code hexadécimal est obligatoire")
    @Pattern(regexp = "^#[0-9A-Fa-f]{6}$", message = "Le code hexadécimal doit être au format #RRGGBB")
    @Column(nullable = false)
    private String hex;
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "product_id", nullable = false)
    @JsonIgnoreProperties({"images", "availableColors", "orderItems", "packProducts", "reviews", "category", "deliveryCompany", "hibernateLazyInitializer", "handler"})
    private Product product;
}
