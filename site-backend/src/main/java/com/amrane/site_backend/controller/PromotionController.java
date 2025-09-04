package com.amrane.site_backend.controller;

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
    public ResponseEntity<List<Promotion>> getAllPromotions() {
        List<Promotion> promotions = promotionService.getAllPromotions();
        return ResponseEntity.ok(promotions);
    }
    
    @GetMapping("/active")
    public ResponseEntity<List<Promotion>> getActivePromotions() {
        List<Promotion> promotions = promotionService.getActivePromotions();
        return ResponseEntity.ok(promotions);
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
    public ResponseEntity<List<Promotion>> getPromotionsByType(@PathVariable Promotion.PromotionType type) {
        List<Promotion> promotions = promotionService.getPromotionsByType(type);
        return ResponseEntity.ok(promotions);
    }
    
    @GetMapping("/active/expiry")
    public ResponseEntity<List<Promotion>> getActivePromotionsOrderByExpiry() {
        List<Promotion> promotions = promotionService.getActivePromotionsOrderByExpiry();
        return ResponseEntity.ok(promotions);
    }
    
    @GetMapping("/expired")
    public ResponseEntity<List<Promotion>> getExpiredPromotions() {
        List<Promotion> promotions = promotionService.getExpiredPromotions();
        return ResponseEntity.ok(promotions);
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
}
