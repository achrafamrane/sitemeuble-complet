package com.amrane.site_backend.repository;

import com.amrane.site_backend.entity.Wilaya;
import com.amrane.site_backend.entity.Region;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WilayaRepository extends JpaRepository<Wilaya, Long> {
    
    /**
     * Find wilaya by code
     */
    Optional<Wilaya> findByCode(String code);
    
    /**
     * Find wilaya by name (case insensitive)
     */
    Optional<Wilaya> findByNameIgnoreCase(String name);
    
    /**
     * Find all wilayas ordered by code
     */
    List<Wilaya> findAllByOrderByCodeAsc();
    
    /**
     * Find all wilayas ordered by name
     */
    List<Wilaya> findAllByOrderByNameAsc();
    
    /**
     * Search wilayas by name containing the given text (case insensitive)
     */
    List<Wilaya> findByNameContainingIgnoreCase(String name);
    
    /**
     * Find communes by wilaya code
     */
    @Query("SELECT w.communes FROM Wilaya w WHERE w.code = :code")
    Optional<List<String>> findCommunesByCode(@Param("code") String code);
    
    /**
     * Check if wilaya exists by code
     */
    boolean existsByCode(String code);
    
    /**
     * Check if wilaya exists by name
     */
    boolean existsByNameIgnoreCase(String name);
    
    /**
     * Find all wilayas by region
     */
    List<Wilaya> findByRegion(Region region);
    
    /**
     * Find all wilayas by region ordered by name
     */
    List<Wilaya> findByRegionOrderByNameAsc(Region region);
    
    /**
     * Find all wilayas by region ordered by code
     */
    List<Wilaya> findByRegionOrderByCodeAsc(Region region);
    
    /**
     * Count wilayas by region
     */
    long countByRegion(Region region);
    
    /**
     * Find wilaya by code and region
     */
    Optional<Wilaya> findByCodeAndRegion(String code, Region region);
    
    /**
     * Find wilaya by name and region (case insensitive)
     */
    Optional<Wilaya> findByNameIgnoreCaseAndRegion(String name, Region region);
    
    /**
     * Get all unique regions
     */
    @Query("SELECT DISTINCT w.region FROM Wilaya w ORDER BY w.region")
    List<Region> findDistinctRegions();
}
