package com.amrane.site_backend.repository;

import com.amrane.site_backend.entity.ProductImage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductImageRepository extends JpaRepository<ProductImage, Long> {
    
    /**
     * Find all images for a specific product
     */
    List<ProductImage> findByProductId(Long productId);
    
    /**
     * Find the primary image for a product
     */
    @Query("SELECT pi FROM ProductImage pi WHERE pi.product.id = :productId AND pi.isPrimary = true")
    Optional<ProductImage> findPrimaryImageByProductId(@Param("productId") Long productId);
    
    /**
     * Find all images for a product ordered by sort order
     */
    @Query("SELECT pi FROM ProductImage pi WHERE pi.product.id = :productId ORDER BY pi.sortOrder ASC")
    List<ProductImage> findByProductIdOrderBySortOrder(@Param("productId") Long productId);
    
    /**
     * Find all primary images
     */
    List<ProductImage> findByIsPrimaryTrue();
    
    /**
     * Count images for a product
     */
    long countByProductId(Long productId);
    
    /**
     * Delete all images for a product
     */
    void deleteByProductId(Long productId);
}
