package com.amrane.site_backend.service;

import com.amrane.site_backend.dto.WilayaDTO;
import com.amrane.site_backend.entity.Wilaya;
import com.amrane.site_backend.entity.Region;
import com.amrane.site_backend.repository.WilayaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class WilayaService {
    
    @Autowired
    private WilayaRepository wilayaRepository;
    
    /**
     * Get all wilayas ordered by code
     */
    @Transactional(readOnly = true)
    public List<WilayaDTO> getAllWilayas() {
        List<Wilaya> wilayas = wilayaRepository.findAllByOrderByCodeAsc();
        // Force initialization of communes collection
        wilayas.forEach(wilaya -> {
            if (wilaya.getCommunes() != null) {
                wilaya.getCommunes().size(); // This forces the collection to be loaded
            }
        });
        return wilayas.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Get all wilayas with pagination
     */
    @Transactional(readOnly = true)
    public Page<WilayaDTO> getAllWilayasPaged(Pageable pageable) {
        Page<Wilaya> wilayasPage = wilayaRepository.findAll(pageable);
        // Force initialization of communes collection
        wilayasPage.forEach(wilaya -> {
            if (wilaya.getCommunes() != null) {
                wilaya.getCommunes().size(); // This forces the collection to be loaded
            }
        });
        return wilayasPage.map(this::convertToDTO);
    }
    
    /**
     * Get all wilayas ordered by name
     */
    @Transactional(readOnly = true)
    public List<WilayaDTO> getAllWilayasOrderedByName() {
        List<Wilaya> wilayas = wilayaRepository.findAllByOrderByNameAsc();
        // Force initialization of communes collection
        wilayas.forEach(wilaya -> {
            if (wilaya.getCommunes() != null) {
                wilaya.getCommunes().size(); // This forces the collection to be loaded
            }
        });
        return wilayas.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Get wilaya by ID
     */
    @Transactional(readOnly = true)
    public Optional<WilayaDTO> getWilayaById(Long id) {
        return wilayaRepository.findById(id)
                .map(wilaya -> {
                    // Force initialization of communes collection
                    if (wilaya.getCommunes() != null) {
                        wilaya.getCommunes().size();
                    }
                    return convertToDTO(wilaya);
                });
    }
    
    /**
     * Get wilaya by code
     */
    @Transactional(readOnly = true)
    public Optional<WilayaDTO> getWilayaByCode(String code) {
        return wilayaRepository.findByCode(code)
                .map(wilaya -> {
                    // Force initialization of communes collection
                    if (wilaya.getCommunes() != null) {
                        wilaya.getCommunes().size();
                    }
                    return convertToDTO(wilaya);
                });
    }
    
    /**
     * Get wilaya by name
     */
    @Transactional(readOnly = true)
    public Optional<WilayaDTO> getWilayaByName(String name) {
        return wilayaRepository.findByNameIgnoreCase(name)
                .map(wilaya -> {
                    // Force initialization of communes collection
                    if (wilaya.getCommunes() != null) {
                        wilaya.getCommunes().size();
                    }
                    return convertToDTO(wilaya);
                });
    }
    
    /**
     * Search wilayas by name
     */
    @Transactional(readOnly = true)
    public List<WilayaDTO> searchWilayasByName(String name) {
        List<Wilaya> wilayas = wilayaRepository.findByNameContainingIgnoreCase(name);
        // Force initialization of communes collection
        wilayas.forEach(wilaya -> {
            if (wilaya.getCommunes() != null) {
                wilaya.getCommunes().size(); // This forces the collection to be loaded
            }
        });
        return wilayas.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Get communes by wilaya code
     */
    @Transactional(readOnly = true)
    public Optional<List<String>> getCommunesByWilayaCode(String code) {
        return wilayaRepository.findCommunesByCode(code);
    }
    
    /**
     * Create a new wilaya
     */
    public WilayaDTO createWilaya(WilayaDTO wilayaDTO) {
        Wilaya wilaya = convertToEntity(wilayaDTO);
        Wilaya savedWilaya = wilayaRepository.save(wilaya);
        return convertToDTO(savedWilaya);
    }
    
    /**
     * Update an existing wilaya
     */
    public Optional<WilayaDTO> updateWilaya(Long id, WilayaDTO wilayaDTO) {
        return wilayaRepository.findById(id)
                .map(existingWilaya -> {
                    existingWilaya.setCode(wilayaDTO.getCode());
                    existingWilaya.setName(wilayaDTO.getName());
                    existingWilaya.setCommunes(wilayaDTO.getCommunes());
                    if (wilayaDTO.getRegion() != null) {
                        try {
                            existingWilaya.setRegion(Region.valueOf(wilayaDTO.getRegion().toUpperCase()));
                        } catch (IllegalArgumentException e) {
                            throw new IllegalArgumentException("Invalid region: " + wilayaDTO.getRegion());
                        }
                    }
                    Wilaya updatedWilaya = wilayaRepository.save(existingWilaya);
                    return convertToDTO(updatedWilaya);
                });
    }
    
    /**
     * Delete wilaya by ID
     */
    public boolean deleteWilaya(Long id) {
        if (wilayaRepository.existsById(id)) {
            wilayaRepository.deleteById(id);
            return true;
        }
        return false;
    }
    
    /**
     * Check if wilaya exists by code
     */
    @Transactional(readOnly = true)
    public boolean existsByCode(String code) {
        return wilayaRepository.existsByCode(code);
    }
    
    /**
     * Check if wilaya exists by name
     */
    @Transactional(readOnly = true)
    public boolean existsByName(String name) {
        return wilayaRepository.existsByNameIgnoreCase(name);
    }
    
    /**
     * Get total count of wilayas
     */
    @Transactional(readOnly = true)
    public long getWilayasCount() {
        return wilayaRepository.count();
    }
    
    /**
     * Get all wilayas by region
     */
    @Transactional(readOnly = true)
    public List<WilayaDTO> getWilayasByRegion(String regionName) {
        try {
            Region region = Region.valueOf(regionName.toUpperCase());
            List<Wilaya> wilayas = wilayaRepository.findByRegionOrderByNameAsc(region);
            // Force initialization of communes collection
            wilayas.forEach(wilaya -> {
                if (wilaya.getCommunes() != null) {
                    wilaya.getCommunes().size();
                }
            });
            return wilayas.stream()
                    .map(this::convertToDTO)
                    .collect(Collectors.toList());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid region: " + regionName);
        }
    }
    
    /**
     * Get all unique regions
     */
    @Transactional(readOnly = true)
    public List<String> getAllRegions() {
        List<Region> regions = wilayaRepository.findDistinctRegions();
        return regions.stream()
                .map(Region::getDisplayName)
                .collect(Collectors.toList());
    }
    
    /**
     * Count wilayas by region
     */
    @Transactional(readOnly = true)
    public long getWilayasCountByRegion(String regionName) {
        try {
            Region region = Region.valueOf(regionName.toUpperCase());
            return wilayaRepository.countByRegion(region);
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid region: " + regionName);
        }
    }
    
    /**
     * Get wilaya by code and region
     */
    @Transactional(readOnly = true)
    public Optional<WilayaDTO> getWilayaByCodeAndRegion(String code, String regionName) {
        try {
            Region region = Region.valueOf(regionName.toUpperCase());
            return wilayaRepository.findByCodeAndRegion(code, region)
                    .map(wilaya -> {
                        if (wilaya.getCommunes() != null) {
                            wilaya.getCommunes().size();
                        }
                        return convertToDTO(wilaya);
                    });
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid region: " + regionName);
        }
    }
    
    /**
     * Get wilaya by name and region
     */
    @Transactional(readOnly = true)
    public Optional<WilayaDTO> getWilayaByNameAndRegion(String name, String regionName) {
        try {
            Region region = Region.valueOf(regionName.toUpperCase());
            return wilayaRepository.findByNameIgnoreCaseAndRegion(name, region)
                    .map(wilaya -> {
                        if (wilaya.getCommunes() != null) {
                            wilaya.getCommunes().size();
                        }
                        return convertToDTO(wilaya);
                    });
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid region: " + regionName);
        }
    }
    
    /**
     * Convert Entity to DTO
     */
    private WilayaDTO convertToDTO(Wilaya wilaya) {
        WilayaDTO dto = new WilayaDTO(
                wilaya.getId(),
                wilaya.getCode(),
                wilaya.getName(),
                wilaya.getCommunes()
        );
        dto.setRegion(wilaya.getRegion() != null ? wilaya.getRegion().getDisplayName() : null);
        return dto;
    }
    
    /**
     * Convert DTO to Entity
     */
    private Wilaya convertToEntity(WilayaDTO wilayaDTO) {
        Wilaya wilaya = new Wilaya();
        wilaya.setId(wilayaDTO.getId());
        wilaya.setCode(wilayaDTO.getCode());
        wilaya.setName(wilayaDTO.getName());
        wilaya.setCommunes(wilayaDTO.getCommunes());
        if (wilayaDTO.getRegion() != null) {
            try {
                wilaya.setRegion(Region.valueOf(wilayaDTO.getRegion().toUpperCase()));
            } catch (IllegalArgumentException e) {
                throw new IllegalArgumentException("Invalid region: " + wilayaDTO.getRegion());
            }
        }
        return wilaya;
    }
}
