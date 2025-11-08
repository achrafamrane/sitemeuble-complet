package com.amrane.site_backend.service;

import com.amrane.site_backend.entity.Promotion;
import com.amrane.site_backend.entity.Category;
import com.amrane.site_backend.entity.Product;
import com.amrane.site_backend.repository.PromotionRepository;
import com.amrane.site_backend.repository.CategoryRepository;
import com.amrane.site_backend.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class PromotionService {
    
    @Autowired
    private PromotionRepository promotionRepository;
    
    @Autowired
    private CategoryRepository categoryRepository;
    
    @Autowired
    private ProductRepository productRepository;
    
    @Autowired
    private FileStorageService fileStorageService;
    
    public List<Promotion> getAllPromotions() {
        return promotionRepository.findAll();
    }
    
    @Transactional(readOnly = true)
    public List<Promotion> getActivePromotions() {
        List<Promotion> promotions = promotionRepository.findActivePromotionsBasic(LocalDateTime.now());
        
        // Handle promotions with null scope (for backward compatibility)
        for (Promotion promotion : promotions) {
            if (promotion.getScope() == null) {
                promotion.setScope(Promotion.PromotionScope.ALL_PRODUCTS);
            }
        }
        
        return promotions;
    }
    
    @Transactional(readOnly = true)
    public long getActivePromotionsCount() {
        return promotionRepository.findActivePromotionsBasic(LocalDateTime.now()).size();
    }
    
    public Optional<Promotion> getPromotionById(Long id) {
        return promotionRepository.findById(id);
    }
    
    public Optional<Promotion> getPromotionByCode(String code) {
        return promotionRepository.findByCode(code);
    }
    
    public Optional<Promotion> getActivePromotionByCode(String code) {
        return promotionRepository.findActivePromotionByCode(code, LocalDateTime.now());
    }
    
    public List<Promotion> getPromotionsByType(Promotion.PromotionType type) {
        return promotionRepository.findByTypeAndActive(type);
    }
    
    public List<Promotion> getActivePromotionsOrderByExpiry() {
        return promotionRepository.findActivePromotionsOrderByExpiry();
    }
    
    public List<Promotion> getExpiredPromotions() {
        return promotionRepository.findExpiredPromotions(LocalDateTime.now());
    }
    
    public Promotion createPromotion(Promotion promotion) {
        if (promotion.getCode() != null && promotionRepository.existsByCode(promotion.getCode())) {
            throw new RuntimeException("Une promotion avec ce code existe déjà");
        }
        
        // Set default scope if not provided
        if (promotion.getScope() == null) {
            promotion.setScope(Promotion.PromotionScope.ALL_PRODUCTS);
        }
        
        return promotionRepository.save(promotion);
    }
    
    public Promotion updatePromotion(Long id, Promotion promotionDetails) {
        Promotion promotion = promotionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Promotion non trouvée avec l'ID: " + id));
        
        // Vérifier si le code existe déjà pour une autre promotion
        if (promotionDetails.getCode() != null && 
            !promotion.getCode().equals(promotionDetails.getCode()) && 
            promotionRepository.existsByCode(promotionDetails.getCode())) {
            throw new RuntimeException("Une promotion avec ce code existe déjà");
        }
        
        // Delete old image file if it's being replaced or removed
        if (promotion.getImage() != null && !promotion.getImage().isEmpty()) {
            String newImage = promotionDetails.getImage();
            boolean imageChanged = (newImage == null || newImage.isEmpty() || !promotion.getImage().equals(newImage));
            
            if (imageChanged) {
                try {
                    fileStorageService.deleteFile(promotion.getImage());
                    System.out.println("Deleted old promotion image: " + promotion.getImage());
                } catch (Exception e) {
                    System.err.println("Failed to delete old promotion image: " + e.getMessage());
                }
            }
        }
        
        promotion.setTitle(promotionDetails.getTitle());
        promotion.setDescription(promotionDetails.getDescription());
        promotion.setImage(promotionDetails.getImage());
        promotion.setType(promotionDetails.getType());
        promotion.setDiscount(promotionDetails.getDiscount());
        promotion.setCode(promotionDetails.getCode());
        promotion.setValidFrom(promotionDetails.getValidFrom());
        promotion.setValidUntil(promotionDetails.getValidUntil());
        promotion.setIsActive(promotionDetails.getIsActive());
        promotion.setMinOrderAmount(promotionDetails.getMinOrderAmount());
        promotion.setApplicableCategories(promotionDetails.getApplicableCategories());
        
        return promotionRepository.save(promotion);
    }
    
    public void deletePromotion(Long id) {
        Promotion promotion = promotionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Promotion non trouvée avec l'ID: " + id));
        
        // Delete promotion image file if exists
        if (promotion.getImage() != null && !promotion.getImage().isEmpty()) {
            try {
                fileStorageService.deleteFile(promotion.getImage());
                System.out.println("Deleted promotion image: " + promotion.getImage());
            } catch (Exception e) {
                System.err.println("Failed to delete promotion image: " + e.getMessage());
            }
        }
        
        promotionRepository.delete(promotion);
    }
    
    public Promotion togglePromotionStatus(Long id) {
        Promotion promotion = promotionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Promotion non trouvée avec l'ID: " + id));
        
        promotion.setIsActive(!promotion.getIsActive());
        
        return promotionRepository.save(promotion);
    }
    
    public boolean validatePromotionCode(String code, BigDecimal orderAmount) {
        Optional<Promotion> promotionOpt = getActivePromotionByCode(code);
        
        if (promotionOpt.isEmpty()) {
            return false;
        }
        
        Promotion promotion = promotionOpt.get();
        
        // Vérifier le montant minimum de commande
        if (promotion.getMinOrderAmount() != null && 
            orderAmount.compareTo(promotion.getMinOrderAmount()) < 0) {
            return false;
        }
        
        return true;
    }
    
    public BigDecimal calculateDiscount(String code, BigDecimal orderAmount) {
        Optional<Promotion> promotionOpt = getActivePromotionByCode(code);
        
        if (promotionOpt.isEmpty()) {
            return BigDecimal.ZERO;
        }
        
        Promotion promotion = promotionOpt.get();
        
        if (!validatePromotionCode(code, orderAmount)) {
            return BigDecimal.ZERO;
        }
        
        switch (promotion.getType()) {
            case PERCENTAGE:
                return orderAmount.multiply(promotion.getDiscount().divide(BigDecimal.valueOf(100)));
            case FIXED_AMOUNT:
                return promotion.getDiscount();
            case FREE_SHIPPING:
                return BigDecimal.ZERO; // La livraison gratuite est gérée séparément
            default:
                return BigDecimal.ZERO;
        }
    }
    
    // Scope-based promotion methods
    public List<Promotion> getActivePromotionsByScope(Promotion.PromotionScope scope) {
        return promotionRepository.findActivePromotionsByScope(scope, LocalDateTime.now());
    }
    
    public List<Promotion> getActivePromotionsForCategory(Long categoryId) {
        return promotionRepository.findActivePromotionsForCategory(categoryId, LocalDateTime.now());
    }
    
    public List<Promotion> getActivePromotionsForProduct(Long productId) {
        System.out.println("PromotionService.getActivePromotionsForProduct: Querying for product ID: " + productId);
        List<Promotion> promotions = promotionRepository.findActivePromotionsForProduct(productId, LocalDateTime.now());
        System.out.println("PromotionService.getActivePromotionsForProduct: Found " + promotions.size() + " promotions for product " + productId);
        promotions.forEach(p -> {
            System.out.println("  - Promotion ID: " + p.getId() + ", Title: " + p.getTitle() + 
                              ", Scope: " + p.getScope() + ", Type: " + p.getType() + 
                              ", Discount: " + p.getDiscount());
        });
        return promotions;
    }
    
    public List<Promotion> getActivePromotionsForAllPacks() {
        return promotionRepository.findActivePromotionsForAllPacks(LocalDateTime.now());
    }
    
    public List<Promotion> getActivePromotionsForAllProducts() {
        return promotionRepository.findActivePromotionsForAllProducts(LocalDateTime.now());
    }
    
    public List<Promotion> getApplicablePromotionsForProduct(Long productId) {
        List<Promotion> applicablePromotions = new ArrayList<>();
        
        // Get promotions for all products
        applicablePromotions.addAll(getActivePromotionsForAllProducts());
        
        // Get promotions for specific product
        applicablePromotions.addAll(getActivePromotionsForProduct(productId));
        
        // Get promotions for product's category
        // Note: This would require fetching the product first to get its category
        // For now, we'll return the promotions we found
        
        return applicablePromotions;
    }
    
    public List<Promotion> getApplicablePromotionsForPack() {
        return getActivePromotionsForAllPacks();
    }
    
    public Promotion createPromotionWithScope(Promotion promotion, List<Long> categoryIds, List<Long> productIds) {
        // Validate scope-specific requirements
        if (promotion.getScope() == Promotion.PromotionScope.SPECIFIC_CATEGORIES && 
            (categoryIds == null || categoryIds.isEmpty())) {
            throw new IllegalArgumentException("Category IDs are required for SPECIFIC_CATEGORIES scope");
        }
        
        if (promotion.getScope() == Promotion.PromotionScope.SPECIFIC_PRODUCTS && 
            (productIds == null || productIds.isEmpty())) {
            throw new IllegalArgumentException("Product IDs are required for SPECIFIC_PRODUCTS scope");
        }
        
        // Set default scope if not provided
        if (promotion.getScope() == null) {
            promotion.setScope(Promotion.PromotionScope.ALL_PRODUCTS);
        }
        
        // Check for duplicate code
        if (promotion.getCode() != null && promotionRepository.existsByCode(promotion.getCode())) {
            throw new RuntimeException("Une promotion avec ce code existe déjà");
        }
        
        // Associate categories if specified
        if (promotion.getScope() == Promotion.PromotionScope.SPECIFIC_CATEGORIES && categoryIds != null && !categoryIds.isEmpty()) {
            List<Category> categories = categoryRepository.findAllById(categoryIds);
            if (categories.size() != categoryIds.size()) {
                throw new IllegalArgumentException("Some categories were not found");
            }
            promotion.setApplicableCategories(categories);
        }
        
        // Associate products if specified
        if (promotion.getScope() == Promotion.PromotionScope.SPECIFIC_PRODUCTS && productIds != null && !productIds.isEmpty()) {
            List<Product> products = productRepository.findAllById(productIds);
            if (products.size() != productIds.size()) {
                throw new IllegalArgumentException("Some products were not found");
            }
            promotion.setApplicableProducts(products);
        }
        
        return promotionRepository.save(promotion);
    }
    
    // Methods to get promotions with specific collections when needed
    @Transactional(readOnly = true)
    public List<Promotion> getActivePromotionsWithCategories() {
        return promotionRepository.findActivePromotionsWithCategories(LocalDateTime.now());
    }
    
    @Transactional(readOnly = true)
    public List<Promotion> getActivePromotionsWithProducts() {
        return promotionRepository.findActivePromotionsWithProducts(LocalDateTime.now());
    }
    
    /**
     * Get the best applicable promotion for a product
     * Returns the promotion with the highest actual discount amount for the given price
     */
    @Transactional(readOnly = true)
    public Optional<Promotion> getBestPromotionForProduct(Long productId, Long categoryId, BigDecimal productPrice) {
        System.out.println("PromotionService: Finding best promotion for product ID: " + productId + 
                          ", Category ID: " + categoryId + ", Price: " + productPrice);
        
        List<Promotion> applicablePromotions = new ArrayList<>();
        
        // Get promotions for all products
        List<Promotion> allProductsPromotions = getActivePromotionsForAllProducts();
        System.out.println("PromotionService: Found " + allProductsPromotions.size() + " promotions for ALL_PRODUCTS");
        applicablePromotions.addAll(allProductsPromotions);
        
        // Get promotions for specific product
        if (productId != null) {
            List<Promotion> specificProductPromotions = getActivePromotionsForProduct(productId);
            System.out.println("PromotionService: Found " + specificProductPromotions.size() + " promotions for SPECIFIC_PRODUCTS");
            applicablePromotions.addAll(specificProductPromotions);
        }
        
        // Get promotions for product's category
        if (categoryId != null) {
            List<Promotion> categoryPromotions = getActivePromotionsForCategory(categoryId);
            System.out.println("PromotionService: Found " + categoryPromotions.size() + " promotions for SPECIFIC_CATEGORIES");
            applicablePromotions.addAll(categoryPromotions);
        }
        
        System.out.println("PromotionService: Total applicable promotions: " + applicablePromotions.size());
        
        // Filter only percentage and fixed amount promotions
        List<Promotion> validPromotions = applicablePromotions.stream()
                .filter(p -> p.getType() == Promotion.PromotionType.PERCENTAGE || 
                            p.getType() == Promotion.PromotionType.FIXED_AMOUNT)
                .toList();
        
        System.out.println("PromotionService: Valid promotions (PERCENTAGE or FIXED_AMOUNT): " + validPromotions.size());
        
        if (validPromotions.isEmpty()) {
            System.out.println("PromotionService: No valid promotions found");
            return Optional.empty();
        }
        
        // If we don't have a price, just return the first promotion
        if (productPrice == null) {
            System.out.println("PromotionService: No price provided, returning first promotion");
            return Optional.of(validPromotions.get(0));
        }
        
        // Return the promotion with the highest actual discount amount
        Optional<Promotion> bestPromotion = validPromotions.stream()
                .max((p1, p2) -> {
                    BigDecimal amount1 = calculatePromotionAmount(p1, productPrice);
                    BigDecimal amount2 = calculatePromotionAmount(p2, productPrice);
                    return amount1.compareTo(amount2);
                });
        
        if (bestPromotion.isPresent()) {
            Promotion promo = bestPromotion.get();
            System.out.println("PromotionService: Best promotion found: " + promo.getTitle() + 
                              " (Type: " + promo.getType() + ", Discount: " + promo.getDiscount() + ")");
        }
        
        return bestPromotion;
    }
    
    /**
     * Get the best applicable promotion for a pack
     * Returns the promotion with the highest actual discount amount for the given price
     */
    @Transactional(readOnly = true)
    public Optional<Promotion> getBestPromotionForPack(BigDecimal packPrice) {
        List<Promotion> applicablePromotions = getActivePromotionsForAllPacks();
        
        // Filter only percentage and fixed amount promotions
        List<Promotion> validPromotions = applicablePromotions.stream()
                .filter(p -> p.getType() == Promotion.PromotionType.PERCENTAGE || 
                            p.getType() == Promotion.PromotionType.FIXED_AMOUNT)
                .toList();
        
        if (validPromotions.isEmpty()) {
            return Optional.empty();
        }
        
        // If we don't have a price, just return the first promotion
        if (packPrice == null) {
            return Optional.of(validPromotions.get(0));
        }
        
        // Return the promotion with the highest actual discount amount
        return validPromotions.stream()
                .max((p1, p2) -> {
                    BigDecimal amount1 = calculatePromotionAmount(p1, packPrice);
                    BigDecimal amount2 = calculatePromotionAmount(p2, packPrice);
                    return amount1.compareTo(amount2);
                });
    }
    
    /**
     * Calculate promotion amount for a given price
     */
    public BigDecimal calculatePromotionAmount(Promotion promotion, BigDecimal price) {
        if (promotion == null || price == null) {
            return BigDecimal.ZERO;
        }
        
        switch (promotion.getType()) {
            case PERCENTAGE:
                return price.multiply(promotion.getDiscount()).divide(BigDecimal.valueOf(100), 2, java.math.RoundingMode.HALF_UP);
            case FIXED_AMOUNT:
                // Return the discount amount, but not more than the price itself
                return promotion.getDiscount().min(price);
            default:
                return BigDecimal.ZERO;
        }
    }
    
    /**
     * Calculate promotional price after applying the promotion
     */
    public BigDecimal calculatePromotionalPrice(Promotion promotion, BigDecimal price) {
        if (promotion == null || price == null) {
            return price;
        }
        
        BigDecimal promotionAmount = calculatePromotionAmount(promotion, price);
        BigDecimal promotionalPrice = price.subtract(promotionAmount);
        
        // Ensure the promotional price is not negative
        return promotionalPrice.max(BigDecimal.ZERO);
    }
}
