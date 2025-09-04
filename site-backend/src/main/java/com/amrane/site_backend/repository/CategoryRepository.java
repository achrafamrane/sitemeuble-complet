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
}