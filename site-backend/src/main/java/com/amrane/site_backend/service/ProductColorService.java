package com.amrane.site_backend.service;

import com.amrane.site_backend.entity.ProductColor;
import com.amrane.site_backend.entity.Product;
import com.amrane.site_backend.repository.ProductColorRepository;
import com.amrane.site_backend.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class ProductColorService {
    
    @Autowired
    private ProductColorRepository productColorRepository;
    
    @Autowired
    private ProductRepository productRepository;
    
    /**
     * Get all product colors
     */
    public List<ProductColor> getAllProductColors() {
        return productColorRepository.findAll();
    }
    
    /**
     * Get product color by ID
     */
    public Optional<ProductColor> getProductColorById(Long id) {
        return productColorRepository.findById(id);
    }
    
    /**
     * Get all colors for a specific product
     */
    public List<ProductColor> getColorsByProductId(Long productId) {
        return productColorRepository.findByProductId(productId);
    }
    
    /**
     * Create a new product color
     */
    public ProductColor createProductColor(ProductColor productColor) {
        // Validate that the product exists
        if (productColor.getProduct() == null || productColor.getProduct().getId() == null) {
            throw new IllegalArgumentException("Product is required for creating a product color");
        }
        
        Optional<Product> product = productRepository.findById(productColor.getProduct().getId());
        if (product.isEmpty()) {
            throw new IllegalArgumentException("Product with ID " + productColor.getProduct().getId() + " not found");
        }
        
        productColor.setProduct(product.get());
        return productColorRepository.save(productColor);
    }
    
    /**
     * Update an existing product color
     */
    public ProductColor updateProductColor(Long id, ProductColor productColorDetails) {
        Optional<ProductColor> existingColor = productColorRepository.findById(id);
        if (existingColor.isEmpty()) {
            throw new IllegalArgumentException("Product color with ID " + id + " not found");
        }
        
        ProductColor productColor = existingColor.get();
        
        // Update fields
        if (productColorDetails.getName() != null) {
            productColor.setName(productColorDetails.getName());
        }
        if (productColorDetails.getHex() != null) {
            productColor.setHex(productColorDetails.getHex());
        }
        if (productColorDetails.getProduct() != null && productColorDetails.getProduct().getId() != null) {
            Optional<Product> product = productRepository.findById(productColorDetails.getProduct().getId());
            if (product.isEmpty()) {
                throw new IllegalArgumentException("Product with ID " + productColorDetails.getProduct().getId() + " not found");
            }
            productColor.setProduct(product.get());
        }
        
        return productColorRepository.save(productColor);
    }
    
    /**
     * Delete a product color
     */
    public void deleteProductColor(Long id) {
        if (!productColorRepository.existsById(id)) {
            throw new IllegalArgumentException("Product color with ID " + id + " not found");
        }
        productColorRepository.deleteById(id);
    }
    
    /**
     * Delete all colors for a specific product
     */
    public void deleteColorsByProductId(Long productId) {
        List<ProductColor> colors = productColorRepository.findByProductId(productId);
        productColorRepository.deleteAll(colors);
    }
    
    /**
     * Check if a product color exists
     */
    public boolean existsById(Long id) {
        return productColorRepository.existsById(id);
    }
    
    /**
     * Get count of colors for a product
     */
    public long getColorCountByProductId(Long productId) {
        return productColorRepository.findByProductId(productId).size();
    }
}
