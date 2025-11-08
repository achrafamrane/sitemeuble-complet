package com.amrane.site_backend.service;

import com.amrane.site_backend.dto.DeliveryCompanyDTO;
import com.amrane.site_backend.entity.DeliveryCompany;
import com.amrane.site_backend.repository.DeliveryCompanyRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class DeliveryCompanyService {
    
    @Autowired
    private DeliveryCompanyRepository deliveryCompanyRepository;
    
    /**
     * Get all delivery companies ordered by name
     */
    @Transactional(readOnly = true)
    public List<DeliveryCompanyDTO> getAllDeliveryCompanies() {
        List<DeliveryCompany> companies = deliveryCompanyRepository.findAllByOrderByNameAsc();
        return companies.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Get all active delivery companies ordered by name
     */
    @Transactional(readOnly = true)
    public List<DeliveryCompanyDTO> getActiveDeliveryCompanies() {
        List<DeliveryCompany> companies = deliveryCompanyRepository.findByActiveTrueOrderByNameAsc();
        return companies.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Get all inactive delivery companies ordered by name
     */
    @Transactional(readOnly = true)
    public List<DeliveryCompanyDTO> getInactiveDeliveryCompanies() {
        List<DeliveryCompany> companies = deliveryCompanyRepository.findByActiveFalseOrderByNameAsc();
        return companies.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Get delivery company by ID
     */
    @Transactional(readOnly = true)
    public Optional<DeliveryCompanyDTO> getDeliveryCompanyById(Long id) {
        return deliveryCompanyRepository.findById(id)
                .map(this::convertToDTO);
    }
    
    /**
     * Get delivery company by name
     */
    @Transactional(readOnly = true)
    public Optional<DeliveryCompanyDTO> getDeliveryCompanyByName(String name) {
        return deliveryCompanyRepository.findByNameIgnoreCase(name)
                .map(this::convertToDTO);
    }
    
    /**
     * Get delivery company by code
     */
    @Transactional(readOnly = true)
    public Optional<DeliveryCompanyDTO> getDeliveryCompanyByCode(String code) {
        return deliveryCompanyRepository.findByCode(code)
                .map(this::convertToDTO);
    }
    
    /**
     * Search delivery companies by name
     */
    @Transactional(readOnly = true)
    public List<DeliveryCompanyDTO> searchDeliveryCompaniesByName(String name) {
        List<DeliveryCompany> companies = deliveryCompanyRepository.findByNameContainingIgnoreCase(name);
        return companies.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Search active delivery companies by name
     */
    @Transactional(readOnly = true)
    public List<DeliveryCompanyDTO> searchActiveDeliveryCompaniesByName(String name) {
        List<DeliveryCompany> companies = deliveryCompanyRepository.findByActiveTrueAndNameContainingIgnoreCase(name);
        return companies.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Get delivery companies by delivery time range
     */
    @Transactional(readOnly = true)
    public List<DeliveryCompanyDTO> getDeliveryCompaniesByTimeRange(Integer minDays, Integer maxDays) {
        List<DeliveryCompany> companies = deliveryCompanyRepository.findByDeliveryTimeDaysBetween(minDays, maxDays);
        return companies.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Get active delivery companies by delivery time range
     */
    @Transactional(readOnly = true)
    public List<DeliveryCompanyDTO> getActiveDeliveryCompaniesByTimeRange(Integer minDays, Integer maxDays) {
        List<DeliveryCompany> companies = deliveryCompanyRepository.findByActiveTrueAndDeliveryTimeDaysBetween(minDays, maxDays);
        return companies.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Get delivery companies with free delivery threshold
     */
    @Transactional(readOnly = true)
    public List<DeliveryCompanyDTO> getDeliveryCompaniesWithFreeDelivery() {
        List<DeliveryCompany> companies = deliveryCompanyRepository.findByFreeDeliveryThresholdIsNotNull();
        return companies.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Get active delivery companies with free delivery threshold
     */
    @Transactional(readOnly = true)
    public List<DeliveryCompanyDTO> getActiveDeliveryCompaniesWithFreeDelivery() {
        List<DeliveryCompany> companies = deliveryCompanyRepository.findByActiveTrueAndFreeDeliveryThresholdIsNotNull();
        return companies.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Create a new delivery company
     */
    public DeliveryCompanyDTO createDeliveryCompany(DeliveryCompanyDTO deliveryCompanyDTO) {
        DeliveryCompany company = convertToEntity(deliveryCompanyDTO);
        DeliveryCompany savedCompany = deliveryCompanyRepository.save(company);
        return convertToDTO(savedCompany);
    }
    
    /**
     * Update an existing delivery company
     */
    public Optional<DeliveryCompanyDTO> updateDeliveryCompany(Long id, DeliveryCompanyDTO deliveryCompanyDTO) {
        return deliveryCompanyRepository.findById(id)
                .map(existingCompany -> {
                    existingCompany.setName(deliveryCompanyDTO.getName());
                    existingCompany.setDescription(deliveryCompanyDTO.getDescription());
                    existingCompany.setCode(deliveryCompanyDTO.getCode());
                    existingCompany.setActive(deliveryCompanyDTO.getActive());
                    existingCompany.setDeliveryTimeDays(deliveryCompanyDTO.getDeliveryTimeDays());
                    existingCompany.setDeliveryCost(deliveryCompanyDTO.getDeliveryCost());
                    existingCompany.setFreeDeliveryThreshold(deliveryCompanyDTO.getFreeDeliveryThreshold());
                    existingCompany.setContactPhone(deliveryCompanyDTO.getContactPhone());
                    existingCompany.setContactEmail(deliveryCompanyDTO.getContactEmail());
                    existingCompany.setWebsite(deliveryCompanyDTO.getWebsite());
                    
                    DeliveryCompany updatedCompany = deliveryCompanyRepository.save(existingCompany);
                    return convertToDTO(updatedCompany);
                });
    }
    
    /**
     * Delete delivery company by ID
     */
    public boolean deleteDeliveryCompany(Long id) {
        if (deliveryCompanyRepository.existsById(id)) {
            deliveryCompanyRepository.deleteById(id);
            return true;
        }
        return false;
    }
    
    /**
     * Toggle delivery company active status
     */
    public Optional<DeliveryCompanyDTO> toggleDeliveryCompanyStatus(Long id) {
        return deliveryCompanyRepository.findById(id)
                .map(company -> {
                    company.setActive(!company.getActive());
                    DeliveryCompany updatedCompany = deliveryCompanyRepository.save(company);
                    return convertToDTO(updatedCompany);
                });
    }
    
    /**
     * Activate delivery company
     */
    public Optional<DeliveryCompanyDTO> activateDeliveryCompany(Long id) {
        return deliveryCompanyRepository.findById(id)
                .map(company -> {
                    company.setActive(true);
                    DeliveryCompany updatedCompany = deliveryCompanyRepository.save(company);
                    return convertToDTO(updatedCompany);
                });
    }
    
    /**
     * Deactivate delivery company
     */
    public Optional<DeliveryCompanyDTO> deactivateDeliveryCompany(Long id) {
        return deliveryCompanyRepository.findById(id)
                .map(company -> {
                    company.setActive(false);
                    DeliveryCompany updatedCompany = deliveryCompanyRepository.save(company);
                    return convertToDTO(updatedCompany);
                });
    }
    
    /**
     * Check if delivery company exists by name
     */
    @Transactional(readOnly = true)
    public boolean existsByName(String name) {
        return deliveryCompanyRepository.existsByNameIgnoreCase(name);
    }
    
    /**
     * Check if delivery company exists by code
     */
    @Transactional(readOnly = true)
    public boolean existsByCode(String code) {
        return deliveryCompanyRepository.existsByCode(code);
    }
    
    /**
     * Get total count of delivery companies
     */
    @Transactional(readOnly = true)
    public long getDeliveryCompaniesCount() {
        return deliveryCompanyRepository.count();
    }
    
    /**
     * Get count of active delivery companies
     */
    @Transactional(readOnly = true)
    public long getActiveDeliveryCompaniesCount() {
        return deliveryCompanyRepository.countByActiveTrue();
    }
    
    /**
     * Get count of inactive delivery companies
     */
    @Transactional(readOnly = true)
    public long getInactiveDeliveryCompaniesCount() {
        return deliveryCompanyRepository.countByActiveFalse();
    }
    
    /**
     * Convert Entity to DTO
     */
    private DeliveryCompanyDTO convertToDTO(DeliveryCompany company) {
        DeliveryCompanyDTO dto = new DeliveryCompanyDTO();
        dto.setId(company.getId());
        dto.setName(company.getName());
        dto.setDescription(company.getDescription());
        dto.setCode(company.getCode());
        dto.setActive(company.getActive());
        dto.setDeliveryTimeDays(company.getDeliveryTimeDays());
        dto.setDeliveryCost(company.getDeliveryCost());
        dto.setFreeDeliveryThreshold(company.getFreeDeliveryThreshold());
        dto.setContactPhone(company.getContactPhone());
        dto.setContactEmail(company.getContactEmail());
        dto.setWebsite(company.getWebsite());
        return dto;
    }
    
    /**
     * Convert DTO to Entity
     */
    private DeliveryCompany convertToEntity(DeliveryCompanyDTO dto) {
        DeliveryCompany company = new DeliveryCompany();
        company.setId(dto.getId());
        company.setName(dto.getName());
        company.setDescription(dto.getDescription());
        company.setCode(dto.getCode());
        company.setActive(dto.getActive() != null ? dto.getActive() : true);
        company.setDeliveryTimeDays(dto.getDeliveryTimeDays());
        company.setDeliveryCost(dto.getDeliveryCost());
        company.setFreeDeliveryThreshold(dto.getFreeDeliveryThreshold());
        company.setContactPhone(dto.getContactPhone());
        company.setContactEmail(dto.getContactEmail());
        company.setWebsite(dto.getWebsite());
        return company;
    }
}
