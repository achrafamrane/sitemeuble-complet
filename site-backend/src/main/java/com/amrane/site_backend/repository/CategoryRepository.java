package com.amrane.site_backend.repository;

import com.amrane.site_backend.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {

    /**
     * Find category by slug
     */
    Optional<Category> findBySlug(String slug);

    /**
     * Find categories ordered by name
     */
    List<Category> findAllByOrderByNameAsc();

    /**
     * Find categories ordered by product count (descending)
     */
    List<Category> findAllByOrderByProductCountDesc();

    /**
     * Search categories by name or description
     */
    @Query("SELECT c FROM Category c WHERE " +
           "LOWER(c.name) LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR " +
           "LOWER(c.description) LIKE LOWER(CONCAT('%', :searchTerm, '%'))")
    List<Category> searchByNameOrDescription(String searchTerm);

    /**
     * Check if slug exists (for validation)
     */
    boolean existsBySlug(String slug);

    /**
     * Check if slug exists excluding a specific category (for updates)
     */
    boolean existsBySlugAndIdNot(String slug, Long id);

    /**
     * Find all active categories ordered by name
     */
    List<Category> findAllByActiveTrueOrderByNameAsc();

    /**
     * Find all inactive categories ordered by name
     */
    List<Category> findAllByActiveFalseOrderByNameAsc();

    /**
     * Find active categories ordered by product count (most popular first)
     */
    List<Category> findAllByActiveTrueOrderByProductCountDesc();

    /**
     * Find category by slug and active status
     */
    Optional<Category> findBySlugAndActiveTrue(String slug);

    /**
     * Find category by slug and active status (any status)
     */
    Optional<Category> findBySlugAndActive(String slug, Boolean active);

    /**
     * Search active categories by name or description
     */
    @Query("SELECT c FROM Category c WHERE c.active = true AND " +
           "(LOWER(c.name) LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR " +
           "LOWER(c.description) LIKE LOWER(CONCAT('%', :searchTerm, '%')))")
    List<Category> searchActiveByNameOrDescription(String searchTerm);

    /**
     * Count active categories
     */
    long countByActiveTrue();

    /**
     * Count inactive categories
     */
    long countByActiveFalse();
}