package com.amrane.site_backend.service;

import com.amrane.site_backend.dto.ReviewDTO;
import com.amrane.site_backend.entity.Product;
import com.amrane.site_backend.entity.Review;
import com.amrane.site_backend.repository.ProductRepository;
import com.amrane.site_backend.repository.ReviewRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class ReviewService {
    
    @Autowired
    private ReviewRepository reviewRepository;
    
    @Autowired
    private ProductRepository productRepository;
    
    
    /**
     * Create a new review
     */
    public ReviewDTO createReview(ReviewDTO reviewDTO) {
        // Check if customer already reviewed this product
        if (reviewRepository.existsByProductIdAndCustomerEmail(reviewDTO.getProductId(), reviewDTO.getCustomerEmail())) {
            throw new IllegalArgumentException("Vous avez déjà laissé un avis pour ce produit");
        }
        
        // Validate product exists
        Optional<Product> productOpt = productRepository.findById(reviewDTO.getProductId());
        if (productOpt.isEmpty()) {
            throw new IllegalArgumentException("Produit non trouvé");
        }
        
        Product product = productOpt.get();
        
        // Create review
        Review review = new Review();
        review.setProduct(product);
        review.setCustomerName(reviewDTO.getCustomerName());
        review.setCustomerEmail(reviewDTO.getCustomerEmail());
        review.setRating(reviewDTO.getRating());
        review.setComment(reviewDTO.getComment());
        review.setVerified(true);
        review.setApproved(true); // Reviews need approval
        
        Review savedReview = reviewRepository.save(review);
        
        // Update product rating and review count (will be recalculated when approved)
        updateProductRating(reviewDTO.getProductId());
        
        return convertToDTO(savedReview);
    }
    
    /**
     * Get all approved reviews for a product
     */
    @Transactional(readOnly = true)
    public List<ReviewDTO> getProductReviews(Long productId) {
        List<Review> reviews = reviewRepository.findByProductIdAndApprovedTrueOrderByCreatedAtDesc(productId);
        return reviews.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Get all approved reviews for a product with pagination
     */
    @Transactional(readOnly = true)
    public Page<ReviewDTO> getProductReviews(Long productId, Pageable pageable) {
        Page<Review> reviews = reviewRepository.findByProductIdAndApprovedTrueOrderByCreatedAtDesc(productId, pageable);
        return reviews.map(this::convertToDTO);
    }
    
    /**
     * Get reviews by rating for a product
     */
    @Transactional(readOnly = true)
    public List<ReviewDTO> getProductReviewsByRating(Long productId, Integer rating) {
        List<Review> reviews = reviewRepository.findByProductIdAndRatingAndApprovedTrueOrderByCreatedAtDesc(productId, rating);
        return reviews.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Get reviews by rating for a product with pagination
     */
    @Transactional(readOnly = true)
    public Page<ReviewDTO> getProductReviewsByRating(Long productId, Integer rating, Pageable pageable) {
        Page<Review> reviews = reviewRepository.findByProductIdAndRatingAndApprovedTrueOrderByCreatedAtDesc(productId, rating, pageable);
        return reviews.map(this::convertToDTO);
    }
    
    /**
     * Get all reviews for admin
     */
    @Transactional(readOnly = true)
    public Page<ReviewDTO> getAllReviews(Pageable pageable) {
        Page<Review> reviews = reviewRepository.findAll(pageable);
        return reviews.map(this::convertToDTO);
    }
    
    /**
     * Get all pending reviews for admin
     */
    @Transactional(readOnly = true)
    public List<ReviewDTO> getPendingReviews() {
        List<Review> reviews = reviewRepository.findByApprovedFalseOrderByCreatedAtDesc();
        return reviews.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Get review by ID
     */
    @Transactional(readOnly = true)
    public ReviewDTO getReviewById(Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new IllegalArgumentException("Avis non trouvé"));
        return convertToDTO(review);
    }
    
    /**
     * Update a review
     */
    public ReviewDTO updateReview(Long reviewId, ReviewDTO reviewDTO) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new IllegalArgumentException("Avis non trouvé"));
        
        // Update fields
        if (reviewDTO.getCustomerName() != null) {
            review.setCustomerName(reviewDTO.getCustomerName());
        }
        if (reviewDTO.getCustomerEmail() != null) {
            review.setCustomerEmail(reviewDTO.getCustomerEmail());
        }
        if (reviewDTO.getRating() != null) {
            review.setRating(reviewDTO.getRating());
        }
        if (reviewDTO.getComment() != null) {
            review.setComment(reviewDTO.getComment());
        }
        if (reviewDTO.getApproved() != null) {
            boolean wasApproved = review.getApproved();
            review.setApproved(reviewDTO.getApproved());
            
            // Update product rating if approval status changed
            if (wasApproved != reviewDTO.getApproved()) {
                updateProductRating(review.getProduct().getId());
            }
        }
        if (reviewDTO.getVerified() != null) {
            review.setVerified(reviewDTO.getVerified());
        }
        
        Review savedReview = reviewRepository.save(review);
        
        // Update product rating if rating changed
        if (reviewDTO.getRating() != null && review.getApproved()) {
            updateProductRating(review.getProduct().getId());
        }
        
        return convertToDTO(savedReview);
    }
    
    /**
     * Get all reviews by customer email
     */
    @Transactional(readOnly = true)
    public List<ReviewDTO> getCustomerReviews(String customerEmail) {
        List<Review> reviews = reviewRepository.findByCustomerEmailOrderByCreatedAtDesc(customerEmail);
        return reviews.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Approve a review
     */
    public ReviewDTO approveReview(Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new IllegalArgumentException("Avis non trouvé"));
        
        review.setApproved(true);
        Review savedReview = reviewRepository.save(review);
        
        // Update product rating after approval
        updateProductRating(review.getProduct().getId());
        
        return convertToDTO(savedReview);
    }
    
    /**
     * Reject a review
     */
    public void rejectReview(Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new IllegalArgumentException("Avis non trouvé"));
        
        reviewRepository.delete(review);
    }
    
    /**
     * Delete a review
     */
    public void deleteReview(Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new IllegalArgumentException("Avis non trouvé"));
        
        Long productId = review.getProduct().getId();
        reviewRepository.delete(review);
        
        // Update product rating after deletion
        updateProductRating(productId);
    }
    
    /**
     * Update product rating based on approved reviews
     */
    private void updateProductRating(Long productId) {
        Optional<Product> productOpt = productRepository.findById(productId);
        if (productOpt.isPresent()) {
            Product product = productOpt.get();
            
            // Get average rating from approved reviews
            Double averageRating = reviewRepository.getAverageRatingByProductId(productId);
            if (averageRating != null) {
                product.setRating(BigDecimal.valueOf(averageRating).setScale(1, java.math.RoundingMode.HALF_UP));
            } else {
                product.setRating(BigDecimal.ZERO);
            }
            
            // Get review count
            Long reviewCount = reviewRepository.countByProductIdAndApprovedTrue(productId);
            product.setReviewCount(reviewCount.intValue());
            
            productRepository.save(product);
        }
    }
    
    /**
     * Get review statistics for a product
     */
    @Transactional(readOnly = true)
    public Map<String, Object> getProductReviewStatistics(Long productId) {
        // Validate product exists
        Optional<Product> productOpt = productRepository.findById(productId);
        if (productOpt.isEmpty()) {
            throw new IllegalArgumentException("Produit non trouvé");
        }
        
        // Get approved reviews for the product
        List<Review> reviews = reviewRepository.findByProductIdAndApprovedTrueOrderByCreatedAtDesc(productId);
        
        Map<String, Object> statistics = new HashMap<>();
        
        if (reviews.isEmpty()) {
            // Return empty statistics when no reviews
            statistics.put("totalReviews", 0);
            statistics.put("averageRating", 0.0);
            statistics.put("ratingCounts", new HashMap<Integer, Integer>());
        } else {
            // Calculate statistics
            int totalReviews = reviews.size();
            double averageRating = reviews.stream()
                    .mapToInt(Review::getRating)
                    .average()
                    .orElse(0.0);
            
            // Count ratings
            Map<Integer, Integer> ratingCounts = new HashMap<>();
            for (int i = 1; i <= 5; i++) {
                ratingCounts.put(i, 0);
            }
            
            for (Review review : reviews) {
                ratingCounts.put(review.getRating(), ratingCounts.get(review.getRating()) + 1);
            }
            
            statistics.put("totalReviews", totalReviews);
            statistics.put("averageRating", Math.round(averageRating * 10.0) / 10.0);
            statistics.put("ratingCounts", ratingCounts);
        }
        
        return statistics;
    }
    
    /**
     * Convert Review entity to ReviewDTO
     */
    private ReviewDTO convertToDTO(Review review) {
        ReviewDTO dto = new ReviewDTO();
        dto.setId(review.getId());
        dto.setProductId(review.getProduct().getId());
        dto.setProductName(review.getProduct().getName());
        dto.setCustomerName(review.getCustomerName());
        dto.setCustomerEmail(review.getCustomerEmail());
        dto.setRating(review.getRating());
        dto.setComment(review.getComment());
        dto.setVerified(review.getVerified());
        dto.setApproved(review.getApproved());
        dto.setCreatedAt(review.getCreatedAt());
        dto.setUpdatedAt(review.getUpdatedAt());
        return dto;
    }
}
