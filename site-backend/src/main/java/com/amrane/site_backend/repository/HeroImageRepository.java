package com.amrane.site_backend.repository;

import com.amrane.site_backend.entity.HeroImage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface HeroImageRepository extends JpaRepository<HeroImage, Long> {
    
    /**
     * Find the primary hero image
     */
    @Query("SELECT hi FROM HeroImage hi WHERE hi.isPrimary = true ORDER BY hi.sortOrder ASC")
    Optional<HeroImage> findPrimaryHeroImage();
    
    /**
     * Find all hero images ordered by sort order
     */
    @Query("SELECT hi FROM HeroImage hi ORDER BY hi.sortOrder ASC, hi.updatedAt DESC")
    List<HeroImage> findAllOrdered();
    
    /**
     * Find all primary hero images
     */
    List<HeroImage> findByIsPrimaryTrue();
    
    /**
     * Find all hero images ordered by sort order (ascending)
     */
    List<HeroImage> findAllByOrderBySortOrderAsc();
    
    /**
     * Count hero images
     */
    long count();
}

