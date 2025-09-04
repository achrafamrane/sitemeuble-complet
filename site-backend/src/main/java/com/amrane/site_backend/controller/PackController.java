package com.amrane.site_backend.controller;

import com.amrane.site_backend.entity.Pack;
import com.amrane.site_backend.service.PackService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/packs")
@CrossOrigin(origins = "*")
public class PackController {
    
    @Autowired
    private PackService packService;
    
    @GetMapping
    public ResponseEntity<List<Pack>> getAllPacks() {
        List<Pack> packs = packService.getAllPacks();
        return ResponseEntity.ok(packs);
    }
    
    @GetMapping("/available")
    public ResponseEntity<List<Pack>> getAvailablePacks() {
        List<Pack> packs = packService.getAvailablePacks();
        return ResponseEntity.ok(packs);
    }
    
    @GetMapping("/valid")
    public ResponseEntity<List<Pack>> getValidPacks() {
        List<Pack> packs = packService.getValidPacks();
        return ResponseEntity.ok(packs);
    }
    
    @GetMapping("/category/{category}")
    public ResponseEntity<List<Pack>> getPacksByCategory(@PathVariable String category) {
        List<Pack> packs = packService.getPacksByCategory(category);
        return ResponseEntity.ok(packs);
    }
    
    @GetMapping("/savings")
    public ResponseEntity<List<Pack>> getPacksOrderBySavings() {
        List<Pack> packs = packService.getPacksOrderBySavings();
        return ResponseEntity.ok(packs);
    }
    
    @GetMapping("/search")
    public ResponseEntity<List<Pack>> searchPacksByName(@RequestParam String name) {
        List<Pack> packs = packService.searchPacksByName(name);
        return ResponseEntity.ok(packs);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Pack> getPackById(@PathVariable Long id) {
        Optional<Pack> pack = packService.getPackById(id);
        return pack.map(ResponseEntity::ok)
                   .orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping
    public ResponseEntity<Pack> createPack(@Valid @RequestBody Pack pack) {
        try {
            Pack createdPack = packService.createPack(pack);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdPack);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Pack> updatePack(@PathVariable Long id, @Valid @RequestBody Pack packDetails) {
        try {
            Pack updatedPack = packService.updatePack(id, packDetails);
            return ResponseEntity.ok(updatedPack);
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
    public ResponseEntity<Pack> addProductToPack(
            @PathVariable Long id,
            @PathVariable Long productId,
            @RequestParam(defaultValue = "1") Integer quantity) {
        try {
            Pack pack = packService.addProductToPack(id, productId, quantity);
            return ResponseEntity.ok(pack);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @DeleteMapping("/{id}/products/{productId}")
    public ResponseEntity<Pack> removeProductFromPack(
            @PathVariable Long id,
            @PathVariable Long productId) {
        try {
            Pack pack = packService.removeProductFromPack(id, productId);
            return ResponseEntity.ok(pack);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @PutMapping("/{id}/toggle")
    public ResponseEntity<Pack> togglePackAvailability(@PathVariable Long id) {
        try {
            Pack pack = packService.togglePackAvailability(id);
            return ResponseEntity.ok(pack);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
}
