package com.amrane.site_backend.service;

import com.amrane.site_backend.dto.ClientServiceDTO;
import com.amrane.site_backend.entity.ClientService;
import com.amrane.site_backend.repository.ClientServiceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class ClientServiceService {
    
    @Autowired
    private ClientServiceRepository clientServiceRepository;
    
    @Autowired
    private FileStorageService fileStorageService;
    
    /**
     * Get all client services
     */
    @Transactional(readOnly = true)
    public List<ClientServiceDTO> getAllClientServices() {
        List<ClientService> clientServices = clientServiceRepository.findAll();
        return clientServices.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Get all active client services
     */
    @Transactional(readOnly = true)
    public List<ClientServiceDTO> getActiveClientServices() {
        List<ClientService> clientServices = clientServiceRepository.findAllActiveClientServices();
        return clientServices.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Get the active client service (there should be only one active)
     */
    @Transactional(readOnly = true)
    public Optional<ClientServiceDTO> getActiveClientService() {
        Optional<ClientService> clientService = clientServiceRepository.findActiveClientService();
        return clientService.map(this::convertToDTO);
    }
    
    /**
     * Get client service by ID
     */
    @Transactional(readOnly = true)
    public Optional<ClientServiceDTO> getClientServiceById(Long id) {
        Optional<ClientService> clientService = clientServiceRepository.findById(id);
        return clientService.map(this::convertToDTO);
    }
    
    /**
     * Get client service by company name
     */
    @Transactional(readOnly = true)
    public Optional<ClientServiceDTO> getClientServiceByCompanyName(String companyName) {
        Optional<ClientService> clientService = clientServiceRepository.findByCompanyName(companyName);
        return clientService.map(this::convertToDTO);
    }
    
    /**
     * Get client service by email
     */
    @Transactional(readOnly = true)
    public Optional<ClientServiceDTO> getClientServiceByEmail(String email) {
        Optional<ClientService> clientService = clientServiceRepository.findByEmail(email);
        return clientService.map(this::convertToDTO);
    }
    
    /**
     * Search client services by company name
     */
    @Transactional(readOnly = true)
    public List<ClientServiceDTO> searchClientServicesByCompanyName(String companyName) {
        List<ClientService> clientServices = clientServiceRepository.findByCompanyNameContainingIgnoreCase(companyName);
        return clientServices.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Get client services by experience years
     */
    @Transactional(readOnly = true)
    public List<ClientServiceDTO> getClientServicesByExperience(Integer experienceYears) {
        List<ClientService> clientServices = clientServiceRepository.findByExperienceYearsGreaterThanEqual(experienceYears);
        return clientServices.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Create a new client service
     */
    public ClientServiceDTO createClientService(ClientServiceDTO clientServiceDTO) {
        // Check if company name already exists
        if (clientServiceRepository.findByCompanyName(clientServiceDTO.getCompanyName()).isPresent()) {
            throw new IllegalArgumentException("Une entreprise avec ce nom existe déjà");
        }
        
        // Check if email already exists
        if (clientServiceRepository.findByEmail(clientServiceDTO.getEmail()).isPresent()) {
            throw new IllegalArgumentException("Une entreprise avec cet email existe déjà");
        }
        
        // Check if phone already exists
        if (clientServiceRepository.findByPhone(clientServiceDTO.getPhone()).isPresent()) {
            throw new IllegalArgumentException("Une entreprise avec ce téléphone existe déjà");
        }
        
        ClientService clientService = convertToEntity(clientServiceDTO);
        clientService.setCreatedAt(LocalDateTime.now());
        clientService.setUpdatedAt(LocalDateTime.now());
        
        ClientService savedClientService = clientServiceRepository.save(clientService);
        return convertToDTO(savedClientService);
    }
    
    /**
     * Update an existing client service
     */
    public ClientServiceDTO updateClientService(Long id, ClientServiceDTO clientServiceDTO) {
        Optional<ClientService> existingClientService = clientServiceRepository.findById(id);
        if (existingClientService.isEmpty()) {
            throw new IllegalArgumentException("Service client non trouvé avec l'ID: " + id);
        }
        
        ClientService clientService = existingClientService.get();
        
        // Check if company name already exists (excluding current record)
        if (clientServiceRepository.existsByCompanyNameAndIdNot(clientServiceDTO.getCompanyName(), id)) {
            throw new IllegalArgumentException("Une entreprise avec ce nom existe déjà");
        }
        
        // Check if email already exists (excluding current record)
        if (clientServiceRepository.existsByEmailAndIdNot(clientServiceDTO.getEmail(), id)) {
            throw new IllegalArgumentException("Une entreprise avec cet email existe déjà");
        }
        
        // Check if phone already exists (excluding current record)
        if (clientServiceRepository.existsByPhoneAndIdNot(clientServiceDTO.getPhone(), id)) {
            throw new IllegalArgumentException("Une entreprise avec ce téléphone existe déjà");
        }
        
        // Delete old logo file if it's being replaced or removed
        if (clientService.getLogoUrl() != null && !clientService.getLogoUrl().isEmpty()) {
            String newLogo = clientServiceDTO.getLogoUrl();
            boolean logoChanged = (newLogo == null || newLogo.isEmpty() || !clientService.getLogoUrl().equals(newLogo));
            
            if (logoChanged) {
                try {
                    fileStorageService.deleteFile(clientService.getLogoUrl());
                    System.out.println("Deleted old client service logo: " + clientService.getLogoUrl());
                } catch (Exception e) {
                    System.err.println("Failed to delete old client service logo: " + e.getMessage());
                }
            }
        }
        
        // Update fields
        clientService.setCompanyName(clientServiceDTO.getCompanyName());
        clientService.setAddress(clientServiceDTO.getAddress());
        clientService.setPhone(clientServiceDTO.getPhone());
        clientService.setEmail(clientServiceDTO.getEmail());
        clientService.setWorkingDays(clientServiceDTO.getWorkingDays());
        clientService.setWorkingHours(clientServiceDTO.getWorkingHours());
        clientService.setLogoUrl(clientServiceDTO.getLogoUrl());
        clientService.setLogoAltText(clientServiceDTO.getLogoAltText());
        clientService.setExperienceYears(clientServiceDTO.getExperienceYears());
        clientService.setExperienceDescription(clientServiceDTO.getExperienceDescription());
        clientService.setFacebookUrl(clientServiceDTO.getFacebookUrl());
        clientService.setInstagramUrl(clientServiceDTO.getInstagramUrl());
        clientService.setTwitterUrl(clientServiceDTO.getTwitterUrl());
        clientService.setLinkedinUrl(clientServiceDTO.getLinkedinUrl());
        clientService.setYoutubeUrl(clientServiceDTO.getYoutubeUrl());
        clientService.setTiktokUrl(clientServiceDTO.getTiktokUrl());
        clientService.setWebsiteUrl(clientServiceDTO.getWebsiteUrl());
        clientService.setActive(clientServiceDTO.getActive());
        clientService.setUpdatedAt(LocalDateTime.now());
        
        ClientService updatedClientService = clientServiceRepository.save(clientService);
        return convertToDTO(updatedClientService);
    }
    
    /**
     * Delete a client service
     */
    public void deleteClientService(Long id) {
        // Get the client service to retrieve logo URL before deletion
        ClientService clientService = clientServiceRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Service client non trouvé avec l'ID: " + id));
        
        // Delete logo file if exists
        if (clientService.getLogoUrl() != null && !clientService.getLogoUrl().isEmpty()) {
            try {
                fileStorageService.deleteFile(clientService.getLogoUrl());
                System.out.println("Deleted client service logo: " + clientService.getLogoUrl());
            } catch (Exception e) {
                System.err.println("Failed to delete client service logo: " + e.getMessage());
            }
        }
        
        // Delete the client service from database
        clientServiceRepository.deleteById(id);
    }
    
    /**
     * Deactivate a client service
     */
    public ClientServiceDTO deactivateClientService(Long id) {
        Optional<ClientService> clientService = clientServiceRepository.findById(id);
        if (clientService.isEmpty()) {
            throw new IllegalArgumentException("Service client non trouvé avec l'ID: " + id);
        }
        
        ClientService cs = clientService.get();
        cs.setActive(false);
        cs.setUpdatedAt(LocalDateTime.now());
        
        ClientService updatedClientService = clientServiceRepository.save(cs);
        return convertToDTO(updatedClientService);
    }
    
    /**
     * Activate a client service
     */
    public ClientServiceDTO activateClientService(Long id) {
        Optional<ClientService> clientService = clientServiceRepository.findById(id);
        if (clientService.isEmpty()) {
            throw new IllegalArgumentException("Service client non trouvé avec l'ID: " + id);
        }
        
        ClientService cs = clientService.get();
        cs.setActive(true);
        cs.setUpdatedAt(LocalDateTime.now());
        
        ClientService updatedClientService = clientServiceRepository.save(cs);
        return convertToDTO(updatedClientService);
    }
    
    /**
     * Convert Entity to DTO
     */
    private ClientServiceDTO convertToDTO(ClientService clientService) {
        ClientServiceDTO dto = new ClientServiceDTO();
        dto.setId(clientService.getId());
        dto.setCompanyName(clientService.getCompanyName());
        dto.setAddress(clientService.getAddress());
        dto.setPhone(clientService.getPhone());
        dto.setEmail(clientService.getEmail());
        dto.setWorkingDays(clientService.getWorkingDays());
        dto.setWorkingHours(clientService.getWorkingHours());
        dto.setLogoUrl(clientService.getLogoUrl());
        dto.setLogoAltText(clientService.getLogoAltText());
        dto.setExperienceYears(clientService.getExperienceYears());
        dto.setExperienceDescription(clientService.getExperienceDescription());
        dto.setFacebookUrl(clientService.getFacebookUrl());
        dto.setInstagramUrl(clientService.getInstagramUrl());
        dto.setTwitterUrl(clientService.getTwitterUrl());
        dto.setLinkedinUrl(clientService.getLinkedinUrl());
        dto.setYoutubeUrl(clientService.getYoutubeUrl());
        dto.setTiktokUrl(clientService.getTiktokUrl());
        dto.setWebsiteUrl(clientService.getWebsiteUrl());
        dto.setActive(clientService.getActive());
        dto.setCreatedAt(clientService.getCreatedAt());
        dto.setUpdatedAt(clientService.getUpdatedAt());
        return dto;
    }
    
    /**
     * Convert DTO to Entity
     */
    private ClientService convertToEntity(ClientServiceDTO dto) {
        ClientService clientService = new ClientService();
        clientService.setId(dto.getId());
        clientService.setCompanyName(dto.getCompanyName());
        clientService.setAddress(dto.getAddress());
        clientService.setPhone(dto.getPhone());
        clientService.setEmail(dto.getEmail());
        clientService.setWorkingDays(dto.getWorkingDays());
        clientService.setWorkingHours(dto.getWorkingHours());
        clientService.setLogoUrl(dto.getLogoUrl());
        clientService.setLogoAltText(dto.getLogoAltText());
        clientService.setExperienceYears(dto.getExperienceYears());
        clientService.setExperienceDescription(dto.getExperienceDescription());
        clientService.setFacebookUrl(dto.getFacebookUrl());
        clientService.setInstagramUrl(dto.getInstagramUrl());
        clientService.setTwitterUrl(dto.getTwitterUrl());
        clientService.setLinkedinUrl(dto.getLinkedinUrl());
        clientService.setYoutubeUrl(dto.getYoutubeUrl());
        clientService.setTiktokUrl(dto.getTiktokUrl());
        clientService.setWebsiteUrl(dto.getWebsiteUrl());
        clientService.setActive(dto.getActive() != null ? dto.getActive() : true);
        return clientService;
    }
}
