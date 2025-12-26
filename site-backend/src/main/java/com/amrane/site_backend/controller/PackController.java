package com.amrane.site_backend.controller;

import com.amrane.site_backend.dto.PackDTO;
import com.amrane.site_backend.dto.PackCreateUpdateDTO;
import com.amrane.site_backend.entity.Pack;
import com.amrane.site_backend.service.PackService;
import com.amrane.site_backend.service.MappingService;
import io.swagger.v3.oas.annotations.Operation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/packs")
@CrossOrigin(origins = "*")
public class PackController {
    
    @Autowired
    private PackService packService;
    
    @Autowired
    private MappingService mappingService;
    
    @GetMapping
    public ResponseEntity<List<PackDTO>> getAllPacks() {
        List<Pack> packs = packService.getAllPacks();
        List<PackDTO> packDTOs = packs.stream()
                .map(mappingService::toPackDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(packDTOs);
    }

    @Operation(summary = "Get packs with pagination", description = "Returns a paginated list of packs. Supports standard Spring pageable params: page, size, sort.")
    @GetMapping("/page")
    public ResponseEntity<Page<PackDTO>> getPacksPage(Pageable pageable) {
        Page<Pack> page = packService.getAllPacks(pageable);
        Page<PackDTO> dtoPage = page.map(mappingService::toPackDTO);
        return ResponseEntity.ok(dtoPage);
    }
    
    @GetMapping("/available")
    public ResponseEntity<List<PackDTO>> getAvailablePacks() {
        List<Pack> packs = packService.getAvailablePacks();
        List<PackDTO> packDTOs = packs.stream()
                .map(mappingService::toPackDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(packDTOs);
    }
    
    @GetMapping("/valid")
    public ResponseEntity<List<PackDTO>> getValidPacks() {
        List<Pack> packs = packService.getValidPacks();
        List<PackDTO> packDTOs = packs.stream()
                .map(mappingService::toPackDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(packDTOs);
    }
    
    @GetMapping("/savings")
    public ResponseEntity<List<PackDTO>> getPacksOrderBySavings() {
        List<Pack> packs = packService.getPacksOrderBySavings();
        List<PackDTO> packDTOs = packs.stream()
                .map(mappingService::toPackDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(packDTOs);
    }
    
    @GetMapping("/search")
    public ResponseEntity<List<PackDTO>> searchPacksByName(@RequestParam String name) {
        List<Pack> packs = packService.searchPacksByName(name);
        List<PackDTO> packDTOs = packs.stream()
                .map(mappingService::toPackDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(packDTOs);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<PackDTO> getPackById(@PathVariable Long id) {
        Optional<Pack> pack = packService.getPackById(id);
        return pack.map(p -> ResponseEntity.ok(mappingService.toPackDTO(p)))
                .orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping
    public ResponseEntity<?> createPack(@Valid @RequestBody PackCreateUpdateDTO packDTO) {
        try {
            Pack createdPack = packService.createPack(packDTO);
            PackDTO dto = mappingService.toPackDTO(createdPack);
            return ResponseEntity.status(HttpStatus.CREATED).body(dto);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(java.util.Map.of(
                    "message", e.getMessage() != null ? e.getMessage() : "Requête invalide"
            ));
        }
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<PackDTO> updatePack(@PathVariable Long id, @Valid @RequestBody PackCreateUpdateDTO packDTO) {
        try {
            Pack updatedPack = packService.updatePack(id, packDTO);
            PackDTO dto = mappingService.toPackDTO(updatedPack);
            return ResponseEntity.ok(dto);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePack(@PathVariable Long id) {
        try {
            packService.deletePack(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @PostMapping("/{id}/products/{productId}")
    public ResponseEntity<PackDTO> addProductToPack(
            @PathVariable Long id,
            @PathVariable Long productId,
            @RequestParam(defaultValue = "1") Integer quantity) {
        try {
            Pack pack = packService.addProductToPack(id, productId, quantity);
            PackDTO dto = mappingService.toPackDTO(pack);
            return ResponseEntity.ok(dto);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @DeleteMapping("/{id}/products/{productId}")
    public ResponseEntity<PackDTO> removeProductFromPack(
            @PathVariable Long id,
            @PathVariable Long productId) {
        try {
            Pack pack = packService.removeProductFromPack(id, productId);
            PackDTO dto = mappingService.toPackDTO(pack);
            return ResponseEntity.ok(dto);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @PutMapping("/{id}/toggle")
    public ResponseEntity<PackDTO> togglePackAvailability(@PathVariable Long id) {
        try {
            Pack pack = packService.togglePackAvailability(id);
            PackDTO dto = mappingService.toPackDTO(pack);
            return ResponseEntity.ok(dto);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @Operation(summary = "Get packs by delivery company", description = "Returns all available packs for a specific delivery company")
    @GetMapping("/delivery-company/{deliveryCompanyName}")
    public ResponseEntity<List<PackDTO>> getPacksByDeliveryCompany(@PathVariable String deliveryCompanyName) {
        try {
            List<Pack> packs = packService.getAllPacks();
            List<PackDTO> packDTOs = packs.stream()
                    .filter(pack -> pack.getDeliveryCompany() != null && 
                            pack.getDeliveryCompany().getName().equalsIgnoreCase(deliveryCompanyName))
                    .map(mappingService::toPackDTO)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(packDTOs);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get packs without delivery company", description = "Returns all available packs that don't have a delivery company assigned")
    @GetMapping("/no-delivery-company")
    public ResponseEntity<List<PackDTO>> getPacksWithoutDeliveryCompany() {
        try {
            List<Pack> packs = packService.getAllPacks();
            List<PackDTO> packDTOs = packs.stream()
                    .filter(pack -> pack.getDeliveryCompany() == null)
                    .map(mappingService::toPackDTO)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(packDTOs);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get packs by promotion ID", description = "Returns all available packs that are applicable to the given promotion")
    @GetMapping("/promotion/{promotionId}")
    public ResponseEntity<List<PackDTO>> getPacksByPromotionId(
            @io.swagger.v3.oas.annotations.Parameter(description = "Promotion ID") @PathVariable Long promotionId) {
        try {
            List<Pack> packs = packService.getPacksByPromotionId(promotionId);
            List<PackDTO> packDTOs = packs.stream()
                    .map(mappingService::toPackDTO)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(packDTOs);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get products in pack with details", description = "Returns all products in a specific pack with full product details")
    @GetMapping("/pack-products/pack/{packId}/with-details")
    @Transactional(readOnly = true)
    public ResponseEntity<List<com.amrane.site_backend.entity.PackProduct>> getProductsInPackWithDetails(
            @io.swagger.v3.oas.annotations.Parameter(description = "Pack ID") @PathVariable Long packId) {
        try {
            List<com.amrane.site_backend.entity.PackProduct> packProducts = packService.getProductsInPackWithDetails(packId);
            return ResponseEntity.ok(packProducts);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
