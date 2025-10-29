package com.amrane.site_backend.controller;

import com.amrane.site_backend.dto.ReviewDTO;
import com.amrane.site_backend.service.ReviewService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001"})
@Tag(name = "Reviews", description = "API pour la gestion des avis clients")
public class ReviewController {
    
    @Autowired
    private ReviewService reviewService;
    
    /**
     * Create a new review
     */
    @PostMapping
    @Operation(summary = "Créer un nouvel avis", description = "Permet à un client de créer un nouvel avis pour un produit")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Avis créé avec succès",
                content = @Content(mediaType = "application/json", schema = @Schema(implementation = ReviewDTO.class))),
        @ApiResponse(responseCode = "400", description = "Données invalides ou client a déjà laissé un avis"),
        @ApiResponse(responseCode = "404", description = "Produit non trouvé")
    })
    public ResponseEntity<?> createReview(@Valid @RequestBody ReviewDTO reviewDTO) {
        try {
            ReviewDTO createdReview = reviewService.createReview(reviewDTO);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdReview);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    /**
     * Get all reviews for a product (with optional pagination)
     */
    @GetMapping("/product/{productId}")
    @Operation(summary = "Obtenir les avis d'un produit", description = "Récupère les avis approuvés pour un produit avec pagination optionnelle")
    public ResponseEntity<?> getProductReviews(@PathVariable Long productId, Pageable pageable) {
        // If pagination parameters are provided, return paginated response
        if (pageable.getPageSize() != Integer.MAX_VALUE) {
            Page<ReviewDTO> reviews = reviewService.getProductReviews(productId, pageable);
            return ResponseEntity.ok(reviews);
        } else {
            // Return all reviews without pagination
            List<ReviewDTO> reviews = reviewService.getProductReviews(productId);
            return ResponseEntity.ok(reviews);
        }
    }
    
    /**
     * Get all reviews for a product with pagination (dedicated endpoint)
     */
    @GetMapping("/product/{productId}/paged")
    @Operation(summary = "Obtenir les avis d'un produit avec pagination", description = "Récupère les avis approuvés pour un produit avec pagination")
    public ResponseEntity<Page<ReviewDTO>> getProductReviewsPaged(@PathVariable Long productId, Pageable pageable) {
        Page<ReviewDTO> reviews = reviewService.getProductReviews(productId, pageable);
        return ResponseEntity.ok(reviews);
    }
    
    /**
     * Get reviews by rating for a product (with optional pagination)
     */
    @GetMapping("/product/{productId}/rating/{rating}")
    @Operation(summary = "Obtenir les avis par note", description = "Récupère les avis d'un produit filtrés par note avec pagination optionnelle")
    public ResponseEntity<?> getProductReviewsByRating(@PathVariable Long productId, @PathVariable Integer rating, Pageable pageable) {
        // If pagination parameters are provided, return paginated response
        if (pageable.getPageSize() != Integer.MAX_VALUE) {
            Page<ReviewDTO> reviews = reviewService.getProductReviewsByRating(productId, rating, pageable);
            return ResponseEntity.ok(reviews);
        } else {
            // Return all reviews without pagination
            List<ReviewDTO> reviews = reviewService.getProductReviewsByRating(productId, rating);
            return ResponseEntity.ok(reviews);
        }
    }
    
    /**
     * Get all reviews (admin only)
     */
    @GetMapping
    @Operation(summary = "Obtenir tous les avis", description = "Récupère tous les avis avec pagination (admin uniquement)")
    public ResponseEntity<Page<ReviewDTO>> getAllReviews(Pageable pageable) {
        Page<ReviewDTO> reviews = reviewService.getAllReviews(pageable);
        return ResponseEntity.ok(reviews);
    }
    
    /**
     * Get all pending reviews (admin only)
     */
    @GetMapping("/pending")
    @Operation(summary = "Obtenir les avis en attente", description = "Récupère tous les avis en attente d'approbation (admin uniquement)")
    public ResponseEntity<List<ReviewDTO>> getPendingReviews() {
        List<ReviewDTO> reviews = reviewService.getPendingReviews();
        return ResponseEntity.ok(reviews);
    }
    
    /**
     * Get review by ID (admin only)
     */
    @GetMapping("/{reviewId}")
    @Operation(summary = "Obtenir un avis par ID", description = "Récupère un avis spécifique par son ID (admin uniquement)")
    public ResponseEntity<ReviewDTO> getReviewById(@PathVariable Long reviewId) {
        try {
            ReviewDTO review = reviewService.getReviewById(reviewId);
            return ResponseEntity.ok(review);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    /**
     * Update a review (admin only)
     */
    @PutMapping("/{reviewId}")
    @Operation(summary = "Mettre à jour un avis", description = "Met à jour un avis existant (admin uniquement)")
    public ResponseEntity<?> updateReview(@PathVariable Long reviewId, @Valid @RequestBody ReviewDTO reviewDTO) {
        try {
            ReviewDTO updatedReview = reviewService.updateReview(reviewId, reviewDTO);
            return ResponseEntity.ok(updatedReview);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    /**
     * Get reviews by customer email
     */
    @GetMapping("/customer/{email}")
    @Operation(summary = "Obtenir les avis d'un client", description = "Récupère tous les avis laissés par un client")
    public ResponseEntity<List<ReviewDTO>> getCustomerReviews(@PathVariable String email) {
        List<ReviewDTO> reviews = reviewService.getCustomerReviews(email);
        return ResponseEntity.ok(reviews);
    }
    
    /**
     * Approve a review (admin only)
     */
    @PutMapping("/{reviewId}/approve")
    @Operation(summary = "Approuver un avis", description = "Approuve un avis en attente (admin uniquement)")
    public ResponseEntity<ReviewDTO> approveReview(@PathVariable Long reviewId) {
        try {
            ReviewDTO approvedReview = reviewService.approveReview(reviewId);
            return ResponseEntity.ok(approvedReview);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    /**
     * Reject a review (admin only)
     */
    @DeleteMapping("/{reviewId}/reject")
    @Operation(summary = "Rejeter un avis", description = "Rejette un avis en attente (admin uniquement)")
    public ResponseEntity<Void> rejectReview(@PathVariable Long reviewId) {
        try {
            reviewService.rejectReview(reviewId);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    /**
     * Delete a review (admin only)
     */
    @DeleteMapping("/{reviewId}")
    @Operation(summary = "Supprimer un avis", description = "Supprime définitivement un avis (admin uniquement)")
    public ResponseEntity<Void> deleteReview(@PathVariable Long reviewId) {
        try {
            reviewService.deleteReview(reviewId);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    /**
     * Get review statistics for a product
     */
    @GetMapping("/product/{productId}/statistics")
    @Operation(summary = "Obtenir les statistiques des avis", description = "Récupère les statistiques des avis pour un produit")
    public ResponseEntity<?> getProductReviewStatistics(@PathVariable Long productId) {
        try {
            Map<String, Object> statistics = reviewService.getProductReviewStatistics(productId);
            return ResponseEntity.ok(statistics);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
}
