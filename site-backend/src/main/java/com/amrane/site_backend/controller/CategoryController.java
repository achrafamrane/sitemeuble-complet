package com.amrane.site_backend.controller;

import com.amrane.site_backend.dto.CategoryDTO;
import com.amrane.site_backend.service.CategoryService;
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
public class CategoryController {
    
    @Autowired
    private CategoryService categoryService;
    
    /**
     * Get all categories ordered by name
     */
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
    
    /**
     * Get all categories ordered by product count (most popular first)
     */
    @GetMapping("/popular")
    public ResponseEntity<List<CategoryDTO>> getPopularCategories() {
        List<CategoryDTO> categories = categoryService.getCategoriesOrderedByProductCount();
        return ResponseEntity.ok(categories);
    }
    
    /**
     * Get category by ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<CategoryDTO> getCategoryById(@PathVariable Long id) {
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
    
    /**
     * Create a new category
     */
    @PostMapping
    public ResponseEntity<CategoryDTO> createCategory(@Valid @RequestBody CategoryDTO categoryDTO) {
        try {
            CategoryDTO createdCategory = categoryService.createCategory(categoryDTO);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdCategory);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    /**
     * Update an existing category
     */
    @PutMapping("/{id}")
    public ResponseEntity<CategoryDTO> updateCategory(@PathVariable Long id, @Valid @RequestBody CategoryDTO categoryDTO) {
        try {
            CategoryDTO updatedCategory = categoryService.updateCategory(id, categoryDTO);
            return ResponseEntity.ok(updatedCategory);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    /**
     * Delete a category
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {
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
}