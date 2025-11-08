package com.amrane.site_backend.service;

import com.amrane.site_backend.dto.CategoryDTO;
import com.amrane.site_backend.entity.Category;
import com.amrane.site_backend.repository.CategoryRepository;
import com.amrane.site_backend.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class CategoryService {

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    @org.springframework.context.annotation.Lazy
    private ProductRepository productRepository;

    @Autowired
    private FileStorageService fileStorageService;

    /**
     * Get all categories ordered by name
     */
    @Transactional(readOnly = true)
    public List<CategoryDTO> getAllCategories() {
        try {
            System.out.println("CategoryService: Getting all categories from repository...");
            List<Category> categories = categoryRepository.findAllByOrderByNameAsc();
            System.out.println("CategoryService: Found " + categories.size() + " categories in repository");
            List<CategoryDTO> categoryDTOs = categories.stream()
                    .map(this::convertToDTO)
                    .collect(Collectors.toList());
            System.out.println("CategoryService: Converted to " + categoryDTOs.size() + " DTOs");
            return categoryDTOs;
        } catch (Exception e) {
            System.err.println("CategoryService: Error getting categories: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    /**
     * Get all categories ordered by product count (most popular first)
     */
    @Transactional(readOnly = true)
    public List<CategoryDTO> getCategoriesOrderedByProductCount() {
        List<Category> categories = categoryRepository.findAllByOrderByProductCountDesc();
        return categories.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get category by ID
     */
    @Transactional(readOnly = true)
    public Optional<CategoryDTO> getCategoryById(Long id) {
        return categoryRepository.findById(id)
                .map(this::convertToDTO);
    }

    /**
     * Get category by slug
     */
    @Transactional(readOnly = true)
    public Optional<CategoryDTO> getCategoryBySlug(String slug) {
        return categoryRepository.findBySlug(slug)
                .map(this::convertToDTO);
    }

    /**
     * Search categories by name or description
     */
    @Transactional(readOnly = true)
    public List<CategoryDTO> searchCategories(String searchTerm) {
        List<Category> categories = categoryRepository.searchByNameOrDescription(searchTerm);
        return categories.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Create a new category
     */
    public CategoryDTO createCategory(CategoryDTO categoryDTO) {
        // Check if slug already exists
        if (categoryRepository.existsBySlug(categoryDTO.getSlug())) {
            throw new IllegalArgumentException("Category with slug '" + categoryDTO.getSlug() + "' already exists");
        }

        Category category = convertToEntity(categoryDTO);
        Category savedCategory = categoryRepository.save(category);
        return convertToDTO(savedCategory);
    }

    /**
     * Update an existing category
     */
    public CategoryDTO updateCategory(Long id, CategoryDTO categoryDTO) {
        Category existingCategory = categoryRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Category not found with id: " + id));

        // Check if slug already exists for another category
        if (categoryRepository.existsBySlugAndIdNot(categoryDTO.getSlug(), id)) {
            throw new IllegalArgumentException("Category with slug '" + categoryDTO.getSlug() + "' already exists");
        }

        // Delete old image file if it's being replaced or removed
        if (existingCategory.getImage() != null && !existingCategory.getImage().isEmpty()) {
            String newImage = categoryDTO.getImage();
            boolean imageChanged = (newImage == null || newImage.isEmpty() || !existingCategory.getImage().equals(newImage));
            
            if (imageChanged) {
                try {
                    fileStorageService.deleteFile(existingCategory.getImage());
                    System.out.println("Deleted old category image: " + existingCategory.getImage());
                } catch (Exception e) {
                    System.err.println("Failed to delete old category image: " + e.getMessage());
                }
            }
        }
        
        // Delete old icon file if it's being replaced or removed
        if (existingCategory.getIcon() != null && !existingCategory.getIcon().isEmpty()) {
            String newIcon = categoryDTO.getIcon();
            boolean iconChanged = (newIcon == null || newIcon.isEmpty() || !existingCategory.getIcon().equals(newIcon));
            
            if (iconChanged) {
                try {
                    fileStorageService.deleteFile(existingCategory.getIcon());
                    System.out.println("Deleted old category icon: " + existingCategory.getIcon());
                } catch (Exception e) {
                    System.err.println("Failed to delete old category icon: " + e.getMessage());
                }
            }
        }

        // Update fields
        existingCategory.setName(categoryDTO.getName());
        existingCategory.setDescription(categoryDTO.getDescription());
        existingCategory.setImage(categoryDTO.getImage());
        existingCategory.setIcon(categoryDTO.getIcon());
        existingCategory.setProductCount(categoryDTO.getProductCount());
        existingCategory.setSlug(categoryDTO.getSlug());
        existingCategory.setActive(categoryDTO.getActive());

        Category updatedCategory = categoryRepository.save(existingCategory);
        return convertToDTO(updatedCategory);
    }

    /**
     * Delete a category
     */
    public void deleteCategory(Long id) {
        // Get the category to retrieve image paths before deletion
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Category not found with id: " + id));
        
        // Delete category image file if exists
        if (category.getImage() != null && !category.getImage().isEmpty()) {
            try {
                fileStorageService.deleteFile(category.getImage());
                System.out.println("Deleted category image: " + category.getImage());
            } catch (Exception e) {
                System.err.println("Failed to delete category image: " + e.getMessage());
            }
        }
        
        // Delete category icon file if exists
        if (category.getIcon() != null && !category.getIcon().isEmpty()) {
            try {
                fileStorageService.deleteFile(category.getIcon());
                System.out.println("Deleted category icon: " + category.getIcon());
            } catch (Exception e) {
                System.err.println("Failed to delete category icon: " + e.getMessage());
            }
        }
        
        // Delete the category from database
        categoryRepository.deleteById(id);
    }

    /**
     * Get total count of categories
     */
    @Transactional(readOnly = true)
    public long getCategoriesCount() {
        return categoryRepository.count();
    }

    /**
     * Get category entity by ID (for internal use by other services)
     */
    @Transactional(readOnly = true)
    public Optional<Category> getCategoryEntityById(Long id) {
        return categoryRepository.findById(id);
    }

    /**
     * Get category entity by slug (for internal use by other services)
     */
    @Transactional(readOnly = true)
    public Optional<Category> getCategoryEntityBySlug(String slug) {
        return categoryRepository.findBySlug(slug);
    }

    /**
     * Convert Entity to DTO
     */
    private CategoryDTO convertToDTO(Category category) {
        // Calculate product count dynamically
        Long activeProductCount = productRepository.countActiveProductsByCategoryId(category.getId());
        
        return new CategoryDTO(
                category.getId(),
                category.getName(),
                category.getDescription(),
                category.getImage(),
                category.getIcon(),
                activeProductCount != null ? activeProductCount.intValue() : 0,
                category.getSlug(),
                category.getActive()
        );
    }

    /**
     * Convert DTO to Entity
     */
    private Category convertToEntity(CategoryDTO categoryDTO) {
        Category category = new Category();
        category.setName(categoryDTO.getName());
        category.setDescription(categoryDTO.getDescription());
        category.setImage(categoryDTO.getImage());
        category.setIcon(categoryDTO.getIcon());
        category.setProductCount(categoryDTO.getProductCount());
        category.setSlug(categoryDTO.getSlug());
        category.setActive(categoryDTO.getActive());
        return category;
    }

    /**
     * Get all active categories ordered by name
     */
    @Transactional(readOnly = true)
    public List<CategoryDTO> getActiveCategories() {
        List<Category> categories = categoryRepository.findAllByActiveTrueOrderByNameAsc();
        return categories.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get all inactive categories ordered by name
     */
    @Transactional(readOnly = true)
    public List<CategoryDTO> getInactiveCategories() {
        List<Category> categories = categoryRepository.findAllByActiveFalseOrderByNameAsc();
        return categories.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get active categories ordered by product count (most popular first)
     */
    @Transactional(readOnly = true)
    public List<CategoryDTO> getActiveCategoriesOrderedByProductCount() {
        List<Category> categories = categoryRepository.findAllByActiveTrueOrderByProductCountDesc();
        return categories.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get active category by slug
     */
    @Transactional(readOnly = true)
    public Optional<CategoryDTO> getActiveCategoryBySlug(String slug) {
        return categoryRepository.findBySlugAndActiveTrue(slug)
                .map(this::convertToDTO);
    }

    /**
     * Search active categories by name or description
     */
    @Transactional(readOnly = true)
    public List<CategoryDTO> searchActiveCategories(String searchTerm) {
        List<Category> categories = categoryRepository.searchActiveByNameOrDescription(searchTerm);
        return categories.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Toggle category active status
     */
    public CategoryDTO toggleCategoryStatus(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Category not found with id: " + id));
        
        category.setActive(!category.getActive());
        Category updatedCategory = categoryRepository.save(category);
        return convertToDTO(updatedCategory);
    }

    /**
     * Activate a category
     */
    public CategoryDTO activateCategory(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Category not found with id: " + id));
        
        category.setActive(true);
        Category updatedCategory = categoryRepository.save(category);
        return convertToDTO(updatedCategory);
    }

    /**
     * Deactivate a category
     */
    public CategoryDTO deactivateCategory(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Category not found with id: " + id));
        
        category.setActive(false);
        Category updatedCategory = categoryRepository.save(category);
        return convertToDTO(updatedCategory);
    }

    /**
     * Get count of active categories
     */
    @Transactional(readOnly = true)
    public long getActiveCategoriesCount() {
        return categoryRepository.countByActiveTrue();
    }

    /**
     * Get count of inactive categories
     */
    @Transactional(readOnly = true)
    public long getInactiveCategoriesCount() {
        return categoryRepository.countByActiveFalse();
    }

    /**
     * Update product count for a specific category
     */
    public void updateCategoryProductCount(Long categoryId) {
        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new IllegalArgumentException("Category not found with id: " + categoryId));
        
        Long activeProductCount = productRepository.countActiveProductsByCategoryId(categoryId);
        category.setProductCount(activeProductCount != null ? activeProductCount.intValue() : 0);
        categoryRepository.save(category);
        
        System.out.println("Updated product count for category " + category.getName() + " to " + category.getProductCount());
    }

    /**
     * Recalculate and update product counts for all categories
     */
    public void updateAllCategoryProductCounts() {
        List<Category> categories = categoryRepository.findAll();
        for (Category category : categories) {
            Long activeProductCount = productRepository.countActiveProductsByCategoryId(category.getId());
            category.setProductCount(activeProductCount != null ? activeProductCount.intValue() : 0);
        }
        categoryRepository.saveAll(categories);
        System.out.println("Updated product counts for all categories");
    }
}