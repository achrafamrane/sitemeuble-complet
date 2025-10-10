package com.amrane.site_backend.repository;

import com.amrane.site_backend.entity.DeliveryCompany;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DeliveryCompanyRepository extends JpaRepository<DeliveryCompany, Long> {
    
    /**
     * Find delivery company by name (case insensitive)
     */
    Optional<DeliveryCompany> findByNameIgnoreCase(String name);
    
    /**
     * Find delivery company by code
     */
    Optional<DeliveryCompany> findByCode(String code);
    
    /**
     * Find all active delivery companies ordered by name
     */
    List<DeliveryCompany> findByActiveTrueOrderByNameAsc();
    
    /**
     * Find all inactive delivery companies ordered by name
     */
    List<DeliveryCompany> findByActiveFalseOrderByNameAsc();
    
    /**
     * Find all delivery companies ordered by name
     */
    List<DeliveryCompany> findAllByOrderByNameAsc();
    
    /**
     * Find delivery companies by name containing text (case insensitive)
     */
    List<DeliveryCompany> findByNameContainingIgnoreCase(String name);
    
    /**
     * Find active delivery companies by name containing text (case insensitive)
     */
    List<DeliveryCompany> findByActiveTrueAndNameContainingIgnoreCase(String name);
    
    /**
     * Find delivery companies by delivery time range
     */
    List<DeliveryCompany> findByDeliveryTimeDaysBetween(Integer minDays, Integer maxDays);
    
    /**
     * Find active delivery companies by delivery time range
     */
    List<DeliveryCompany> findByActiveTrueAndDeliveryTimeDaysBetween(Integer minDays, Integer maxDays);
    
    /**
     * Find delivery companies with free delivery threshold
     */
    List<DeliveryCompany> findByFreeDeliveryThresholdIsNotNull();
    
    /**
     * Find active delivery companies with free delivery threshold
     */
    List<DeliveryCompany> findByActiveTrueAndFreeDeliveryThresholdIsNotNull();
    
    /**
     * Count active delivery companies
     */
    long countByActiveTrue();
    
    /**
     * Count inactive delivery companies
     */
    long countByActiveFalse();
    
    /**
     * Check if delivery company exists by name
     */
    boolean existsByNameIgnoreCase(String name);
    
    /**
     * Check if delivery company exists by code
     */
    boolean existsByCode(String code);
    
    /**
     * Find delivery companies by delivery cost range
     */
    @Query("SELECT dc FROM DeliveryCompany dc WHERE dc.deliveryCost BETWEEN :minCost AND :maxCost")
    List<DeliveryCompany> findByDeliveryCostRange(@Param("minCost") Double minCost, @Param("maxCost") Double maxCost);
    
    /**
     * Find active delivery companies by delivery cost range
     */
    @Query("SELECT dc FROM DeliveryCompany dc WHERE dc.active = true AND dc.deliveryCost BETWEEN :minCost AND :maxCost")
    List<DeliveryCompany> findActiveByDeliveryCostRange(@Param("minCost") Double minCost, @Param("maxCost") Double maxCost);
}
