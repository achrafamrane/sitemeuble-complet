package com.amrane.site_backend.service;

import com.amrane.site_backend.entity.Promotion;
import com.amrane.site_backend.repository.PromotionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class PromotionService {
    
    @Autowired
    private PromotionRepository promotionRepository;
    
    public List<Promotion> getAllPromotions() {
        return promotionRepository.findAll();
    }
    
    public List<Promotion> getActivePromotions() {
        return promotionRepository.findActivePromotions(LocalDateTime.now());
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
            case FIXED:
                return promotion.getDiscount();
            case SHIPPING:
                return BigDecimal.ZERO; // La livraison gratuite est gérée séparément
            default:
                return BigDecimal.ZERO;
        }
    }
}
