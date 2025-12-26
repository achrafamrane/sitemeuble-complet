package com.amrane.site_backend.service;

import com.amrane.site_backend.dto.PackCreateUpdateDTO;
import com.amrane.site_backend.entity.DeliveryCompany;
import com.amrane.site_backend.entity.Pack;
import com.amrane.site_backend.entity.PackProduct;
import com.amrane.site_backend.entity.Product;
import com.amrane.site_backend.entity.Promotion;
import com.amrane.site_backend.repository.DeliveryCompanyRepository;
import com.amrane.site_backend.repository.PackRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class PackService {
    
    @Autowired
    private PackRepository packRepository;
    
    @Autowired
    private ProductService productService;
    
    @Autowired
    private FileStorageService fileStorageService;
    
    @Autowired
    private DeliveryCompanyRepository deliveryCompanyRepository;
    
    @Autowired
    @org.springframework.context.annotation.Lazy
    private PromotionService promotionService;
    
    public List<Pack> getAllPacks() {
        return packRepository.findAll();
    }

    public Page<Pack> getAllPacks(Pageable pageable) {
        return packRepository.findAll(pageable);
    }
    
    public List<Pack> getAvailablePacks() {
        return packRepository.findAvailablePacks();
    }
    
    public List<Pack> getValidPacks() {
        return packRepository.findValidPacks(LocalDateTime.now());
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
    
    public Pack createPack(PackCreateUpdateDTO dto) {
        Pack pack = new Pack();
        pack.setName(dto.getName());
        pack.setDescription(dto.getDescription());
        pack.setImage(dto.getImage());
        pack.setOriginalPrice(dto.getOriginalPrice());
        pack.setPackPrice(dto.getPackPrice());
        pack.setFeatures(dto.getFeatures());
        pack.setIsAvailable(dto.getIsAvailable() != null ? dto.getIsAvailable() : true);
        pack.setValidUntil(dto.getValidUntil());
        
        // Set delivery company if provided
        if (dto.getDeliveryCompanyId() != null) {
            DeliveryCompany deliveryCompany = deliveryCompanyRepository.findById(dto.getDeliveryCompanyId())
                    .orElseThrow(() -> new RuntimeException("Delivery company not found with ID: " + dto.getDeliveryCompanyId()));
            pack.setDeliveryCompany(deliveryCompany);
        }
        
        Pack savedPack = packRepository.save(pack);
        initializeLazyCollections(savedPack);
        return savedPack;
    }
    
    public Pack updatePack(Long id, PackCreateUpdateDTO dto) {
        Pack pack = packRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Pack non trouvé avec l'ID: " + id));
        
        // Delete old image file if it's being replaced or removed
        if (pack.getImage() != null && !pack.getImage().isEmpty()) {
            String newImage = dto.getImage();
            boolean imageChanged = (newImage == null || newImage.isEmpty() || !pack.getImage().equals(newImage));
            
            if (imageChanged) {
                try {
                    fileStorageService.deleteFile(pack.getImage());
                    System.out.println("Deleted old pack image: " + pack.getImage());
                } catch (Exception e) {
                    System.err.println("Failed to delete old pack image: " + e.getMessage());
                }
            }
        }
        
        pack.setName(dto.getName());
        pack.setDescription(dto.getDescription());
        pack.setImage(dto.getImage());
        pack.setOriginalPrice(dto.getOriginalPrice());
        pack.setPackPrice(dto.getPackPrice());
        pack.setFeatures(dto.getFeatures());
        pack.setIsAvailable(dto.getIsAvailable() != null ? dto.getIsAvailable() : true);
        pack.setValidUntil(dto.getValidUntil());
        
        // Set delivery company if provided
        if (dto.getDeliveryCompanyId() != null) {
            DeliveryCompany deliveryCompany = deliveryCompanyRepository.findById(dto.getDeliveryCompanyId())
                    .orElseThrow(() -> new RuntimeException("Delivery company not found with ID: " + dto.getDeliveryCompanyId()));
            pack.setDeliveryCompany(deliveryCompany);
        } else {
            pack.setDeliveryCompany(null);
        }
        
        Pack savedPack = packRepository.save(pack);
        initializeLazyCollections(savedPack);
        return savedPack;
    }
    
    public void deletePack(Long id) {
        Pack pack = packRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Pack non trouvé avec l'ID: " + id));
        
        // Delete pack image file if exists
        if (pack.getImage() != null && !pack.getImage().isEmpty()) {
            try {
                fileStorageService.deleteFile(pack.getImage());
                System.out.println("Deleted pack image: " + pack.getImage());
            } catch (Exception e) {
                System.err.println("Failed to delete pack image: " + e.getMessage());
            }
        }
        
        packRepository.delete(pack);
    }
    
    public Pack addProductToPack(Long packId, Long productId, Integer quantity) {
        Pack pack = packRepository.findById(packId)
                .orElseThrow(() -> new RuntimeException("Pack non trouvé avec l'ID: " + packId));
        
        Product product = productService.getProductById(productId)
                .orElseThrow(() -> new RuntimeException("Produit non trouvé avec l'ID: " + productId));
        
        // Initialize collections to avoid lazy loading issues
        initializeLazyCollections(pack);
        
        int qtyToAdd = quantity != null && quantity > 0 ? quantity : 1;
        
        // If the product already exists in the pack, increase its quantity instead of adding a duplicate
        PackProduct existing = pack.getProducts().stream()
                .filter(pp -> pp.getProduct() != null && pp.getProduct().getId().equals(product.getId()))
                .findFirst()
                .orElse(null);
        
        if (existing != null) {
            int current = existing.getQuantity() != null ? existing.getQuantity() : 0;
            existing.setQuantity(current + qtyToAdd);
        } else {
            PackProduct packProduct = new PackProduct();
            packProduct.setPack(pack);
            packProduct.setProduct(product);
            packProduct.setQuantity(qtyToAdd);
            pack.getProducts().add(packProduct);
        }
        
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
     * Get packs by promotion ID
     * Returns all available packs that are applicable to the given promotion
     */
    @Transactional(readOnly = true)
    public List<Pack> getPacksByPromotionId(Long promotionId) {
        Optional<Promotion> promotionOpt = promotionService.getPromotionById(promotionId);
        if (promotionOpt.isEmpty()) {
            return new ArrayList<>();
        }
        
        Promotion promotion = promotionOpt.get();
        List<Pack> packs = new ArrayList<>();
        
        // Check if promotion is active and valid
        LocalDateTime now = LocalDateTime.now();
        if (!promotion.getIsActive() || 
            now.isBefore(promotion.getValidFrom()) || 
            now.isAfter(promotion.getValidUntil())) {
            return new ArrayList<>();
        }
        
        // Get packs based on promotion scope
        if (promotion.getScope() == Promotion.PromotionScope.ALL_PACKS) {
            // Return all available packs
            packs = getAvailablePacks();
            // Also filter by validUntil date if pack has one
            packs = packs.stream()
                .filter(pack -> pack.getValidUntil() == null || pack.getValidUntil().isAfter(now))
                .collect(Collectors.toList());
        }
        // Note: Other scopes (SPECIFIC_PRODUCTS, SPECIFIC_CATEGORIES, ALL_PRODUCTS) are not applicable to packs
        
        // Initialize lazy collections for all packs
        packs.forEach(this::initializeLazyCollections);
        
        return packs;
    }
    
    @Autowired
    @org.springframework.context.annotation.Lazy
    private PackProductService packProductService;
    
    /**
     * Get all products in a pack with product details
     */
    @Transactional(readOnly = true)
    public List<PackProduct> getProductsInPackWithDetails(Long packId) {
        List<PackProduct> packProducts = packProductService.getProductsByPackIdWithDetails(packId);
        
        // Initialize lazy-loaded associations to avoid "no session" errors
        for (PackProduct packProduct : packProducts) {
            if (packProduct.getPack() != null) {
                // Force initialization of pack's basic properties
                packProduct.getPack().getId();
                packProduct.getPack().getName();
                packProduct.getPack().getImage();
                packProduct.getPack().getOriginalPrice();
                packProduct.getPack().getPackPrice();
                packProduct.getPack().getSavings();
                packProduct.getPack().getIsAvailable();
            }
            if (packProduct.getProduct() != null) {
                // Force initialization of product's basic properties
                packProduct.getProduct().getId();
                packProduct.getProduct().getName();
                packProduct.getProduct().getImage();
                packProduct.getProduct().getPrice();
                packProduct.getProduct().getInStock();
                if (packProduct.getProduct().getCategory() != null) {
                    packProduct.getProduct().getCategory().getSlug();
                }
            }
        }
        
        return packProducts;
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
