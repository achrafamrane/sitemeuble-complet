package com.amrane.site_backend;

import com.amrane.site_backend.entity.Promotion;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Arrays;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Test class for the enhanced promotion system with scope-based targeting
 */
@SpringBootTest
public class PromotionScopeTest {
    
    @Test
    public void testPromotionScopeEnum() {
        // Test that all promotion scopes are properly defined
        assertNotNull(Promotion.PromotionScope.ALL_PRODUCTS);
        assertNotNull(Promotion.PromotionScope.SPECIFIC_CATEGORIES);
        assertNotNull(Promotion.PromotionScope.ALL_PACKS);
        assertNotNull(Promotion.PromotionScope.SPECIFIC_PRODUCTS);
        
        // Test display names
        assertEquals("Tous les produits", Promotion.PromotionScope.ALL_PRODUCTS.getDisplayName());
        assertEquals("Catégories spécifiques", Promotion.PromotionScope.SPECIFIC_CATEGORIES.getDisplayName());
        assertEquals("Tous les packs", Promotion.PromotionScope.ALL_PACKS.getDisplayName());
        assertEquals("Produits spécifiques", Promotion.PromotionScope.SPECIFIC_PRODUCTS.getDisplayName());
    }
    
    @Test
    public void testPromotionCreationWithScope() {
        // Test creating a promotion with ALL_PRODUCTS scope
        Promotion promotion = new Promotion();
        promotion.setTitle("Test Promotion");
        promotion.setDescription("Test Description");
        promotion.setImage("test.jpg");
        promotion.setType(Promotion.PromotionType.PERCENTAGE);
        promotion.setDiscount(new BigDecimal("10"));
        promotion.setCode("TEST10");
        promotion.setValidFrom(LocalDateTime.now());
        promotion.setValidUntil(LocalDateTime.now().plusDays(30));
        promotion.setIsActive(true);
        promotion.setMinOrderAmount(new BigDecimal("100"));
        promotion.setScope(Promotion.PromotionScope.ALL_PRODUCTS);
        promotion.setApplicableCategories(Arrays.asList());
        promotion.setApplicableProducts(Arrays.asList());
        
        assertNotNull(promotion);
        assertEquals(Promotion.PromotionScope.ALL_PRODUCTS, promotion.getScope());
        assertEquals("Test Promotion", promotion.getTitle());
    }
    
    @Test
    public void testPromotionTypeEnum() {
        // Test that all promotion types are properly defined
        assertNotNull(Promotion.PromotionType.PERCENTAGE);
        assertNotNull(Promotion.PromotionType.FIXED);
        assertNotNull(Promotion.PromotionType.SHIPPING);
        
        // Test display names
        assertEquals("Pourcentage", Promotion.PromotionType.PERCENTAGE.getDisplayName());
        assertEquals("Montant fixe", Promotion.PromotionType.FIXED.getDisplayName());
        assertEquals("Livraison gratuite", Promotion.PromotionType.SHIPPING.getDisplayName());
    }
}
