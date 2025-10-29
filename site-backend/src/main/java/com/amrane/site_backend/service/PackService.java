package com.amrane.site_backend.service;

import com.amrane.site_backend.entity.Pack;
import com.amrane.site_backend.entity.PackProduct;
import com.amrane.site_backend.entity.Product;
import com.amrane.site_backend.repository.PackRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class PackService {
    
    @Autowired
    private PackRepository packRepository;
    
    @Autowired
    private ProductService productService;
    
    public List<Pack> getAllPacks() {
        return packRepository.findAll();
    }
    
    public List<Pack> getAvailablePacks() {
        return packRepository.findAvailablePacks();
    }
    
    public List<Pack> getValidPacks() {
        return packRepository.findValidPacks(LocalDateTime.now());
    }
    
    public List<Pack> getPacksByCategory(String category) {
        return packRepository.findByCategoryAndAvailable(category);
    }
    
    public List<Pack> getPacksOrderBySavings() {
        return packRepository.findPacksOrderBySavings();
    }
    
    public List<Pack> searchPacksByName(String name) {
        return packRepository.findByNameContaining(name);
    }
    
    public Optional<Pack> getPackById(Long id) {
        return packRepository.findById(id);
    }
    
    public Pack createPack(Pack pack) {
        Pack savedPack = packRepository.save(pack);
        initializeLazyCollections(savedPack);
        return savedPack;
    }
    
    public Pack updatePack(Long id, Pack packDetails) {
        Pack pack = packRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Pack non trouvé avec l'ID: " + id));
        
        pack.setName(packDetails.getName());
        pack.setDescription(packDetails.getDescription());
        pack.setImage(packDetails.getImage());
        pack.setOriginalPrice(packDetails.getOriginalPrice());
        pack.setPackPrice(packDetails.getPackPrice());
        pack.setFeatures(packDetails.getFeatures());
        pack.setCategory(packDetails.getCategory());
        pack.setIsAvailable(packDetails.getIsAvailable());
        pack.setValidUntil(packDetails.getValidUntil());
        
        Pack savedPack = packRepository.save(pack);
        initializeLazyCollections(savedPack);
        return savedPack;
    }
    
    public void deletePack(Long id) {
        Pack pack = packRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Pack non trouvé avec l'ID: " + id));
        
        packRepository.delete(pack);
    }
    
    public Pack addProductToPack(Long packId, Long productId, Integer quantity) {
        Pack pack = packRepository.findById(packId)
                .orElseThrow(() -> new RuntimeException("Pack non trouvé avec l'ID: " + packId));
        
        Product product = productService.getProductById(productId)
                .orElseThrow(() -> new RuntimeException("Produit non trouvé avec l'ID: " + productId));
        
        // Initialize collections to avoid lazy loading issues
        initializeLazyCollections(pack);
        
        PackProduct packProduct = new PackProduct();
        packProduct.setPack(pack);
        packProduct.setProduct(product);
        packProduct.setQuantity(quantity != null ? quantity : 1);
        
        pack.getProducts().add(packProduct);
        
        Pack savedPack = packRepository.save(pack);
        initializeLazyCollections(savedPack);
        return savedPack;
    }
    
    public Pack removeProductFromPack(Long packId, Long productId) {
        Pack pack = packRepository.findById(packId)
                .orElseThrow(() -> new RuntimeException("Pack non trouvé avec l'ID: " + packId));
        
        // Initialize collections to avoid lazy loading issues
        initializeLazyCollections(pack);
        
        pack.getProducts().removeIf(pp -> pp.getProduct().getId().equals(productId));
        
        Pack savedPack = packRepository.save(pack);
        initializeLazyCollections(savedPack);
        return savedPack;
    }
    
    public Pack togglePackAvailability(Long id) {
        Pack pack = packRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Pack non trouvé avec l'ID: " + id));
        
        pack.setIsAvailable(!pack.getIsAvailable());
        
        Pack savedPack = packRepository.save(pack);
        initializeLazyCollections(savedPack);
        return savedPack;
    }
    
    /**
     * Helper method to initialize lazy collections within the transaction
     */
    private void initializeLazyCollections(Pack pack) {
        // Initialize lazy collections
        if (pack.getProducts() != null) {
            pack.getProducts().size(); // Force initialization
        }
        
        // DeliveryCompany is eagerly loaded, so no need to initialize it
    }
}
