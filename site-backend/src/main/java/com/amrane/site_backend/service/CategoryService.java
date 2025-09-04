package com.amrane.site_backend.service;

import com.amrane.site_backend.dto.CategoryDTO;
import com.amrane.site_backend.entity.Category;
import com.amrane.site_backend.repository.CategoryRepository;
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

        // Update fields
        existingCategory.setName(categoryDTO.getName());
        existingCategory.setDescription(categoryDTO.getDescription());
        existingCategory.setImage(categoryDTO.getImage());
        existingCategory.setIcon(categoryDTO.getIcon());
        existingCategory.setProductCount(categoryDTO.getProductCount());
        existingCategory.setSlug(categoryDTO.getSlug());

        Category updatedCategory = categoryRepository.save(existingCategory);
        return convertToDTO(updatedCategory);
    }

    /**
     * Delete a category
     */
    public void deleteCategory(Long id) {
        if (!categoryRepository.existsById(id)) {
            throw new IllegalArgumentException("Category not found with id: " + id);
        }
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
        return new CategoryDTO(
                category.getId(),
                category.getName(),
                category.getDescription(),
                category.getImage(),
                category.getIcon(),
                category.getProductCount(),
                category.getSlug()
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
        return category;
    }
}