package com.amrane.site_backend.controller;

import com.amrane.site_backend.entity.ProductImage;
import com.amrane.site_backend.service.ProductImageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/product-images")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001"})
@Tag(name = "Product Image Management", description = "Operations pertaining to product images in the furniture store")
public class ProductImageController {
    
    @Autowired
    private ProductImageService productImageService;
    
    @Operation(summary = "Get all product images", description = "Retrieves all product images")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved product images",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = ProductImage.class))),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping
    public ResponseEntity<List<ProductImage>> getAllProductImages() {
        try {
            List<ProductImage> images = productImageService.getAllProductImages();
            return ResponseEntity.ok(images);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get product image by ID", description = "Retrieves a specific product image by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved the product image",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = ProductImage.class))),
        @ApiResponse(responseCode = "404", description = "Product image not found")
    })
    @GetMapping("/{id}")
    public ResponseEntity<ProductImage> getProductImageById(
            @Parameter(description = "ID of the product image to retrieve") @PathVariable Long id) {
        Optional<ProductImage> image = productImageService.getProductImageById(id);
        return image.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @Operation(summary = "Get images by product ID", description = "Retrieves all images for a specific product")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved product images",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = ProductImage.class))),
        @ApiResponse(responseCode = "404", description = "Product not found")
    })
    @GetMapping("/product/{productId}")
    public ResponseEntity<List<ProductImage>> getImagesByProductId(
            @Parameter(description = "ID of the product") @PathVariable Long productId) {
        try {
            List<ProductImage> images = productImageService.getImagesByProductId(productId);
            return ResponseEntity.ok(images);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get images by product ID ordered", description = "Retrieves all images for a specific product ordered by sort order")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved product images",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = ProductImage.class))),
        @ApiResponse(responseCode = "404", description = "Product not found")
    })
    @GetMapping("/product/{productId}/ordered")
    public ResponseEntity<List<ProductImage>> getImagesByProductIdOrdered(
            @Parameter(description = "ID of the product") @PathVariable Long productId) {
        try {
            List<ProductImage> images = productImageService.getImagesByProductIdOrdered(productId);
            return ResponseEntity.ok(images);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get primary image by product ID", description = "Retrieves the primary image for a specific product")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved the primary image",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = ProductImage.class))),
        @ApiResponse(responseCode = "404", description = "Product or primary image not found")
    })
    @GetMapping("/product/{productId}/primary")
    public ResponseEntity<ProductImage> getPrimaryImageByProductId(
            @Parameter(description = "ID of the product") @PathVariable Long productId) {
        Optional<ProductImage> image = productImageService.getPrimaryImageByProductId(productId);
        return image.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @Operation(summary = "Get all primary images", description = "Retrieves all primary images across all products")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved primary images",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = ProductImage.class)))
    })
    @GetMapping("/primary")
    public ResponseEntity<List<ProductImage>> getAllPrimaryImages() {
        try {
            List<ProductImage> images = productImageService.getAllPrimaryImages();
            return ResponseEntity.ok(images);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Create a new product image", description = "Creates a new product image in the system")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Product image successfully created",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = ProductImage.class))),
        @ApiResponse(responseCode = "400", description = "Invalid input data")
    })
    @PostMapping
    public ResponseEntity<?> createProductImage(
            @Parameter(description = "Product image data to create", required = true) 
            @Valid @RequestBody ProductImage productImage) {
        try {
            ProductImage createdImage = productImageService.createProductImage(productImage);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdImage);
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Update an existing product image", description = "Updates an existing product image by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Product image successfully updated",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = ProductImage.class))),
        @ApiResponse(responseCode = "404", description = "Product image not found"),
        @ApiResponse(responseCode = "400", description = "Invalid input data")
    })
    @PutMapping("/{id}")
    public ResponseEntity<?> updateProductImage(
            @Parameter(description = "ID of the product image to update") @PathVariable Long id,
            @Parameter(description = "Updated product image data", required = true) 
            @Valid @RequestBody ProductImage productImageDetails) {
        try {
            ProductImage updatedImage = productImageService.updateProductImage(id, productImageDetails);
            return ResponseEntity.ok(updatedImage);
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Set image as primary", description = "Sets a specific image as the primary image for its product")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Image successfully set as primary",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = ProductImage.class))),
        @ApiResponse(responseCode = "404", description = "Product image not found")
    })
    @PutMapping("/{id}/set-primary")
    public ResponseEntity<?> setAsPrimaryImage(
            @Parameter(description = "ID of the product image to set as primary") @PathVariable Long id) {
        try {
            ProductImage updatedImage = productImageService.setAsPrimaryImage(id);
            return ResponseEntity.ok(updatedImage);
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Delete a product image", description = "Deletes an existing product image by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Product image successfully deleted"),
        @ApiResponse(responseCode = "404", description = "Product image not found")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteProductImage(
            @Parameter(description = "ID of the product image to delete") @PathVariable Long id) {
        try {
            productImageService.deleteProductImage(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Delete all images for a product", description = "Deletes all images associated with a specific product")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Product images successfully deleted"),
        @ApiResponse(responseCode = "404", description = "Product not found")
    })
    @DeleteMapping("/product/{productId}")
    public ResponseEntity<?> deleteImagesByProductId(
            @Parameter(description = "ID of the product") @PathVariable Long productId) {
        try {
            productImageService.deleteImagesByProductId(productId);
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Get image count for a product", description = "Gets the number of images available for a specific product")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved image count")
    })
    @GetMapping("/product/{productId}/count")
    public ResponseEntity<Map<String, Object>> getImageCountByProductId(
            @Parameter(description = "ID of the product") @PathVariable Long productId) {
        try {
            long count = productImageService.getImageCountByProductId(productId);
            Map<String, Object> response = new HashMap<>();
            response.put("productId", productId);
            response.put("imageCount", count);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}
