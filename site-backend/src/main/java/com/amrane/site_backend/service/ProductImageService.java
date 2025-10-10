package com.amrane.site_backend.service;

import com.amrane.site_backend.entity.ProductImage;
import com.amrane.site_backend.entity.Product;
import com.amrane.site_backend.repository.ProductImageRepository;
import com.amrane.site_backend.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class ProductImageService {
    
    @Autowired
    private ProductImageRepository productImageRepository;
    
    @Autowired
    private ProductRepository productRepository;
    
    /**
     * Get all product images
     */
    public List<ProductImage> getAllProductImages() {
        return productImageRepository.findAll();
    }
    
    /**
     * Get product image by ID
     */
    public Optional<ProductImage> getProductImageById(Long id) {
        return productImageRepository.findById(id);
    }
    
    /**
     * Get all images for a specific product
     */
    public List<ProductImage> getImagesByProductId(Long productId) {
        return productImageRepository.findByProductId(productId);
    }
    
    /**
     * Get all images for a product ordered by sort order
     */
    public List<ProductImage> getImagesByProductIdOrdered(Long productId) {
        return productImageRepository.findByProductIdOrderBySortOrder(productId);
    }
    
    /**
     * Get the primary image for a product
     */
    public Optional<ProductImage> getPrimaryImageByProductId(Long productId) {
        return productImageRepository.findPrimaryImageByProductId(productId);
    }
    
    /**
     * Create a new product image
     */
    public ProductImage createProductImage(ProductImage productImage) {
        // Validate that the product exists
        if (productImage.getProduct() == null || productImage.getProduct().getId() == null) {
            throw new IllegalArgumentException("Product is required for creating a product image");
        }
        
        Optional<Product> product = productRepository.findById(productImage.getProduct().getId());
        if (product.isEmpty()) {
            throw new IllegalArgumentException("Product with ID " + productImage.getProduct().getId() + " not found");
        }
        
        productImage.setProduct(product.get());
        
        // If this is set as primary, unset other primary images for this product
        if (productImage.getIsPrimary() != null && productImage.getIsPrimary()) {
            setAsPrimaryImage(productImage);
        }
        
        return productImageRepository.save(productImage);
    }
    
    /**
     * Update an existing product image
     */
    public ProductImage updateProductImage(Long id, ProductImage productImageDetails) {
        Optional<ProductImage> existingImage = productImageRepository.findById(id);
        if (existingImage.isEmpty()) {
            throw new IllegalArgumentException("Product image with ID " + id + " not found");
        }
        
        ProductImage productImage = existingImage.get();
        
        // Update fields
        if (productImageDetails.getImageUrl() != null) {
            productImage.setImageUrl(productImageDetails.getImageUrl());
        }
        if (productImageDetails.getIsPrimary() != null) {
            productImage.setIsPrimary(productImageDetails.getIsPrimary());
            
            // If setting as primary, unset other primary images
            if (productImageDetails.getIsPrimary()) {
                setAsPrimaryImage(productImage);
            }
        }
        if (productImageDetails.getSortOrder() != null) {
            productImage.setSortOrder(productImageDetails.getSortOrder());
        }
        if (productImageDetails.getProduct() != null && productImageDetails.getProduct().getId() != null) {
            Optional<Product> product = productRepository.findById(productImageDetails.getProduct().getId());
            if (product.isEmpty()) {
                throw new IllegalArgumentException("Product with ID " + productImageDetails.getProduct().getId() + " not found");
            }
            productImage.setProduct(product.get());
        }
        
        return productImageRepository.save(productImage);
    }
    
    /**
     * Delete a product image
     */
    public void deleteProductImage(Long id) {
        if (!productImageRepository.existsById(id)) {
            throw new IllegalArgumentException("Product image with ID " + id + " not found");
        }
        productImageRepository.deleteById(id);
    }
    
    /**
     * Delete all images for a specific product
     */
    public void deleteImagesByProductId(Long productId) {
        productImageRepository.deleteByProductId(productId);
    }
    
    /**
     * Set an image as primary (unset others for the same product)
     */
    public ProductImage setAsPrimaryImage(Long imageId) {
        Optional<ProductImage> image = productImageRepository.findById(imageId);
        if (image.isEmpty()) {
            throw new IllegalArgumentException("Product image with ID " + imageId + " not found");
        }
        
        return setAsPrimaryImage(image.get());
    }
    
    /**
     * Set an image as primary (unset others for the same product)
     */
    private ProductImage setAsPrimaryImage(ProductImage productImage) {
        // Unset all other primary images for this product
        List<ProductImage> existingPrimaryImages = productImageRepository.findByProductId(productImage.getProduct().getId())
                .stream()
                .filter(img -> img.getIsPrimary() != null && img.getIsPrimary() && !img.getId().equals(productImage.getId()))
                .toList();
        
        for (ProductImage existingImage : existingPrimaryImages) {
            existingImage.setIsPrimary(false);
            productImageRepository.save(existingImage);
        }
        
        // Set this image as primary
        productImage.setIsPrimary(true);
        return productImageRepository.save(productImage);
    }
    
    /**
     * Check if a product image exists
     */
    public boolean existsById(Long id) {
        return productImageRepository.existsById(id);
    }
    
    /**
     * Get count of images for a product
     */
    public long getImageCountByProductId(Long productId) {
        return productImageRepository.countByProductId(productId);
    }
    
    /**
     * Get all primary images
     */
    public List<ProductImage> getAllPrimaryImages() {
        return productImageRepository.findByIsPrimaryTrue();
    }
}
