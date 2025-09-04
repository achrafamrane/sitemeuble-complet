package com.amrane.site_backend.repository;

import com.amrane.site_backend.entity.Pack;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface PackRepository extends JpaRepository<Pack, Long> {
    
    @Query("SELECT p FROM Pack p WHERE p.isAvailable = true")
    List<Pack> findAvailablePacks();
    
    @Query("SELECT p FROM Pack p WHERE p.category = :category AND p.isAvailable = true")
    List<Pack> findByCategoryAndAvailable(@Param("category") String category);
    
    @Query("SELECT p FROM Pack p WHERE p.isAvailable = true AND (p.validUntil IS NULL OR p.validUntil >= :now)")
    List<Pack> findValidPacks(@Param("now") LocalDateTime now);
    
    @Query("SELECT p FROM Pack p WHERE p.savings > 0 ORDER BY p.savings DESC")
    List<Pack> findPacksOrderBySavings();
    
    @Query("SELECT p FROM Pack p WHERE p.name LIKE %:name%")
    List<Pack> findByNameContaining(@Param("name") String name);
}
