package com.amrane.site_backend.service;

import com.amrane.site_backend.entity.PackProduct;
import com.amrane.site_backend.entity.Pack;
import com.amrane.site_backend.entity.Product;
import com.amrane.site_backend.repository.PackProductRepository;
import com.amrane.site_backend.repository.PackRepository;
import com.amrane.site_backend.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class PackProductService {
    
    @Autowired
    private PackProductRepository packProductRepository;
    
    @Autowired
    private PackRepository packRepository;
    
    @Autowired
    private ProductRepository productRepository;
    
    /**
     * Get all pack products
     */
    public List<PackProduct> getAllPackProducts() {
        return packProductRepository.findAll();
    }
    
    /**
     * Get pack product by ID
     */
    public Optional<PackProduct> getPackProductById(Long id) {
        return packProductRepository.findById(id);
    }
    
    /**
     * Get all products in a pack
     */
    public List<PackProduct> getProductsByPackId(Long packId) {
        return packProductRepository.findByPackId(packId);
    }
    
    /**
     * Get all packs containing a specific product
     */
    public List<PackProduct> getPacksByProductId(Long productId) {
        return packProductRepository.findByProductId(productId);
    }
    
    /**
     * Get all products in a pack with product details
     */
    @Transactional(readOnly = true)
    public List<PackProduct> getProductsByPackIdWithDetails(Long packId) {
        List<PackProduct> packProducts = packProductRepository.findByPackIdWithProduct(packId);
        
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
     * Get all packs containing a specific product with pack details
     */
    public List<PackProduct> getPacksByProductIdWithDetails(Long productId) {
        return packProductRepository.findByProductIdWithPack(productId);
    }
    
    /**
     * Create a new pack product relationship
     */
    public PackProduct createPackProduct(PackProduct packProduct) {
        // Validate that both pack and product exist
        if (packProduct.getPack() == null || packProduct.getPack().getId() == null) {
            throw new IllegalArgumentException("Pack is required for creating a pack product relationship");
        }
        
        if (packProduct.getProduct() == null || packProduct.getProduct().getId() == null) {
            throw new IllegalArgumentException("Product is required for creating a pack product relationship");
        }
        
        Optional<Pack> pack = packRepository.findById(packProduct.getPack().getId());
        if (pack.isEmpty()) {
            throw new IllegalArgumentException("Pack with ID " + packProduct.getPack().getId() + " not found");
        }
        
        Optional<Product> product = productRepository.findById(packProduct.getProduct().getId());
        if (product.isEmpty()) {
            throw new IllegalArgumentException("Product with ID " + packProduct.getProduct().getId() + " not found");
        }
        
        // Check if this relationship already exists
        List<PackProduct> existingRelations = packProductRepository.findByPackId(packProduct.getPack().getId())
                .stream()
                .filter(pp -> pp.getProduct().getId().equals(packProduct.getProduct().getId()))
                .toList();
        
        if (!existingRelations.isEmpty()) {
            throw new IllegalArgumentException("Product is already in this pack");
        }
        
        packProduct.setPack(pack.get());
        packProduct.setProduct(product.get());
        
        // Set default quantity if not provided
        if (packProduct.getQuantity() == null) {
            packProduct.setQuantity(1);
        }
        
        return packProductRepository.save(packProduct);
    }
    
    /**
     * Update an existing pack product relationship
     */
    public PackProduct updatePackProduct(Long id, PackProduct packProductDetails) {
        Optional<PackProduct> existingRelation = packProductRepository.findById(id);
        if (existingRelation.isEmpty()) {
            throw new IllegalArgumentException("Pack product relationship with ID " + id + " not found");
        }
        
        PackProduct packProduct = existingRelation.get();
        
        // Update quantity
        if (packProductDetails.getQuantity() != null) {
            packProduct.setQuantity(packProductDetails.getQuantity());
        }
        
        // Update pack if provided
        if (packProductDetails.getPack() != null && packProductDetails.getPack().getId() != null) {
            Optional<Pack> pack = packRepository.findById(packProductDetails.getPack().getId());
            if (pack.isEmpty()) {
                throw new IllegalArgumentException("Pack with ID " + packProductDetails.getPack().getId() + " not found");
            }
            packProduct.setPack(pack.get());
        }
        
        // Update product if provided
        if (packProductDetails.getProduct() != null && packProductDetails.getProduct().getId() != null) {
            Optional<Product> product = productRepository.findById(packProductDetails.getProduct().getId());
            if (product.isEmpty()) {
                throw new IllegalArgumentException("Product with ID " + packProductDetails.getProduct().getId() + " not found");
            }
            packProduct.setProduct(product.get());
        }
        
        return packProductRepository.save(packProduct);
    }
    
    /**
     * Delete a pack product relationship
     */
    public void deletePackProduct(Long id) {
        if (!packProductRepository.existsById(id)) {
            throw new IllegalArgumentException("Pack product relationship with ID " + id + " not found");
        }
        packProductRepository.deleteById(id);
    }
    
    /**
     * Delete all products from a pack
     */
    public void deleteAllProductsFromPack(Long packId) {
        List<PackProduct> packProducts = packProductRepository.findByPackId(packId);
        packProductRepository.deleteAll(packProducts);
    }
    
    /**
     * Delete a specific product from a pack
     */
    public void deleteProductFromPack(Long packId, Long productId) {
        List<PackProduct> packProducts = packProductRepository.findByPackId(packId)
                .stream()
                .filter(pp -> pp.getProduct().getId().equals(productId))
                .toList();
        
        if (packProducts.isEmpty()) {
            throw new IllegalArgumentException("Product with ID " + productId + " not found in pack with ID " + packId);
        }
        
        packProductRepository.deleteAll(packProducts);
    }
    
    /**
     * Check if a pack product relationship exists
     */
    public boolean existsById(Long id) {
        return packProductRepository.existsById(id);
    }
    
    /**
     * Check if a product is in a pack
     */
    public boolean isProductInPack(Long packId, Long productId) {
        return packProductRepository.findByPackId(packId)
                .stream()
                .anyMatch(pp -> pp.getProduct().getId().equals(productId));
    }
    
    /**
     * Get count of products in a pack
     */
    public long getProductCountInPack(Long packId) {
        return packProductRepository.findByPackId(packId).size();
    }
    
    /**
     * Get count of packs containing a product
     */
    public long getPackCountForProduct(Long productId) {
        return packProductRepository.findByProductId(productId).size();
    }
}
