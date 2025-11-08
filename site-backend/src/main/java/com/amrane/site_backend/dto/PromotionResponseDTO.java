package com.amrane.site_backend.dto;

import com.amrane.site_backend.entity.Promotion;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PromotionResponseDTO {
    
    private Long id;
    private String title;
    private String description;
    private String image;
    private Promotion.PromotionType type;
    private BigDecimal discount;
    private String code;
    private LocalDateTime validFrom;
    private LocalDateTime validUntil;
    private Boolean isActive;
    private BigDecimal minOrderAmount;
    private Promotion.PromotionScope scope;
    private List<CategoryDTO> applicableCategories;
    private List<ProductDTO> applicableProducts;
    
    // Helper method to convert from entity
    public static PromotionResponseDTO fromEntity(Promotion promotion) {
        PromotionResponseDTO dto = new PromotionResponseDTO();
        dto.setId(promotion.getId());
        dto.setTitle(promotion.getTitle());
        dto.setDescription(promotion.getDescription());
        dto.setImage(promotion.getImage());
        dto.setType(promotion.getType());
        dto.setDiscount(promotion.getDiscount());
        dto.setCode(promotion.getCode());
        dto.setValidFrom(promotion.getValidFrom());
        dto.setValidUntil(promotion.getValidUntil());
        dto.setIsActive(promotion.getIsActive());
        dto.setMinOrderAmount(promotion.getMinOrderAmount());
        dto.setScope(promotion.getScope());
        
        // Handle collections safely to avoid LazyInitializationException
        try {
            if (promotion.getApplicableCategories() != null && !promotion.getApplicableCategories().isEmpty()) {
                dto.setApplicableCategories(
                    promotion.getApplicableCategories().stream()
                        .map(category -> new CategoryDTO(category.getId(), category.getName(), category.getSlug()))
                        .toList()
                );
            } else {
                dto.setApplicableCategories(null);
            }
        } catch (Exception e) {
            // If lazy loading fails, set to null
            dto.setApplicableCategories(null);
        }
        
        try {
            if (promotion.getApplicableProducts() != null && !promotion.getApplicableProducts().isEmpty()) {
                dto.setApplicableProducts(
                    promotion.getApplicableProducts().stream()
                        .map(product -> new ProductDTO(product.getId(), product.getName(), product.getPrice()))
                        .toList()
                );
            } else {
                dto.setApplicableProducts(null);
            }
        } catch (Exception e) {
            // If lazy loading fails, set to null
            dto.setApplicableProducts(null);
        }
        
        return dto;
    }
    
    // Nested DTOs for simplified responses
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CategoryDTO {
        private Long id;
        private String name;
        private String slug;
    }
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProductDTO {
        private Long id;
        private String name;
        private BigDecimal price;
    }
}
