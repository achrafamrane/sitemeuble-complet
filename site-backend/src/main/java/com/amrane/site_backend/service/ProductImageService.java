package com.amrane.site_backend.service;

import com.amrane.site_backend.entity.ProductImage;
import com.amrane.site_backend.entity.Product;
import com.amrane.site_backend.repository.ProductImageRepository;
import com.amrane.site_backend.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class ProductImageService {
    
    @Autowired
    private ProductImageRepository productImageRepository;
    
    @Autowired
    private ProductRepository productRepository;
    
    @Autowired
    private FileStorageService fileStorageService;
    
    @Value("${server.port:8089}")
    private String serverPort;
    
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
        Optional<ProductImage> imageOptional = productImageRepository.findById(id);
        if (imageOptional.isEmpty()) {
            throw new IllegalArgumentException("Product image with ID " + id + " not found");
        }
        
        ProductImage image = imageOptional.get();
        
        // Extract file path from URL and delete physical file
        try {
            String imageUrl = image.getImageUrl();
            if (imageUrl != null && imageUrl.contains("/uploads/")) {
                String filePath = imageUrl.substring(imageUrl.indexOf("/uploads/") + 8);
                fileStorageService.deleteFile(filePath);
                System.out.println("ProductImageService: Deleted physical file: " + filePath);
            }
        } catch (Exception e) {
            System.err.println("ProductImageService: Failed to delete physical file: " + e.getMessage());
            // Continue with database deletion even if file deletion fails
        }
        
        productImageRepository.deleteById(id);
    }
    
    /**
     * Delete all images for a specific product
     */
    public void deleteImagesByProductId(Long productId) {
        // Get all images first to delete physical files
        List<ProductImage> images = productImageRepository.findByProductId(productId);
        
        // Delete physical files
        for (ProductImage image : images) {
            try {
                String imageUrl = image.getImageUrl();
                if (imageUrl != null && imageUrl.contains("/uploads/")) {
                    String filePath = imageUrl.substring(imageUrl.indexOf("/uploads/") + 8);
                    fileStorageService.deleteFile(filePath);
                    System.out.println("ProductImageService: Deleted physical file: " + filePath);
                }
            } catch (Exception e) {
                System.err.println("ProductImageService: Failed to delete physical file: " + e.getMessage());
                // Continue with next file
            }
        }
        
        // Delete database records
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
    
    /**
     * Create multiple product images for a product
     */
    public List<ProductImage> createProductImages(Long productId, List<String> imageUrls, boolean setFirstAsPrimary) {
        // Validate that the product exists
        Optional<Product> product = productRepository.findById(productId);
        if (product.isEmpty()) {
            throw new IllegalArgumentException("Product with ID " + productId + " not found");
        }
        
        if (imageUrls == null || imageUrls.isEmpty()) {
            throw new IllegalArgumentException("At least one image URL is required");
        }
        
        System.out.println("ProductImageService: Creating " + imageUrls.size() + " images for product " + productId);
        
        List<ProductImage> productImages = new ArrayList<>();
        Product productEntity = product.get();
        
        // Get the current maximum sort order for this product
        List<ProductImage> existingImages = productImageRepository.findByProductIdOrderBySortOrder(productId);
        int maxSortOrder = existingImages.isEmpty() ? 0 : 
            existingImages.stream()
                .mapToInt(img -> img.getSortOrder() != null ? img.getSortOrder() : 0)
                .max()
                .orElse(0);
        
        System.out.println("ProductImageService: Existing images count = " + existingImages.size() + ", maxSortOrder = " + maxSortOrder);
        
        boolean shouldSetPrimary = false;
        for (int i = 0; i < imageUrls.size(); i++) {
            ProductImage productImage = new ProductImage();
            productImage.setImageUrl(imageUrls.get(i));
            productImage.setProduct(productEntity);
            productImage.setSortOrder(maxSortOrder + i + 1);
            
            // Set first image as primary if requested and no primary exists
            if (i == 0 && setFirstAsPrimary) {
                Optional<ProductImage> existingPrimary = productImageRepository.findPrimaryImageByProductId(productId);
                if (existingPrimary.isEmpty()) {
                    productImage.setIsPrimary(true);
                    shouldSetPrimary = true;
                    System.out.println("ProductImageService: Setting first image as primary");
                } else {
                    productImage.setIsPrimary(false);
                    System.out.println("ProductImageService: Primary image already exists, not setting");
                }
            } else {
                productImage.setIsPrimary(false);
            }
            
            ProductImage saved = productImageRepository.save(productImage);
            System.out.println("ProductImageService: Saved image " + (i+1) + " with ID=" + saved.getId() + ", URL=" + saved.getImageUrl() + ", isPrimary=" + saved.getIsPrimary());
            productImages.add(saved);
        }
        
        // Update product's main image field if it's empty or if this is the primary image
        if (shouldSetPrimary || productEntity.getImage() == null || productEntity.getImage().isEmpty() || productEntity.getImage().contains("placeholder")) {
            productEntity.setImage(imageUrls.get(0));
            productRepository.save(productEntity);
            System.out.println("ProductImageService: Updated product's main image field to: " + imageUrls.get(0));
        }
        
        return productImages;
    }
    
    /**
     * Update the image file for an existing product image
     * This will delete the old file and upload the new one
     */
    public ProductImage updateImageFile(Long imageId, org.springframework.web.multipart.MultipartFile newFile) {
        // Check if product image exists
        Optional<ProductImage> imageOptional = productImageRepository.findById(imageId);
        if (imageOptional.isEmpty()) {
            throw new IllegalArgumentException("Product image with ID " + imageId + " not found");
        }
        
        ProductImage productImage = imageOptional.get();
        String oldImageUrl = productImage.getImageUrl();
        
        System.out.println("ProductImageService: Updating image file for ID=" + imageId);
        System.out.println("ProductImageService: Old URL=" + oldImageUrl);
        
        try {
            // Delete the old physical file if it exists
            if (oldImageUrl != null && oldImageUrl.contains("/uploads/")) {
                String oldFilePath = oldImageUrl.substring(oldImageUrl.indexOf("/uploads/") + 8);
                try {
                    fileStorageService.deleteFile(oldFilePath);
                    System.out.println("ProductImageService: Deleted old file: " + oldFilePath);
                } catch (Exception e) {
                    System.err.println("ProductImageService: Failed to delete old file (continuing anyway): " + e.getMessage());
                }
            }
            
            // Store the new file
            String newFilePath = fileStorageService.storeFile(newFile, "products");
            String newFileUrl = "http://localhost:" + serverPort + "/uploads" + newFilePath;
            
            System.out.println("ProductImageService: Stored new file: " + newFilePath);
            System.out.println("ProductImageService: New URL=" + newFileUrl);
            
            // Update the database record
            productImage.setImageUrl(newFileUrl);
            ProductImage savedImage = productImageRepository.save(productImage);
            
            // If this is the primary image, also update the product's main image field
            if (productImage.getIsPrimary() != null && productImage.getIsPrimary()) {
                Product product = productImage.getProduct();
                product.setImage(newFileUrl);
                productRepository.save(product);
                System.out.println("ProductImageService: Updated product's main image field (was primary)");
            }
            
            return savedImage;
            
        } catch (Exception e) {
            System.err.println("ProductImageService: Error updating image file: " + e.getMessage());
            throw new RuntimeException("Failed to update image file: " + e.getMessage(), e);
        }
    }
    
    /**
     * Replace the primary image of a product with a new file
     * If no primary image exists, creates a new one
     */
    public ProductImage replacePrimaryImage(Long productId, org.springframework.web.multipart.MultipartFile newFile) {
        // Check if product exists
        Optional<Product> productOptional = productRepository.findById(productId);
        if (productOptional.isEmpty()) {
            throw new IllegalArgumentException("Product with ID " + productId + " not found");
        }
        
        Product product = productOptional.get();
        
        System.out.println("ProductImageService: Replacing primary image for product ID=" + productId);
        
        // Check if a primary image exists
        Optional<ProductImage> existingPrimaryOptional = productImageRepository.findPrimaryImageByProductId(productId);
        
        if (existingPrimaryOptional.isPresent()) {
            // Update existing primary image
            ProductImage existingPrimary = existingPrimaryOptional.get();
            System.out.println("ProductImageService: Found existing primary image ID=" + existingPrimary.getId());
            return updateImageFile(existingPrimary.getId(), newFile);
        } else {
            // Create new primary image
            System.out.println("ProductImageService: No primary image exists, creating new one");
            
            try {
                // Store the new file
                String newFilePath = fileStorageService.storeFile(newFile, "products");
                String newFileUrl = "http://localhost:" + serverPort + "/uploads" + newFilePath;
                
                System.out.println("ProductImageService: Stored new file: " + newFilePath);
                System.out.println("ProductImageService: New URL=" + newFileUrl);
                
                // Create new product image
                ProductImage newPrimaryImage = new ProductImage();
                newPrimaryImage.setProduct(product);
                newPrimaryImage.setImageUrl(newFileUrl);
                newPrimaryImage.setIsPrimary(true);
                newPrimaryImage.setSortOrder(1);
                
                ProductImage savedImage = productImageRepository.save(newPrimaryImage);
                
                // Update product's main image field
                product.setImage(newFileUrl);
                productRepository.save(product);
                System.out.println("ProductImageService: Created new primary image and updated product's main image field");
                
                return savedImage;
                
            } catch (Exception e) {
                System.err.println("ProductImageService: Error creating primary image: " + e.getMessage());
                throw new RuntimeException("Failed to create primary image: " + e.getMessage(), e);
            }
        }
    }
}
