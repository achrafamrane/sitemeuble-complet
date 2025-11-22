package com.amrane.site_backend.service;

import com.amrane.site_backend.dto.CategoryDTO;
import com.amrane.site_backend.dto.ColorDTO;
import com.amrane.site_backend.dto.DeliveryPriceDTO;
import com.amrane.site_backend.dto.OrderAddressDTO;
import com.amrane.site_backend.dto.OrderDTO;
import com.amrane.site_backend.dto.OrderItemDTO;
import com.amrane.site_backend.dto.PackDTO;
import com.amrane.site_backend.dto.ProductDTO;
import com.amrane.site_backend.dto.PromotionDTO;
import com.amrane.site_backend.entity.Category;
import com.amrane.site_backend.entity.DeliveryPrice;
import com.amrane.site_backend.entity.Order;
import com.amrane.site_backend.entity.OrderItem;
import com.amrane.site_backend.entity.Pack;
import com.amrane.site_backend.entity.Product;
import com.amrane.site_backend.entity.ProductColor;
import com.amrane.site_backend.entity.ProductImage;
import com.amrane.site_backend.entity.Promotion;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.hibernate.Hibernate;

@Service
public class MappingService {
    
    @Autowired
    @org.springframework.context.annotation.Lazy
    private PromotionService promotionService;
    
    public ProductDTO toProductDTO(Product product) {
        if (product == null) return null;
        
        try {
            ProductDTO dto = new ProductDTO();
            dto.setId(product.getId());
            dto.setName(product.getName());
            dto.setDescription(product.getDescription());
            dto.setPrice(product.getPrice());
            dto.setDiscountPrice(product.getDiscountPrice());
            dto.setOriginalPrice(product.getOriginalPrice());
            dto.setImage(product.getImage());
            
            // Safely handle images
            try {
                // Initialize the images collection to avoid LazyInitializationException
                Hibernate.initialize(product.getImages());
                List<ProductImage> images = product.getImages();
                if (images != null && !images.isEmpty()) {
                    dto.setImages(images.stream()
                                    .map(ProductImage::getImageUrl)
                                    .collect(Collectors.toList()));
                } else {
                    // For list views, just use the main image
                    dto.setImages(product.getImage() != null ? List.of(product.getImage()) : null);
                }
            } catch (Exception e) {
                System.err.println("Error mapping images for product ID " + product.getId() + ": " + e.getMessage());
                // Fallback to main image only
                dto.setImages(product.getImage() != null ? List.of(product.getImage()) : null);
            }
            
            // Safely handle category
            try {
                dto.setCategory(product.getCategory() != null ? product.getCategory().getSlug() : null);
            } catch (Exception e) {
                System.err.println("Error mapping category for product ID " + product.getId() + ": " + e.getMessage());
                dto.setCategory(null);
            }
            
            dto.setInStock(product.getInStock());
            dto.setRating(product.getRating());
            dto.setReviewCount(product.getReviewCount());
            dto.setFeatured(product.getFeatured());
            
            // Safely handle colors
            try {
                // Initialize the colors collection to avoid LazyInitializationException
                Hibernate.initialize(product.getAvailableColors());
                List<ProductColor> colors = product.getAvailableColors();
                if (colors != null && !colors.isEmpty()) {
                    dto.setAvailableColors(colors.stream()
                                             .map(this::toColorDTO)
                                             .collect(Collectors.toList()));
                } else {
                    dto.setAvailableColors(null);
                }
            } catch (Exception e) {
                System.err.println("Error mapping colors for product ID " + product.getId() + ": " + e.getMessage());
                dto.setAvailableColors(null);
            }
            
            dto.setSpecifications(product.getSpecifications());
            
            // Safely handle features
            try {
                dto.setFeatures(product.getFeatures() != null && !product.getFeatures().trim().isEmpty() ? 
                               List.of(product.getFeatures().split(", ")) : null);
            } catch (Exception e) {
                System.err.println("Error mapping features for product ID " + product.getId() + ": " + e.getMessage());
                dto.setFeatures(null);
            }
            
            dto.setDimensions(product.getDimensions());
            dto.setMaterial(product.getMaterial());
            dto.setDoorsDrawers(product.getDoorsDrawers());
            dto.setWardrobeType(product.getWardrobeType());
            dto.setAdditionalOptions(product.getAdditionalOptions());
            dto.setStyle(product.getStyle());
            dto.setStorage(product.getStorage());
            dto.setIdealUse(product.getIdealUse());
            dto.setConditionPaiement(product.getConditionPaiement() != null ? product.getConditionPaiement().name() : null);
            dto.setActive(product.getActive());
            
            // Safely handle delivery company
            try {
                dto.setDeliveryCompany(product.getDeliveryCompany() != null ? product.getDeliveryCompany().getName() : null);
                dto.setDeliveryCompanyId(product.getDeliveryCompany() != null ? product.getDeliveryCompany().getId() : null);
            } catch (Exception e) {
                System.err.println("Error mapping delivery company for product ID " + product.getId() + ": " + e.getMessage());
                dto.setDeliveryCompany(null);
                dto.setDeliveryCompanyId(null);
            }
            
            // Calculate and add promotion information
            // Note: Promotion calculation is expensive. For bulk operations, consider using 
            // a batch promotion loading method to avoid N+1 query issues.
            // For now, we'll skip promotion calculation in list views for performance.
            // Promotion info can be loaded on-demand when viewing individual products.
            dto.setHasPromotion(false);
            
            return dto;
        } catch (Exception e) {
            System.err.println("Fatal error mapping product ID " + product.getId() + ": " + e.getMessage());
            e.printStackTrace();
            // Return a minimal DTO with just the ID and name to prevent complete failure
            ProductDTO dto = new ProductDTO();
            dto.setId(product.getId());
            dto.setName(product.getName() != null ? product.getName() : "Unknown Product");
            dto.setHasPromotion(false);
            return dto;
        }
    }
    
