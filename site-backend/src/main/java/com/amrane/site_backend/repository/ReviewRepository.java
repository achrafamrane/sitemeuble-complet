package com.amrane.site_backend.repository;

import com.amrane.site_backend.entity.Review;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    
    /**
     * Find all reviews for a specific product
     */
    @Query("SELECT r FROM Review r WHERE r.product.id = :productId AND r.approved = true ORDER BY r.createdAt DESC")
    List<Review> findByProductIdAndApprovedTrueOrderByCreatedAtDesc(@Param("productId") Long productId);
    
    /**
     * Find all reviews for a specific product with pagination
     */
    @Query("SELECT r FROM Review r WHERE r.product.id = :productId AND r.approved = true ORDER BY r.createdAt DESC")
    Page<Review> findByProductIdAndApprovedTrueOrderByCreatedAtDesc(@Param("productId") Long productId, Pageable pageable);
    
    /**
     * Find all reviews by rating for a specific product
     */
    @Query("SELECT r FROM Review r WHERE r.product.id = :productId AND r.rating = :rating AND r.approved = true ORDER BY r.createdAt DESC")
    List<Review> findByProductIdAndRatingAndApprovedTrueOrderByCreatedAtDesc(@Param("productId") Long productId, @Param("rating") Integer rating);
    
    /**
     * Find all reviews by rating for a specific product with pagination
     */
    @Query("SELECT r FROM Review r WHERE r.product.id = :productId AND r.rating = :rating AND r.approved = true ORDER BY r.createdAt DESC")
    Page<Review> findByProductIdAndRatingAndApprovedTrueOrderByCreatedAtDesc(@Param("productId") Long productId, @Param("rating") Integer rating, Pageable pageable);
    
    /**
     * Find all reviews by customer email
     */
    List<Review> findByCustomerEmailOrderByCreatedAtDesc(String customerEmail);
    
    /**
     * Find all pending reviews (not approved)
     */
    List<Review> findByApprovedFalseOrderByCreatedAtDesc();
    
    /**
     * Find all verified reviews
     */
    List<Review> findByVerifiedTrueAndApprovedTrueOrderByCreatedAtDesc();
    
    /**
     * Count reviews for a specific product
     */
    @Query("SELECT COUNT(r) FROM Review r WHERE r.product.id = :productId AND r.approved = true")
    Long countByProductIdAndApprovedTrue(@Param("productId") Long productId);
    
    /**
     * Check if customer already reviewed a product
     */
    boolean existsByProductIdAndCustomerEmail(Long productId, String customerEmail);
    
    /**
     * Get average rating for a product
     */
    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.product.id = :productId AND r.approved = true")
    Double getAverageRatingByProductId(@Param("productId") Long productId);
}
