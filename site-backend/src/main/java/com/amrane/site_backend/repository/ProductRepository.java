package com.amrane.site_backend.repository;

import com.amrane.site_backend.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    
    @Query("SELECT p FROM Product p WHERE p.category.slug = :categorySlug")
    Page<Product> findByCategorySlug(@Param("categorySlug") String categorySlug, Pageable pageable);
    
    @Query("SELECT p FROM Product p WHERE p.featured = true")
    List<Product> findFeaturedProducts();
    
    @Query("SELECT p FROM Product p WHERE p.inStock = true")
    Page<Product> findInStockProducts(Pageable pageable);
    
    @Query("SELECT p FROM Product p " +
           "WHERE " +
           "(:search IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(p.description) LIKE LOWER(CONCAT('%', :search, '%'))) AND " +
           "(:categorySlug IS NULL OR p.category.slug = :categorySlug) AND " +
           "(:minPrice IS NULL OR p.price >= :minPrice) AND " +
           "(:maxPrice IS NULL OR p.price <= :maxPrice) AND " +
           "(:inStock IS NULL OR p.inStock = :inStock)")
    Page<Product> findProductsWithFilters(
            @Param("search") String search,
            @Param("categorySlug") String categorySlug,
            @Param("minPrice") BigDecimal minPrice,
            @Param("maxPrice") BigDecimal maxPrice,
            @Param("inStock") Boolean inStock,
            Pageable pageable);
    
    @Query("SELECT p FROM Product p WHERE p.category.id = :categoryId")
    List<Product> findByCategoryId(@Param("categoryId") Long categoryId);
    
    @Query("SELECT p FROM Product p ORDER BY p.rating DESC, p.reviews DESC")
    Page<Product> findTopRatedProducts(Pageable pageable);
    
    @Query("SELECT p FROM Product p WHERE p.discountPrice IS NOT NULL AND p.discountPrice < p.price")
    List<Product> findDiscountedProducts();
    
    @Query("SELECT p FROM Product p WHERE p.name LIKE %:name%")
    List<Product> findByNameContaining(@Param("name") String name);
    
    @Query("SELECT COUNT(p) FROM Product p WHERE p.category.id = :categoryId")
    Long countByCategoryId(@Param("categoryId") Long categoryId);
    
    // Active/Inactive Product Methods
    // Note: Category and DeliveryCompany are EAGER, so no need for JOIN FETCH
    @Query("SELECT p FROM Product p WHERE p.active = true")
    Page<Product> findActiveProducts(Pageable pageable);
    
    @Query("SELECT p FROM Product p WHERE p.active = false")
    Page<Product> findInactiveProducts(Pageable pageable);
    
    @Query("SELECT p FROM Product p WHERE p.active = true AND p.category.slug = :categorySlug")
    Page<Product> findActiveProductsByCategorySlug(@Param("categorySlug") String categorySlug, Pageable pageable);
    
    @Query("SELECT p FROM Product p WHERE p.active = true AND p.featured = true")
    List<Product> findActiveFeaturedProducts();
    
    @Query("SELECT p FROM Product p WHERE p.active = true AND p.inStock = true")
    Page<Product> findActiveInStockProducts(Pageable pageable);
    
    @Query("SELECT p FROM Product p " +
           "WHERE p.active = true AND " +
           "(:search IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(p.description) LIKE LOWER(CONCAT('%', :search, '%'))) AND " +
           "(:categorySlug IS NULL OR p.category.slug = :categorySlug) AND " +
           "(:minPrice IS NULL OR p.price >= :minPrice) AND " +
           "(:maxPrice IS NULL OR p.price <= :maxPrice) AND " +
           "(:inStock IS NULL OR p.inStock = :inStock)")
    Page<Product> findActiveProductsWithFilters(
            @Param("search") String search,
            @Param("categorySlug") String categorySlug,
            @Param("minPrice") BigDecimal minPrice,
            @Param("maxPrice") BigDecimal maxPrice,
            @Param("inStock") Boolean inStock,
            Pageable pageable);
    
    @Query("SELECT p FROM Product p WHERE p.active = true AND p.category.id = :categoryId")
    List<Product> findActiveProductsByCategoryId(@Param("categoryId") Long categoryId);
    
    @Query("SELECT p FROM Product p WHERE p.active = true ORDER BY p.rating DESC, p.reviews DESC")
    Page<Product> findActiveTopRatedProducts(Pageable pageable);
    
    @Query("SELECT p FROM Product p WHERE p.active = true AND p.discountPrice IS NOT NULL AND p.discountPrice < p.price")
    List<Product> findActiveDiscountedProducts();
    
    @Query("SELECT COUNT(p) FROM Product p WHERE p.active = true")
    Long countActiveProducts();
    
    @Query("SELECT COUNT(p) FROM Product p WHERE p.active = false")
    Long countInactiveProducts();
    
    @Query("SELECT COUNT(p) FROM Product p WHERE p.active = true AND p.category.id = :categoryId")
    Long countActiveProductsByCategoryId(@Param("categoryId") Long categoryId);
    
    @Query("SELECT COUNT(p) FROM Product p")
    Long countAllProducts();
    
    // Similar products methods
    @Query("SELECT p FROM Product p WHERE p.active = true AND p.category.id = :categoryId AND p.id != :productId")
    List<Product> findActiveSimilarProductsByCategoryId(@Param("categoryId") Long categoryId, @Param("productId") Long productId);
    
    @Query("SELECT p FROM Product p WHERE p.active = true AND p.category.slug = :categorySlug AND p.id != :productId")
    List<Product> findActiveSimilarProductsByCategorySlug(@Param("categorySlug") String categorySlug, @Param("productId") Long productId);
}
