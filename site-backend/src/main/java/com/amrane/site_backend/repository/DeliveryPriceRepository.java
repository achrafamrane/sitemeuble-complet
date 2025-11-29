package com.amrane.site_backend.repository;

import com.amrane.site_backend.entity.DeliveryPrice;
import com.amrane.site_backend.entity.Pack;
import com.amrane.site_backend.entity.Product;
import com.amrane.site_backend.entity.Region;
import com.amrane.site_backend.entity.Wilaya;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DeliveryPriceRepository extends JpaRepository<DeliveryPrice, Long> {
    
    // Find delivery prices by product and wilaya
    @Query("SELECT dp FROM DeliveryPrice dp WHERE dp.product = :product AND dp.wilaya = :wilaya AND dp.active = true")
    Optional<DeliveryPrice> findByProductAndWilaya(@Param("product") Product product, @Param("wilaya") Wilaya wilaya);
    
    // Find delivery prices by product and region
    @Query("SELECT dp FROM DeliveryPrice dp WHERE dp.product = :product AND dp.region = :region AND dp.active = true")
    Optional<DeliveryPrice> findByProductAndRegion(@Param("product") Product product, @Param("region") Region region);
    
    // Find delivery prices by pack and wilaya
    @Query("SELECT dp FROM DeliveryPrice dp WHERE dp.pack = :pack AND dp.wilaya = :wilaya AND dp.active = true")
    Optional<DeliveryPrice> findByPackAndWilaya(@Param("pack") Pack pack, @Param("wilaya") Wilaya wilaya);
    
    // Find delivery prices by pack and region
    @Query("SELECT dp FROM DeliveryPrice dp WHERE dp.pack = :pack AND dp.region = :region AND dp.active = true")
    Optional<DeliveryPrice> findByPackAndRegion(@Param("pack") Pack pack, @Param("region") Region region);
    
    // Find all delivery prices for a specific product
    @EntityGraph(attributePaths = {"product", "wilaya"})
    @Query("SELECT dp FROM DeliveryPrice dp WHERE dp.product = :product AND dp.active = true")
    List<DeliveryPrice> findByProduct(@Param("product") Product product);
    
    // Find all delivery prices for a specific product with pagination
    @EntityGraph(attributePaths = {"product", "wilaya"})
    @Query("SELECT dp FROM DeliveryPrice dp WHERE dp.product = :product AND dp.active = true")
    Page<DeliveryPrice> findByProduct(@Param("product") Product product, Pageable pageable);
    
    // Find all delivery prices for a specific pack
    @EntityGraph(attributePaths = {"pack", "wilaya"})
    @Query("SELECT dp FROM DeliveryPrice dp WHERE dp.pack = :pack AND dp.active = true")
    List<DeliveryPrice> findByPack(@Param("pack") Pack pack);
    
    // Find all delivery prices for a specific pack with pagination
    @EntityGraph(attributePaths = {"pack", "wilaya"})
    @Query("SELECT dp FROM DeliveryPrice dp WHERE dp.pack = :pack AND dp.active = true")
    Page<DeliveryPrice> findByPack(@Param("pack") Pack pack, Pageable pageable);
    
    // Find all delivery prices for a specific wilaya
    @EntityGraph(attributePaths = {"product", "pack", "wilaya"})
    @Query("SELECT dp FROM DeliveryPrice dp WHERE dp.wilaya = :wilaya AND dp.active = true")
    List<DeliveryPrice> findByWilaya(@Param("wilaya") Wilaya wilaya);
    
    // Find all delivery prices for a specific region
    @EntityGraph(attributePaths = {"product", "pack"})
    @Query("SELECT dp FROM DeliveryPrice dp WHERE dp.region = :region AND dp.active = true")
    List<DeliveryPrice> findByRegion(@Param("region") Region region);
    
    // Find all active delivery prices
    @EntityGraph(attributePaths = {"product", "pack", "wilaya"})
    @Query("SELECT dp FROM DeliveryPrice dp WHERE dp.active = true")
    List<DeliveryPrice> findActiveDeliveryPrices();
    
    // Find all active delivery prices with pagination
    @EntityGraph(attributePaths = {"product", "pack", "wilaya"})
    @Query("SELECT DISTINCT dp FROM DeliveryPrice dp WHERE dp.active = true")
    Page<DeliveryPrice> findActiveDeliveryPrices(Pageable pageable);
    
    // Find all inactive delivery prices
    @Query("SELECT dp FROM DeliveryPrice dp WHERE dp.active = false")
    List<DeliveryPrice> findInactiveDeliveryPrices();
    
    // Check if delivery price exists for product and wilaya
    @Query("SELECT COUNT(dp) > 0 FROM DeliveryPrice dp WHERE dp.product = :product AND dp.wilaya = :wilaya AND dp.active = true")
    boolean existsByProductAndWilaya(@Param("product") Product product, @Param("wilaya") Wilaya wilaya);
    
    // Check if delivery price exists for product and region
    @Query("SELECT COUNT(dp) > 0 FROM DeliveryPrice dp WHERE dp.product = :product AND dp.region = :region AND dp.active = true")
    boolean existsByProductAndRegion(@Param("product") Product product, @Param("region") Region region);
    
    // Check if delivery price exists for pack and wilaya
    @Query("SELECT COUNT(dp) > 0 FROM DeliveryPrice dp WHERE dp.pack = :pack AND dp.wilaya = :wilaya AND dp.active = true")
    boolean existsByPackAndWilaya(@Param("pack") Pack pack, @Param("wilaya") Wilaya wilaya);
    
    // Check if delivery price exists for pack and region
    @Query("SELECT COUNT(dp) > 0 FROM DeliveryPrice dp WHERE dp.pack = :pack AND dp.region = :region AND dp.active = true")
    boolean existsByPackAndRegion(@Param("pack") Pack pack, @Param("region") Region region);
    
    // Find delivery prices by product ID
    @EntityGraph(attributePaths = {"product", "wilaya"})
    @Query("SELECT dp FROM DeliveryPrice dp WHERE dp.product.id = :productId AND dp.active = true")
    List<DeliveryPrice> findByProductId(@Param("productId") Long productId);
    
    // Find delivery prices by product ID with pagination
    @EntityGraph(attributePaths = {"product", "wilaya"})
    @Query("SELECT dp FROM DeliveryPrice dp WHERE dp.product.id = :productId AND dp.active = true")
    Page<DeliveryPrice> findByProductId(@Param("productId") Long productId, Pageable pageable);
    
    // Find delivery prices by pack ID
    @EntityGraph(attributePaths = {"pack", "wilaya"})
    @Query("SELECT dp FROM DeliveryPrice dp WHERE dp.pack.id = :packId AND dp.active = true")
    List<DeliveryPrice> findByPackId(@Param("packId") Long packId);
    
    // Find delivery prices by pack ID with pagination
    @EntityGraph(attributePaths = {"pack", "wilaya"})
    @Query("SELECT dp FROM DeliveryPrice dp WHERE dp.pack.id = :packId AND dp.active = true")
    Page<DeliveryPrice> findByPackId(@Param("packId") Long packId, Pageable pageable);
    
    // Find delivery prices by wilaya ID
    @EntityGraph(attributePaths = {"product", "pack", "wilaya"})
    @Query("SELECT dp FROM DeliveryPrice dp WHERE dp.wilaya.id = :wilayaId AND dp.active = true")
    List<DeliveryPrice> findByWilayaId(@Param("wilayaId") Long wilayaId);
    
    // Find delivery prices by region
    @EntityGraph(attributePaths = {"product", "pack"})
    @Query("SELECT dp FROM DeliveryPrice dp WHERE dp.region = :region AND dp.active = true")
    List<DeliveryPrice> findByRegionName(@Param("region") Region region);
    
    // Find all distinct product IDs that have delivery prices
    @Query("SELECT DISTINCT dp.product.id FROM DeliveryPrice dp WHERE dp.product IS NOT NULL")
    List<Long> findAllProductIdsWithDeliveryPrices();
    
    // Find all distinct pack IDs that have delivery prices
    @Query("SELECT DISTINCT dp.pack.id FROM DeliveryPrice dp WHERE dp.pack IS NOT NULL")
    List<Long> findAllPackIdsWithDeliveryPrices();
    
    // Count delivery prices by active status
    long countByActive(boolean active);
}