    public ColorDTO toColorDTO(ProductColor color) {
        if (color == null) return null;
        return new ColorDTO(color.getName(), color.getHex());
    }
    
    public CategoryDTO toCategoryDTO(Category category) {
        if (category == null) return null;
        
        CategoryDTO dto = new CategoryDTO();
        dto.setId(category.getId());
        dto.setName(category.getName());
        dto.setDescription(category.getDescription());
        dto.setImage(category.getImage());
        dto.setIcon(category.getIcon());
        dto.setProductCount(category.getProductCount());
        dto.setSlug(category.getSlug());
        dto.setActive(category.getActive());
        
        return dto;
    }
    
    public PromotionDTO toPromotionDTO(Promotion promotion) {
        if (promotion == null) return null;
        
        PromotionDTO dto = new PromotionDTO();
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
        dto.setApplicableCategories(promotion.getApplicableCategories() != null ?
                                   promotion.getApplicableCategories().stream()
                                           .map(Category::getSlug)
                                           .collect(Collectors.toList()) : null);
        dto.setMinOrderAmount(promotion.getMinOrderAmount());
        
        return dto;
    }
    
    public PackDTO toPackDTO(Pack pack) {
        if (pack == null) return null;
        
        PackDTO dto = new PackDTO();
        dto.setId(pack.getId());
        dto.setName(pack.getName());
        dto.setDescription(pack.getDescription());
        dto.setImage(pack.getImage());
        dto.setProducts(pack.getProducts() != null ?
                       pack.getProducts().stream()
                           .map(pp -> pp.getProduct().getName())
                           .collect(Collectors.toList()) : null);
        dto.setOriginalPrice(pack.getOriginalPrice());
        dto.setPackPrice(pack.getPackPrice());
        dto.setSavings(pack.getSavings());
        dto.setFeatures(pack.getFeatures() != null && !pack.getFeatures().isEmpty() ?
                       List.of(pack.getFeatures().split("\n")) : null);
        dto.setIsAvailable(pack.getIsAvailable());
        
        return dto;
    }
    
    public DeliveryPriceDTO toDeliveryPriceDTO(DeliveryPrice deliveryPrice) {
        if (deliveryPrice == null) return null;
        
        DeliveryPriceDTO dto = new DeliveryPriceDTO();
        dto.setId(deliveryPrice.getId());
        dto.setPrice(deliveryPrice.getPrice());
        dto.setActive(deliveryPrice.getActive());
        dto.setEstimationMinDays(deliveryPrice.getEstimationMinDays());
        dto.setEstimationMaxDays(deliveryPrice.getEstimationMaxDays());
        
        // Handle product relationship
        if (deliveryPrice.getProduct() != null) {
            dto.setProductId(deliveryPrice.getProduct().getId());
            dto.setProductName(deliveryPrice.getProduct().getName());
        }
        
        // Handle pack relationship
        if (deliveryPrice.getPack() != null) {
            dto.setPackId(deliveryPrice.getPack().getId());
            dto.setPackName(deliveryPrice.getPack().getName());
        }
        
        // Handle wilaya relationship
        if (deliveryPrice.getWilaya() != null) {
            dto.setWilayaId(deliveryPrice.getWilaya().getId());
            dto.setWilayaName(deliveryPrice.getWilaya().getName());
            dto.setWilayaCode(deliveryPrice.getWilaya().getCode());
        }
        
        // Handle region relationship
        if (deliveryPrice.getRegion() != null) {
            dto.setRegion(deliveryPrice.getRegion().name());
        }
        
        return dto;
    }
}