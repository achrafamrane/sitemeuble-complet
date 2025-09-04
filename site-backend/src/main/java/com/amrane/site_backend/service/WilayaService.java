package com.amrane.site_backend.service;

import com.amrane.site_backend.dto.WilayaDTO;
import com.amrane.site_backend.entity.Wilaya;
import com.amrane.site_backend.repository.WilayaRepository;
import org.springframework.beans.factory.annotation.Autowired;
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
     * Convert Entity to DTO
     */
    private WilayaDTO convertToDTO(Wilaya wilaya) {
        return new WilayaDTO(
                wilaya.getId(),
                wilaya.getCode(),
                wilaya.getName(),
                wilaya.getCommunes()
        );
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
        return wilaya;
    }
}
