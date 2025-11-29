package com.amrane.site_backend.controller;

import com.amrane.site_backend.dto.WilayaDTO;
import com.amrane.site_backend.service.WilayaService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/wilayas")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001"})
public class WilayaController {
    
    @Autowired
    private WilayaService wilayaService;
    
    /**
     * Get all wilayas ordered by code
     */
    @GetMapping
    public ResponseEntity<List<WilayaDTO>> getAllWilayas() {
        List<WilayaDTO> wilayas = wilayaService.getAllWilayas();
        return ResponseEntity.ok(wilayas);
    }
    
    /**
     * Get all wilayas with pagination
     */
    @GetMapping("/paged")
    public ResponseEntity<Page<WilayaDTO>> getAllWilayasPaged(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "code") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {
        try {
            Sort sort = sortDir.equalsIgnoreCase("desc") ? 
                       Sort.by(sortBy).descending() : 
                       Sort.by(sortBy).ascending();
            
            Pageable pageable = PageRequest.of(page, size, sort);
            Page<WilayaDTO> wilayas = wilayaService.getAllWilayasPaged(pageable);
            return ResponseEntity.ok(wilayas);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    /**
     * Get all wilayas ordered by name
     */
    @GetMapping("/ordered-by-name")
    public ResponseEntity<List<WilayaDTO>> getAllWilayasOrderedByName() {
        List<WilayaDTO> wilayas = wilayaService.getAllWilayasOrderedByName();
        return ResponseEntity.ok(wilayas);
    }
    
    /**
     * Get wilaya by ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<WilayaDTO> getWilayaById(@PathVariable Long id) {
        Optional<WilayaDTO> wilaya = wilayaService.getWilayaById(id);
        return wilaya.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Get wilaya by code
     */
    @GetMapping("/code/{code}")
    public ResponseEntity<WilayaDTO> getWilayaByCode(@PathVariable String code) {
        Optional<WilayaDTO> wilaya = wilayaService.getWilayaByCode(code);
        return wilaya.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Get wilaya by name
     */
    @GetMapping("/name/{name}")
    public ResponseEntity<WilayaDTO> getWilayaByName(@PathVariable String name) {
        Optional<WilayaDTO> wilaya = wilayaService.getWilayaByName(name);
        return wilaya.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Search wilayas by name
     */
    @GetMapping("/search")
    public ResponseEntity<List<WilayaDTO>> searchWilayasByName(@RequestParam String name) {
        List<WilayaDTO> wilayas = wilayaService.searchWilayasByName(name);
        return ResponseEntity.ok(wilayas);
    }
    
    /**
     * Get communes by wilaya code
     */
    @GetMapping("/{code}/communes")
    public ResponseEntity<List<String>> getCommunesByWilayaCode(@PathVariable String code) {
        Optional<List<String>> communes = wilayaService.getCommunesByWilayaCode(code);
        return communes.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Create a new wilaya
     */
    @PostMapping
    public ResponseEntity<WilayaDTO> createWilaya(@Valid @RequestBody WilayaDTO wilayaDTO) {
        try {
            WilayaDTO createdWilaya = wilayaService.createWilaya(wilayaDTO);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdWilaya);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    /**
     * Update an existing wilaya
     */
    @PutMapping("/{id}")
    public ResponseEntity<WilayaDTO> updateWilaya(@PathVariable Long id, @Valid @RequestBody WilayaDTO wilayaDTO) {
        Optional<WilayaDTO> updatedWilaya = wilayaService.updateWilaya(id, wilayaDTO);
        return updatedWilaya.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Delete wilaya by ID
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteWilaya(@PathVariable Long id) {
        boolean deleted = wilayaService.deleteWilaya(id);
        return deleted ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
    
    /**
     * Check if wilaya exists by code
     */
    @GetMapping("/exists/code/{code}")
    public ResponseEntity<Boolean> existsByCode(@PathVariable String code) {
        boolean exists = wilayaService.existsByCode(code);
        return ResponseEntity.ok(exists);
    }
    
    /**
     * Check if wilaya exists by name
     */
    @GetMapping("/exists/name/{name}")
    public ResponseEntity<Boolean> existsByName(@PathVariable String name) {
        boolean exists = wilayaService.existsByName(name);
        return ResponseEntity.ok(exists);
    }
    
    /**
     * Get total count of wilayas
     */
    @GetMapping("/count")
    public ResponseEntity<Long> getWilayasCount() {
        long count = wilayaService.getWilayasCount();
        return ResponseEntity.ok(count);
    }
    
    /**
     * Get all wilayas by region
     */
    @GetMapping("/region/{region}")
    public ResponseEntity<List<WilayaDTO>> getWilayasByRegion(@PathVariable String region) {
        try {
            List<WilayaDTO> wilayas = wilayaService.getWilayasByRegion(region);
            return ResponseEntity.ok(wilayas);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    /**
     * Get all unique regions
     */
    @GetMapping("/regions")
    public ResponseEntity<List<String>> getAllRegions() {
        List<String> regions = wilayaService.getAllRegions();
        return ResponseEntity.ok(regions);
    }
    
    /**
     * Count wilayas by region
     */
    @GetMapping("/region/{region}/count")
    public ResponseEntity<Long> getWilayasCountByRegion(@PathVariable String region) {
        try {
            long count = wilayaService.getWilayasCountByRegion(region);
            return ResponseEntity.ok(count);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    /**
     * Get wilaya by code and region
     */
    @GetMapping("/code/{code}/region/{region}")
    public ResponseEntity<WilayaDTO> getWilayaByCodeAndRegion(@PathVariable String code, @PathVariable String region) {
        try {
            Optional<WilayaDTO> wilaya = wilayaService.getWilayaByCodeAndRegion(code, region);
            return wilaya.map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    /**
     * Get wilaya by name and region
     */
    @GetMapping("/name/{name}/region/{region}")
    public ResponseEntity<WilayaDTO> getWilayaByNameAndRegion(@PathVariable String name, @PathVariable String region) {
        try {
            Optional<WilayaDTO> wilaya = wilayaService.getWilayaByNameAndRegion(name, region);
            return wilaya.map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    /**
     * Test endpoint to check if wilayas are working
     */
    @GetMapping("/test")
    public ResponseEntity<Map<String, Object>> testWilayas() {
        Map<String, Object> response = new HashMap<>();
        try {
            long count = wilayaService.getWilayasCount();
            List<WilayaDTO> wilayas = wilayaService.getAllWilayas();
            List<String> regions = wilayaService.getAllRegions();
            
            response.put("success", true);
            response.put("count", count);
            response.put("wilayasCount", wilayas.size());
            response.put("regions", regions);
            response.put("message", "Wilayas system is working correctly");
            
            if (wilayas.size() > 0) {
                response.put("firstWilaya", wilayas.get(0));
            }
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("error", e.getMessage());
            response.put("message", "Error in wilayas system");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
}
