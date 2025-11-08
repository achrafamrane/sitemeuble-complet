package com.amrane.site_backend.controller;

import com.amrane.site_backend.entity.PackProduct;
import com.amrane.site_backend.service.PackProductService;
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
@RequestMapping("/api/pack-products")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001"})
@Tag(name = "Pack Product Management", description = "Operations pertaining to pack-product relationships in the furniture store")
public class PackProductController {
    
    @Autowired
    private PackProductService packProductService;
    
    @Operation(summary = "Get all pack products", description = "Retrieves all pack-product relationships")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved pack products",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = PackProduct.class))),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping
    public ResponseEntity<List<PackProduct>> getAllPackProducts() {
        try {
            List<PackProduct> packProducts = packProductService.getAllPackProducts();
            return ResponseEntity.ok(packProducts);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get pack product by ID", description = "Retrieves a specific pack-product relationship by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved the pack product",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = PackProduct.class))),
        @ApiResponse(responseCode = "404", description = "Pack product not found")
    })
    @GetMapping("/{id}")
    public ResponseEntity<PackProduct> getPackProductById(
            @Parameter(description = "ID of the pack product to retrieve") @PathVariable Long id) {
        Optional<PackProduct> packProduct = packProductService.getPackProductById(id);
        return packProduct.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @Operation(summary = "Get products by pack ID", description = "Retrieves all products in a specific pack")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved products",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = PackProduct.class))),
        @ApiResponse(responseCode = "404", description = "Pack not found")
    })
    @GetMapping("/pack/{packId}")
    public ResponseEntity<List<PackProduct>> getProductsByPackId(
            @Parameter(description = "ID of the pack") @PathVariable Long packId) {
        try {
            List<PackProduct> packProducts = packProductService.getProductsByPackId(packId);
            return ResponseEntity.ok(packProducts);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get products by pack ID with details", description = "Retrieves all products in a specific pack with full product details")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved products with details",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = PackProduct.class))),
        @ApiResponse(responseCode = "404", description = "Pack not found")
    })
    @GetMapping("/pack/{packId}/with-details")
    public ResponseEntity<List<PackProduct>> getProductsByPackIdWithDetails(
            @Parameter(description = "ID of the pack") @PathVariable Long packId) {
        try {
            List<PackProduct> packProducts = packProductService.getProductsByPackIdWithDetails(packId);
            return ResponseEntity.ok(packProducts);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get packs by product ID", description = "Retrieves all packs containing a specific product")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved packs",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = PackProduct.class))),
        @ApiResponse(responseCode = "404", description = "Product not found")
    })
    @GetMapping("/product/{productId}")
    public ResponseEntity<List<PackProduct>> getPacksByProductId(
            @Parameter(description = "ID of the product") @PathVariable Long productId) {
        try {
            List<PackProduct> packProducts = packProductService.getPacksByProductId(productId);
            return ResponseEntity.ok(packProducts);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get packs by product ID with details", description = "Retrieves all packs containing a specific product with full pack details")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved packs with details",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = PackProduct.class))),
        @ApiResponse(responseCode = "404", description = "Product not found")
    })
    @GetMapping("/product/{productId}/with-details")
    public ResponseEntity<List<PackProduct>> getPacksByProductIdWithDetails(
            @Parameter(description = "ID of the product") @PathVariable Long productId) {
        try {
            List<PackProduct> packProducts = packProductService.getPacksByProductIdWithDetails(productId);
            return ResponseEntity.ok(packProducts);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Create a new pack product relationship", description = "Creates a new pack-product relationship in the system")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Pack product relationship successfully created",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = PackProduct.class))),
        @ApiResponse(responseCode = "400", description = "Invalid input data")
    })
    @PostMapping
    public ResponseEntity<?> createPackProduct(
            @Parameter(description = "Pack product data to create", required = true) 
            @Valid @RequestBody PackProduct packProduct) {
        try {
            PackProduct createdPackProduct = packProductService.createPackProduct(packProduct);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdPackProduct);
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Update an existing pack product relationship", description = "Updates an existing pack-product relationship by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Pack product relationship successfully updated",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = PackProduct.class))),
        @ApiResponse(responseCode = "404", description = "Pack product relationship not found"),
        @ApiResponse(responseCode = "400", description = "Invalid input data")
    })
    @PutMapping("/{id}")
    public ResponseEntity<?> updatePackProduct(
            @Parameter(description = "ID of the pack product to update") @PathVariable Long id,
            @Parameter(description = "Updated pack product data", required = true) 
            @Valid @RequestBody PackProduct packProductDetails) {
        try {
            PackProduct updatedPackProduct = packProductService.updatePackProduct(id, packProductDetails);
            return ResponseEntity.ok(updatedPackProduct);
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Delete a pack product relationship", description = "Deletes an existing pack-product relationship by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Pack product relationship successfully deleted"),
        @ApiResponse(responseCode = "404", description = "Pack product relationship not found")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePackProduct(
            @Parameter(description = "ID of the pack product to delete") @PathVariable Long id) {
        try {
            packProductService.deletePackProduct(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Delete all products from a pack", description = "Deletes all products from a specific pack")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "All products successfully removed from pack"),
        @ApiResponse(responseCode = "404", description = "Pack not found")
    })
    @DeleteMapping("/pack/{packId}/all")
    public ResponseEntity<?> deleteAllProductsFromPack(
            @Parameter(description = "ID of the pack") @PathVariable Long packId) {
        try {
            packProductService.deleteAllProductsFromPack(packId);
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Delete a specific product from a pack", description = "Deletes a specific product from a pack")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Product successfully removed from pack"),
        @ApiResponse(responseCode = "404", description = "Pack or product not found")
    })
    @DeleteMapping("/pack/{packId}/product/{productId}")
    public ResponseEntity<?> deleteProductFromPack(
            @Parameter(description = "ID of the pack") @PathVariable Long packId,
            @Parameter(description = "ID of the product") @PathVariable Long productId) {
        try {
            packProductService.deleteProductFromPack(packId, productId);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Check if product is in pack", description = "Checks if a specific product is in a pack")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully checked relationship")
    })
    @GetMapping("/pack/{packId}/product/{productId}/exists")
    public ResponseEntity<Map<String, Object>> isProductInPack(
            @Parameter(description = "ID of the pack") @PathVariable Long packId,
            @Parameter(description = "ID of the product") @PathVariable Long productId) {
        try {
            boolean exists = packProductService.isProductInPack(packId, productId);
            Map<String, Object> response = new HashMap<>();
            response.put("packId", packId);
            response.put("productId", productId);
            response.put("exists", exists);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Get product count in pack", description = "Gets the number of products in a specific pack")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved product count")
    })
    @GetMapping("/pack/{packId}/count")
    public ResponseEntity<Map<String, Object>> getProductCountInPack(
            @Parameter(description = "ID of the pack") @PathVariable Long packId) {
        try {
            long count = packProductService.getProductCountInPack(packId);
            Map<String, Object> response = new HashMap<>();
            response.put("packId", packId);
            response.put("productCount", count);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Get pack count for product", description = "Gets the number of packs containing a specific product")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved pack count")
    })
    @GetMapping("/product/{productId}/count")
    public ResponseEntity<Map<String, Object>> getPackCountForProduct(
            @Parameter(description = "ID of the product") @PathVariable Long productId) {
        try {
            long count = packProductService.getPackCountForProduct(productId);
            Map<String, Object> response = new HashMap<>();
            response.put("productId", productId);
            response.put("packCount", count);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}
