package com.amrane.site_backend.controller;

import com.amrane.site_backend.entity.ProductColor;
import com.amrane.site_backend.service.ProductColorService;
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
@RequestMapping("/api/product-colors")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001"})
@Tag(name = "Product Color Management", description = "Operations pertaining to product colors in the furniture store")
public class ProductColorController {
    
    @Autowired
    private ProductColorService productColorService;
    
    @Operation(summary = "Get all product colors", description = "Retrieves all product colors")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved product colors",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = ProductColor.class))),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping
    public ResponseEntity<List<ProductColor>> getAllProductColors() {
        try {
            List<ProductColor> colors = productColorService.getAllProductColors();
            return ResponseEntity.ok(colors);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get product color by ID", description = "Retrieves a specific product color by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved the product color",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = ProductColor.class))),
        @ApiResponse(responseCode = "404", description = "Product color not found")
    })
    @GetMapping("/{id}")
    public ResponseEntity<ProductColor> getProductColorById(
            @Parameter(description = "ID of the product color to retrieve") @PathVariable Long id) {
        Optional<ProductColor> color = productColorService.getProductColorById(id);
        return color.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @Operation(summary = "Get colors by product ID", description = "Retrieves all colors for a specific product")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved product colors",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = ProductColor.class))),
        @ApiResponse(responseCode = "404", description = "Product not found")
    })
    @GetMapping("/product/{productId}")
    public ResponseEntity<List<ProductColor>> getColorsByProductId(
            @Parameter(description = "ID of the product") @PathVariable Long productId) {
        try {
            List<ProductColor> colors = productColorService.getColorsByProductId(productId);
            return ResponseEntity.ok(colors);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Create a new product color", description = "Creates a new product color in the system")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Product color successfully created",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = ProductColor.class))),
        @ApiResponse(responseCode = "400", description = "Invalid input data")
    })
    @PostMapping
    public ResponseEntity<?> createProductColor(
            @Parameter(description = "Product color data to create", required = true) 
            @Valid @RequestBody ProductColor productColor) {
        try {
            ProductColor createdColor = productColorService.createProductColor(productColor);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdColor);
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Update an existing product color", description = "Updates an existing product color by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Product color successfully updated",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = ProductColor.class))),
        @ApiResponse(responseCode = "404", description = "Product color not found"),
        @ApiResponse(responseCode = "400", description = "Invalid input data")
    })
    @PutMapping("/{id}")
    public ResponseEntity<?> updateProductColor(
            @Parameter(description = "ID of the product color to update") @PathVariable Long id,
            @Parameter(description = "Updated product color data", required = true) 
            @Valid @RequestBody ProductColor productColorDetails) {
        try {
            ProductColor updatedColor = productColorService.updateProductColor(id, productColorDetails);
            return ResponseEntity.ok(updatedColor);
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Delete a product color", description = "Deletes an existing product color by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Product color successfully deleted"),
        @ApiResponse(responseCode = "404", description = "Product color not found")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteProductColor(
            @Parameter(description = "ID of the product color to delete") @PathVariable Long id) {
        try {
            productColorService.deleteProductColor(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Delete all colors for a product", description = "Deletes all colors associated with a specific product")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Product colors successfully deleted"),
        @ApiResponse(responseCode = "404", description = "Product not found")
    })
    @DeleteMapping("/product/{productId}")
    public ResponseEntity<?> deleteColorsByProductId(
            @Parameter(description = "ID of the product") @PathVariable Long productId) {
        try {
            productColorService.deleteColorsByProductId(productId);
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Get color count for a product", description = "Gets the number of colors available for a specific product")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved color count")
    })
    @GetMapping("/product/{productId}/count")
    public ResponseEntity<Map<String, Object>> getColorCountByProductId(
            @Parameter(description = "ID of the product") @PathVariable Long productId) {
        try {
            long count = productColorService.getColorCountByProductId(productId);
            Map<String, Object> response = new HashMap<>();
            response.put("productId", productId);
            response.put("colorCount", count);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}
