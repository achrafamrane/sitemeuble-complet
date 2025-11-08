package com.amrane.site_backend.repository;

import com.amrane.site_backend.entity.ClientService;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ClientServiceRepository extends JpaRepository<ClientService, Long> {
    
    /**
     * Find active client service
     */
    @Query("SELECT cs FROM ClientService cs WHERE cs.active = true")
    Optional<ClientService> findActiveClientService();
    
    /**
     * Find all active client services
     */
    @Query("SELECT cs FROM ClientService cs WHERE cs.active = true ORDER BY cs.createdAt DESC")
    List<ClientService> findAllActiveClientServices();
    
    /**
     * Find client service by company name
     */
    Optional<ClientService> findByCompanyName(String companyName);
    
    /**
     * Find client service by email
     */
    Optional<ClientService> findByEmail(String email);
    
    /**
     * Find client service by phone
     */
    Optional<ClientService> findByPhone(String phone);
    
    /**
     * Search client services by company name containing
     */
    List<ClientService> findByCompanyNameContainingIgnoreCase(String companyName);
    
    /**
     * Find client services by experience years greater than or equal
     */
    List<ClientService> findByExperienceYearsGreaterThanEqual(Integer experienceYears);
    
    /**
     * Find client services by working days
     */
    List<ClientService> findByWorkingDaysContainingIgnoreCase(String workingDays);
    
    /**
     * Check if company name exists (excluding current id for updates)
     */
    @Query("SELECT COUNT(cs) > 0 FROM ClientService cs WHERE cs.companyName = :companyName AND cs.id != :id")
    boolean existsByCompanyNameAndIdNot(@Param("companyName") String companyName, @Param("id") Long id);
    
    /**
     * Check if email exists (excluding current id for updates)
     */
    @Query("SELECT COUNT(cs) > 0 FROM ClientService cs WHERE cs.email = :email AND cs.id != :id")
    boolean existsByEmailAndIdNot(@Param("email") String email, @Param("id") Long id);
    
    /**
     * Check if phone exists (excluding current id for updates)
     */
    @Query("SELECT COUNT(cs) > 0 FROM ClientService cs WHERE cs.phone = :phone AND cs.id != :id")
    boolean existsByPhoneAndIdNot(@Param("phone") String phone, @Param("id") Long id);
}
