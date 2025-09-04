package com.amrane.site_backend.repository;

import com.amrane.site_backend.entity.Wilaya;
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
}
