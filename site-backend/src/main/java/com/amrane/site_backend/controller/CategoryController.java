package com.amrane.site_backend.controller;

import com.amrane.site_backend.dto.CategoryDTO;
import com.amrane.site_backend.service.CategoryService;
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
@RequestMapping("/api/categories")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001"})
@Tag(name = "Category Management", description = "Operations pertaining to categories in the furniture store")
public class CategoryController {
    
    @Autowired
    private CategoryService categoryService;
    
    @Operation(summary = "Get all categories", description = "Retrieves all categories ordered by name")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved categories",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = CategoryDTO.class))),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping
    public ResponseEntity<List<CategoryDTO>> getAllCategories() {
        try {
            System.out.println("Getting all categories...");
            List<CategoryDTO> categories = categoryService.getAllCategories();
            System.out.println("Found " + categories.size() + " categories");
            return ResponseEntity.ok(categories);
        } catch (Exception e) {
            System.err.println("Error getting categories: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get popular categories", description = "Retrieves all categories ordered by product count (most popular first)")
    @ApiResponse(responseCode = "200", description = "Successfully retrieved popular categories",
                content = @Content(mediaType = "application/json", 
                schema = @Schema(implementation = CategoryDTO.class)))
    @GetMapping("/popular")
    public ResponseEntity<List<CategoryDTO>> getPopularCategories() {
        List<CategoryDTO> categories = categoryService.getCategoriesOrderedByProductCount();
        return ResponseEntity.ok(categories);
    }
    
    @Operation(summary = "Get category by ID", description = "Retrieves a specific category by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved the category",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = CategoryDTO.class))),
        @ApiResponse(responseCode = "404", description = "Category not found")
    })
    @GetMapping("/{id}")
    public ResponseEntity<CategoryDTO> getCategoryById(
            @Parameter(description = "ID of the category to retrieve") @PathVariable Long id) {
        Optional<CategoryDTO> category = categoryService.getCategoryById(id);
        return category.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Get category by slug
     */
    @GetMapping("/slug/{slug}")
    public ResponseEntity<CategoryDTO> getCategoryBySlug(@PathVariable String slug) {
        Optional<CategoryDTO> category = categoryService.getCategoryBySlug(slug);
        return category.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Search categories by name or description
     */
    @GetMapping("/search")
    public ResponseEntity<List<CategoryDTO>> searchCategories(@RequestParam String q) {
        List<CategoryDTO> categories = categoryService.searchCategories(q);
        return ResponseEntity.ok(categories);
    }
    
    @Operation(summary = "Create a new category", description = "Creates a new category in the system")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Category successfully created",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = CategoryDTO.class))),
        @ApiResponse(responseCode = "400", description = "Invalid input data")
    })
    @PostMapping
    public ResponseEntity<CategoryDTO> createCategory(
            @Parameter(description = "Category data to create", required = true) 
            @Valid @RequestBody CategoryDTO categoryDTO) {
        try {
            CategoryDTO createdCategory = categoryService.createCategory(categoryDTO);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdCategory);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @Operation(summary = "Update an existing category", description = "Updates an existing category by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Category successfully updated",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = CategoryDTO.class))),
        @ApiResponse(responseCode = "404", description = "Category not found"),
        @ApiResponse(responseCode = "400", description = "Invalid input data")
    })
    @PutMapping("/{id}")
    public ResponseEntity<CategoryDTO> updateCategory(
            @Parameter(description = "ID of the category to update") @PathVariable Long id,
            @Parameter(description = "Updated category data", required = true) 
            @Valid @RequestBody CategoryDTO categoryDTO) {
        try {
            CategoryDTO updatedCategory = categoryService.updateCategory(id, categoryDTO);
            return ResponseEntity.ok(updatedCategory);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @Operation(summary = "Delete a category", description = "Deletes an existing category by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Category successfully deleted"),
        @ApiResponse(responseCode = "404", description = "Category not found")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCategory(
            @Parameter(description = "ID of the category to delete") @PathVariable Long id) {
        try {
            categoryService.deleteCategory(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    /**
     * Get categories count
     */
    @GetMapping("/count")
    public ResponseEntity<Map<String, Object>> getCategoriesCount() {
        Map<String, Object> response = new HashMap<>();
        long count = categoryService.getCategoriesCount();
        response.put("count", count);
        return ResponseEntity.ok(response);
    }
    
    /**
     * Test endpoint for debugging
     */
    @GetMapping("/test")
    public ResponseEntity<Map<String, Object>> testCategories() {
        Map<String, Object> response = new HashMap<>();
        try {
            long count = categoryService.getCategoriesCount();
            List<CategoryDTO> categories = categoryService.getAllCategories();

            response.put("success", true);
            response.put("count", count);
            response.put("categoriesCount", categories.size());
            response.put("message", "Categories system is working correctly");

            if (categories.size() > 0) {
                response.put("firstCategory", categories.get(0));
            }

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("error", e.getMessage());
            response.put("message", "Error in categories system");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @Operation(summary = "Get active categories", description = "Retrieves all active categories ordered by name")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved active categories",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = CategoryDTO.class))),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/active")
    public ResponseEntity<List<CategoryDTO>> getActiveCategories() {
        try {
            List<CategoryDTO> categories = categoryService.getActiveCategories();
            return ResponseEntity.ok(categories);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @Operation(summary = "Get inactive categories", description = "Retrieves all inactive categories ordered by name")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved inactive categories",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = CategoryDTO.class))),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/inactive")
    public ResponseEntity<List<CategoryDTO>> getInactiveCategories() {
        try {
            List<CategoryDTO> categories = categoryService.getInactiveCategories();
            return ResponseEntity.ok(categories);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @Operation(summary = "Get active popular categories", description = "Retrieves active categories ordered by product count (most popular first)")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved active popular categories",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = CategoryDTO.class))),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/active/popular")
    public ResponseEntity<List<CategoryDTO>> getActivePopularCategories() {
        try {
            List<CategoryDTO> categories = categoryService.getActiveCategoriesOrderedByProductCount();
            return ResponseEntity.ok(categories);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @Operation(summary = "Get active category by slug", description = "Retrieves an active category by its slug")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved the active category",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = CategoryDTO.class))),
        @ApiResponse(responseCode = "404", description = "Active category not found")
    })
    @GetMapping("/active/slug/{slug}")
    public ResponseEntity<CategoryDTO> getActiveCategoryBySlug(
            @Parameter(description = "Slug of the active category to retrieve") @PathVariable String slug) {
        Optional<CategoryDTO> category = categoryService.getActiveCategoryBySlug(slug);
        return category.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @Operation(summary = "Search active categories", description = "Search active categories by name or description")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved active categories",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = CategoryDTO.class))),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/active/search")
    public ResponseEntity<List<CategoryDTO>> searchActiveCategories(@RequestParam String q) {
        try {
            List<CategoryDTO> categories = categoryService.searchActiveCategories(q);
            return ResponseEntity.ok(categories);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @Operation(summary = "Toggle category status", description = "Toggles the active status of a category")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Category status successfully toggled",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = CategoryDTO.class))),
        @ApiResponse(responseCode = "404", description = "Category not found")
    })
    @PutMapping("/{id}/toggle-status")
    public ResponseEntity<?> toggleCategoryStatus(
            @Parameter(description = "ID of the category to toggle") @PathVariable Long id) {
        try {
            CategoryDTO updatedCategory = categoryService.toggleCategoryStatus(id);
            return ResponseEntity.ok(updatedCategory);
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @Operation(summary = "Activate category", description = "Activates a category")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Category successfully activated",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = CategoryDTO.class))),
        @ApiResponse(responseCode = "404", description = "Category not found")
    })
    @PutMapping("/{id}/activate")
    public ResponseEntity<?> activateCategory(
            @Parameter(description = "ID of the category to activate") @PathVariable Long id) {
        try {
            CategoryDTO updatedCategory = categoryService.activateCategory(id);
            return ResponseEntity.ok(updatedCategory);
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @Operation(summary = "Deactivate category", description = "Deactivates a category")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Category successfully deactivated",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = CategoryDTO.class))),
        @ApiResponse(responseCode = "404", description = "Category not found")
    })
    @PutMapping("/{id}/deactivate")
    public ResponseEntity<?> deactivateCategory(
            @Parameter(description = "ID of the category to deactivate") @PathVariable Long id) {
        try {
            CategoryDTO updatedCategory = categoryService.deactivateCategory(id);
            return ResponseEntity.ok(updatedCategory);
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @Operation(summary = "Get active categories count", description = "Gets the number of active categories")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved active categories count")
    })
    @GetMapping("/active/count")
    public ResponseEntity<Map<String, Object>> getActiveCategoriesCount() {
        try {
            long count = categoryService.getActiveCategoriesCount();
            Map<String, Object> response = new HashMap<>();
            response.put("activeCount", count);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @Operation(summary = "Get inactive categories count", description = "Gets the number of inactive categories")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved inactive categories count")
    })
    @GetMapping("/inactive/count")
    public ResponseEntity<Map<String, Object>> getInactiveCategoriesCount() {
        try {
            long count = categoryService.getInactiveCategoriesCount();
            Map<String, Object> response = new HashMap<>();
            response.put("inactiveCount", count);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @Operation(summary = "Recalculate all category product counts", 
               description = "Recalculates and updates product counts for all categories based on active products")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully recalculated all category product counts")
    })
    @PostMapping("/recalculate-counts")
    public ResponseEntity<Map<String, Object>> recalculateAllProductCounts() {
        try {
            categoryService.updateAllCategoryProductCounts();
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Successfully recalculated product counts for all categories");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}