package com.amrane.site_backend.controller;

import com.amrane.site_backend.dto.PromotionCreateDTO;
import com.amrane.site_backend.dto.PromotionResponseDTO;
import com.amrane.site_backend.entity.Promotion;
import com.amrane.site_backend.service.PromotionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/promotions")
@CrossOrigin(origins = "*")
public class PromotionController {
    
    @Autowired
    private PromotionService promotionService;
    
    @GetMapping
    public ResponseEntity<List<PromotionResponseDTO>> getAllPromotions() {
        List<Promotion> promotions = promotionService.getAllPromotions();
        List<PromotionResponseDTO> promotionDTOs = promotions.stream()
                .map(PromotionResponseDTO::fromEntity)
                .toList();
        return ResponseEntity.ok(promotionDTOs);
    }
    
    @GetMapping("/active")
    public ResponseEntity<List<PromotionResponseDTO>> getActivePromotions() {
        List<Promotion> promotions = promotionService.getActivePromotions();
        List<PromotionResponseDTO> promotionDTOs = promotions.stream()
                .map(PromotionResponseDTO::fromEntity)
                .toList();
        return ResponseEntity.ok(promotionDTOs);
    }
    
    @GetMapping("/active/count")
    public ResponseEntity<Long> getActivePromotionsCount() {
        long count = promotionService.getActivePromotionsCount();
        return ResponseEntity.ok(count);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Promotion> getPromotionById(@PathVariable Long id) {
        Optional<Promotion> promotion = promotionService.getPromotionById(id);
        return promotion.map(ResponseEntity::ok)
                       .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/code/{code}")
    public ResponseEntity<Promotion> getPromotionByCode(@PathVariable String code) {
        Optional<Promotion> promotion = promotionService.getPromotionByCode(code);
        return promotion.map(ResponseEntity::ok)
                       .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/active/code/{code}")
    public ResponseEntity<Promotion> getActivePromotionByCode(@PathVariable String code) {
        Optional<Promotion> promotion = promotionService.getActivePromotionByCode(code);
        return promotion.map(ResponseEntity::ok)
                       .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/type/{type}")
    public ResponseEntity<List<PromotionResponseDTO>> getPromotionsByType(@PathVariable Promotion.PromotionType type) {
        List<Promotion> promotions = promotionService.getPromotionsByType(type);
        List<PromotionResponseDTO> promotionDTOs = promotions.stream()
                .map(PromotionResponseDTO::fromEntity)
                .toList();
        return ResponseEntity.ok(promotionDTOs);
    }
    
    @GetMapping("/active/expiry")
    public ResponseEntity<List<PromotionResponseDTO>> getActivePromotionsOrderByExpiry() {
        List<Promotion> promotions = promotionService.getActivePromotionsOrderByExpiry();
        List<PromotionResponseDTO> promotionDTOs = promotions.stream()
                .map(PromotionResponseDTO::fromEntity)
                .toList();
        return ResponseEntity.ok(promotionDTOs);
    }
    
    @GetMapping("/expired")
    public ResponseEntity<List<PromotionResponseDTO>> getExpiredPromotions() {
        List<Promotion> promotions = promotionService.getExpiredPromotions();
        List<PromotionResponseDTO> promotionDTOs = promotions.stream()
                .map(PromotionResponseDTO::fromEntity)
                .toList();
        return ResponseEntity.ok(promotionDTOs);
    }
    
    @PostMapping
    public ResponseEntity<Promotion> createPromotion(@Valid @RequestBody Promotion promotion) {
        try {
            Promotion createdPromotion = promotionService.createPromotion(promotion);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdPromotion);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Promotion> updatePromotion(@PathVariable Long id, @Valid @RequestBody Promotion promotionDetails) {
        try {
            Promotion updatedPromotion = promotionService.updatePromotion(id, promotionDetails);
            return ResponseEntity.ok(updatedPromotion);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePromotion(@PathVariable Long id) {
        try {
            promotionService.deletePromotion(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @PutMapping("/{id}/toggle")
    public ResponseEntity<Promotion> togglePromotionStatus(@PathVariable Long id) {
        try {
            Promotion promotion = promotionService.togglePromotionStatus(id);
            return ResponseEntity.ok(promotion);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @PostMapping("/validate")
    public ResponseEntity<Boolean> validatePromotionCode(
            @RequestParam String code,
            @RequestParam BigDecimal orderAmount) {
        boolean isValid = promotionService.validatePromotionCode(code, orderAmount);
        return ResponseEntity.ok(isValid);
    }
    
    @PostMapping("/calculate-discount")
    public ResponseEntity<BigDecimal> calculateDiscount(
            @RequestParam String code,
            @RequestParam BigDecimal orderAmount) {
        BigDecimal discount = promotionService.calculateDiscount(code, orderAmount);
        return ResponseEntity.ok(discount);
    }
    
    // New scope-based endpoints
    @GetMapping("/scope/{scope}")
    public ResponseEntity<List<PromotionResponseDTO>> getPromotionsByScope(@PathVariable Promotion.PromotionScope scope) {
        List<Promotion> promotions = promotionService.getActivePromotionsByScope(scope);
        List<PromotionResponseDTO> promotionDTOs = promotions.stream()
                .map(PromotionResponseDTO::fromEntity)
                .toList();
        return ResponseEntity.ok(promotionDTOs);
    }
    
    @GetMapping("/category/{categoryId}")
    public ResponseEntity<List<PromotionResponseDTO>> getPromotionsForCategory(@PathVariable Long categoryId) {
        List<Promotion> promotions = promotionService.getActivePromotionsForCategory(categoryId);
        List<PromotionResponseDTO> promotionDTOs = promotions.stream()
                .map(PromotionResponseDTO::fromEntity)
                .toList();
        return ResponseEntity.ok(promotionDTOs);
    }
    
    @GetMapping("/product/{productId}")
    public ResponseEntity<List<PromotionResponseDTO>> getPromotionsForProduct(@PathVariable Long productId) {
        List<Promotion> promotions = promotionService.getApplicablePromotionsForProduct(productId);
        List<PromotionResponseDTO> promotionDTOs = promotions.stream()
                .map(PromotionResponseDTO::fromEntity)
                .toList();
        return ResponseEntity.ok(promotionDTOs);
    }
    
    @GetMapping("/packs")
    public ResponseEntity<List<PromotionResponseDTO>> getPromotionsForPacks() {
        List<Promotion> promotions = promotionService.getApplicablePromotionsForPack();
        List<PromotionResponseDTO> promotionDTOs = promotions.stream()
                .map(PromotionResponseDTO::fromEntity)
                .toList();
        return ResponseEntity.ok(promotionDTOs);
    }
    
    @GetMapping("/all-products")
    public ResponseEntity<List<PromotionResponseDTO>> getPromotionsForAllProducts() {
        List<Promotion> promotions = promotionService.getActivePromotionsForAllProducts();
        List<PromotionResponseDTO> promotionDTOs = promotions.stream()
                .map(PromotionResponseDTO::fromEntity)
                .toList();
        return ResponseEntity.ok(promotionDTOs);
    }
    
    @PostMapping("/create-with-scope")
    public ResponseEntity<PromotionResponseDTO> createPromotionWithScope(@Valid @RequestBody PromotionCreateDTO promotionDTO) {
        try {
            // Convert DTO to entity
            Promotion promotion = new Promotion();
            promotion.setTitle(promotionDTO.getTitle());
            promotion.setDescription(promotionDTO.getDescription());
            promotion.setImage(promotionDTO.getImage());
            promotion.setType(promotionDTO.getType());
            promotion.setDiscount(promotionDTO.getDiscount());
            promotion.setCode(promotionDTO.getCode());
            promotion.setValidFrom(promotionDTO.getValidFrom());
            promotion.setValidUntil(promotionDTO.getValidUntil());
            promotion.setMinOrderAmount(promotionDTO.getMinOrderAmount());
            promotion.setScope(promotionDTO.getScope());
            promotion.setIsActive(promotionDTO.getIsActive() != null ? promotionDTO.getIsActive() : true);
            
            // Create promotion with scope
            Promotion createdPromotion = promotionService.createPromotionWithScope(
                promotion, 
                promotionDTO.getCategoryIds(), 
                promotionDTO.getProductIds()
            );
            
            // Convert to response DTO
            PromotionResponseDTO responseDTO = PromotionResponseDTO.fromEntity(createdPromotion);
            return ResponseEntity.status(HttpStatus.CREATED).body(responseDTO);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @GetMapping("/{id}/details")
    public ResponseEntity<PromotionResponseDTO> getPromotionDetails(@PathVariable Long id) {
        Optional<Promotion> promotion = promotionService.getPromotionById(id);
        if (promotion.isPresent()) {
            PromotionResponseDTO responseDTO = PromotionResponseDTO.fromEntity(promotion.get());
            return ResponseEntity.ok(responseDTO);
        }
        return ResponseEntity.notFound().build();
    }
    
    @GetMapping("/debug/product/{productId}")
    public ResponseEntity<java.util.Map<String, Object>> debugProductPromotions(@PathVariable Long productId) {
        try {
            java.util.Map<String, Object> debugInfo = new java.util.HashMap<>();
            
            // Get all active promotions for ALL_PRODUCTS
            List<Promotion> allProductsPromos = promotionService.getActivePromotionsForAllProducts();
            debugInfo.put("allProductsPromotions", allProductsPromos.size());
            debugInfo.put("allProductsPromotionsList", allProductsPromos.stream()
                .map(p -> "ID: " + p.getId() + " - " + p.getTitle() + " (" + p.getType() + ": " + p.getDiscount() + ")")
                .toList());
            
            // Get promotions for specific product (from promotion_products table)
            List<Promotion> specificProductPromos = promotionService.getActivePromotionsForProduct(productId);
            debugInfo.put("specificProductPromotions", specificProductPromos.size());
            debugInfo.put("specificProductPromotionsList", specificProductPromos.stream()
                .map(p -> {
                    StringBuilder sb = new StringBuilder();
                    sb.append("ID: ").append(p.getId()).append(" - ");
                    sb.append(p.getTitle()).append(" (");
                    sb.append("Scope: ").append(p.getScope()).append(", ");
                    sb.append("Type: ").append(p.getType()).append(", ");
                    sb.append("Discount: ").append(p.getDiscount()).append(")");
                    return sb.toString();
                })
                .toList());
            
            // Get all applicable promotions
            List<Promotion> allApplicable = promotionService.getApplicablePromotionsForProduct(productId);
            debugInfo.put("totalApplicablePromotions", allApplicable.size());
            debugInfo.put("applicablePromotionsList", allApplicable.stream()
                .map(p -> "ID: " + p.getId() + " - " + p.getTitle() + " (Scope: " + p.getScope() + ", Type: " + p.getType() + ", Discount: " + p.getDiscount() + ")")
                .toList());
            
            // Check all promotions and their linked products
            List<Promotion> allActivePromotions = promotionService.getActivePromotions();
            java.util.List<String> allPromotionsDebug = new java.util.ArrayList<>();
            for (Promotion promo : allActivePromotions) {
                StringBuilder sb = new StringBuilder();
                sb.append("Promotion ID: ").append(promo.getId());
                sb.append(" | Title: ").append(promo.getTitle());
                sb.append(" | Scope: ").append(promo.getScope());
                sb.append(" | Type: ").append(promo.getType());
                sb.append(" | Discount: ").append(promo.getDiscount());
                
                try {
                    if (promo.getApplicableProducts() != null) {
                        sb.append(" | Linked Products: [");
                        sb.append(promo.getApplicableProducts().stream()
                            .map(prod -> prod.getId().toString())
                            .collect(java.util.stream.Collectors.joining(", ")));
                        sb.append("]");
                    }
                } catch (Exception e) {
                    sb.append(" | Linked Products: Error loading");
                }
                
                allPromotionsDebug.add(sb.toString());
            }
            debugInfo.put("allActivePromotionsWithProducts", allPromotionsDebug);
            
            return ResponseEntity.ok(debugInfo);
        } catch (Exception e) {
            java.util.Map<String, Object> errorInfo = new java.util.HashMap<>();
            errorInfo.put("error", e.getMessage());
            errorInfo.put("stackTrace", java.util.Arrays.toString(e.getStackTrace()));
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorInfo);
        }
    }
}
