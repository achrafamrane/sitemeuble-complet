package com.amrane.site_backend.repository;

import com.amrane.site_backend.entity.Promotion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface PromotionRepository extends JpaRepository<Promotion, Long> {

    @Query("SELECT p FROM Promotion p WHERE p.isActive = true AND p.validFrom <= :now AND p.validUntil >= :now")
    List<Promotion> findActivePromotions(@Param("now") LocalDateTime now);
    
    @Query("SELECT DISTINCT p FROM Promotion p LEFT JOIN FETCH p.applicableCategories WHERE p.isActive = true AND p.validFrom <= :now AND p.validUntil >= :now")
    List<Promotion> findActivePromotionsWithCategories(@Param("now") LocalDateTime now);
    
    @Query("SELECT DISTINCT p FROM Promotion p LEFT JOIN FETCH p.applicableProducts WHERE p.isActive = true AND p.validFrom <= :now AND p.validUntil >= :now")
    List<Promotion> findActivePromotionsWithProducts(@Param("now") LocalDateTime now);
    
    @Query("SELECT p FROM Promotion p WHERE p.isActive = true AND p.validFrom <= :now AND p.validUntil >= :now")
    List<Promotion> findActivePromotionsBasic(@Param("now") LocalDateTime now);

    Optional<Promotion> findByCode(String code);
    
    @Query("SELECT p FROM Promotion p WHERE p.code = :code AND p.isActive = true AND p.validFrom <= :now AND p.validUntil >= :now")
    Optional<Promotion> findActivePromotionByCode(@Param("code") String code, @Param("now") LocalDateTime now);
    
    @Query("SELECT p FROM Promotion p WHERE p.type = :type AND p.isActive = true")
    List<Promotion> findByTypeAndActive(@Param("type") Promotion.PromotionType type);
    
    @Query("SELECT p FROM Promotion p WHERE p.isActive = true ORDER BY p.validUntil ASC")
    List<Promotion> findActivePromotionsOrderByExpiry();
    
    @Query("SELECT p FROM Promotion p WHERE p.validUntil < :now")
    List<Promotion> findExpiredPromotions(@Param("now") LocalDateTime now);
    
    boolean existsByCode(String code);
    
    // Scope-based queries
    @Query("SELECT p FROM Promotion p WHERE p.scope = :scope AND p.isActive = true AND p.validFrom <= :now AND p.validUntil >= :now")
    List<Promotion> findActivePromotionsByScope(@Param("scope") Promotion.PromotionScope scope, @Param("now") LocalDateTime now);
    
    @Query("SELECT p FROM Promotion p JOIN p.applicableCategories c WHERE c.id = :categoryId AND p.isActive = true AND p.validFrom <= :now AND p.validUntil >= :now")
    List<Promotion> findActivePromotionsForCategory(@Param("categoryId") Long categoryId, @Param("now") LocalDateTime now);
    
    @Query("SELECT p FROM Promotion p JOIN p.applicableProducts pr WHERE pr.id = :productId AND p.isActive = true AND p.validFrom <= :now AND p.validUntil >= :now")
    List<Promotion> findActivePromotionsForProduct(@Param("productId") Long productId, @Param("now") LocalDateTime now);
    
    @Query("SELECT p FROM Promotion p WHERE p.scope = 'ALL_PACKS' AND p.isActive = true AND p.validFrom <= :now AND p.validUntil >= :now")
    List<Promotion> findActivePromotionsForAllPacks(@Param("now") LocalDateTime now);
    
    @Query("SELECT p FROM Promotion p WHERE p.scope = 'ALL_PRODUCTS' AND p.isActive = true AND p.validFrom <= :now AND p.validUntil >= :now")
    List<Promotion> findActivePromotionsForAllProducts(@Param("now") LocalDateTime now);
}
