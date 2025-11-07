package com.amrane.site_backend.service;

import com.amrane.site_backend.entity.HeroImage;
import com.amrane.site_backend.repository.HeroImageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class HeroImageService {
    
    @Autowired
    private HeroImageRepository heroImageRepository;
    
    @Autowired
    private FileStorageService fileStorageService;
    
    @Value("${server.port:8089}")
    private String serverPort;
    
    /**
     * Get all hero images ordered by sort order
     */
    public List<HeroImage> getAllHeroImages() {
        return heroImageRepository.findAllOrdered();
    }
    
    /**
     * Get the primary hero image
     */
    public Optional<HeroImage> getPrimaryHeroImage() {
        return heroImageRepository.findPrimaryHeroImage();
    }
    
    /**
     * Get hero image by ID
     */
    public Optional<HeroImage> getHeroImageById(Long id) {
        return heroImageRepository.findById(id);
    }
    
    /**
     * Upload multiple hero images using FileStorageService
     */
    public List<HeroImage> uploadHeroImages(MultipartFile[] files, boolean setFirstAsPrimary) {
        System.out.println("HeroImageService: Starting multiple hero images upload");
        System.out.println("HeroImageService: Files count = " + (files != null ? files.length : 0));
        
        if (files == null || files.length == 0) {
            throw new IllegalArgumentException("At least one file is required");
        }
        
        List<HeroImage> heroImages = new ArrayList<>();
        
        // Get current max sort order
        List<HeroImage> existingImages = heroImageRepository.findAllByOrderBySortOrderAsc();
        int maxSortOrder = existingImages.isEmpty() ? 0 : 
            existingImages.stream()
                .mapToInt(img -> img.getSortOrder() != null ? img.getSortOrder() : 0)
                .max()
                .orElse(0);
        
        System.out.println("HeroImageService: Current max sort order = " + maxSortOrder);
        
        // Check if primary image exists
        Optional<HeroImage> existingPrimary = heroImageRepository.findPrimaryHeroImage();
        boolean hasPrimary = existingPrimary.isPresent();
        
        for (int i = 0; i < files.length; i++) {
            MultipartFile file = files[i];
            
            try {
                // Store file using FileStorageService
                System.out.println("HeroImageService: Storing file " + (i+1) + "/" + files.length);
                String filePath = fileStorageService.storeFile(file, "hero");
                String fileUrl = "http://localhost:" + serverPort + "/uploads" + filePath;
                
                System.out.println("HeroImageService: File stored: " + filePath);
                System.out.println("HeroImageService: File URL: " + fileUrl);
                
                // Create hero image record
                HeroImage heroImage = new HeroImage();
                heroImage.setImageUrl(fileUrl);
                heroImage.setSortOrder(maxSortOrder + i + 1);
                
                // Set first as primary if requested and no primary exists
                if (i == 0 && setFirstAsPrimary && !hasPrimary) {
                    heroImage.setIsPrimary(true);
                    System.out.println("HeroImageService: Setting first image as primary");
                } else {
                    heroImage.setIsPrimary(false);
                }
                
                HeroImage savedImage = heroImageRepository.save(heroImage);
                heroImages.add(savedImage);
                System.out.println("HeroImageService: Created hero image ID=" + savedImage.getId());
                
            } catch (Exception e) {
                System.err.println("HeroImageService: Error uploading file " + (i+1) + ": " + e.getMessage());
                throw new RuntimeException("Failed to upload hero image: " + e.getMessage(), e);
            }
        }
        
        System.out.println("HeroImageService: Successfully uploaded " + heroImages.size() + " hero images");
        return heroImages;
    }
    
    /**
     * Upload a single hero image using FileStorageService
     */
    public HeroImage uploadHeroImage(MultipartFile file, boolean isPrimary, Integer sortOrder) {
        System.out.println("HeroImageService: Starting single hero image upload");
        System.out.println("HeroImageService: File name = " + (file != null ? file.getOriginalFilename() : "null"));
        
        try {
            // Store file using FileStorageService
            String filePath = fileStorageService.storeFile(file, "hero");
            String fileUrl = "http://localhost:" + serverPort + "/uploads" + filePath;
            
            System.out.println("HeroImageService: File stored: " + filePath);
            System.out.println("HeroImageService: File URL: " + fileUrl);
            
            // Determine sort order
            int imageSortOrder = sortOrder != null ? sortOrder : getNextSortOrder();
            
            // Create hero image record
            HeroImage heroImage = new HeroImage();
            heroImage.setImageUrl(fileUrl);
            heroImage.setSortOrder(imageSortOrder);
            heroImage.setIsPrimary(isPrimary);
            
            // If setting as primary, unset other primary images
            if (isPrimary) {
                setAsPrimaryImage(heroImage);
            }
            
            HeroImage savedImage = heroImageRepository.save(heroImage);
            System.out.println("HeroImageService: Created hero image ID=" + savedImage.getId());
            
            return savedImage;
            
        } catch (Exception e) {
            System.err.println("HeroImageService: Error uploading hero image: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Failed to upload hero image: " + e.getMessage(), e);
        }
    }
    
    /**
     * Delete a hero image by ID using FileStorageService
     */
    public void deleteHeroImage(Long id) {
        System.out.println("HeroImageService: Deleting hero image ID=" + id);
        
        Optional<HeroImage> heroImageOptional = heroImageRepository.findById(id);
        if (heroImageOptional.isEmpty()) {
            throw new IllegalArgumentException("Hero image with ID " + id + " not found");
        }
        
        HeroImage heroImage = heroImageOptional.get();
        
        // Delete physical file using FileStorageService
        if (heroImage.getImageUrl() != null) {
            try {
                fileStorageService.deleteFile(heroImage.getImageUrl());
                System.out.println("HeroImageService: Deleted hero image file using FileStorageService");
            } catch (Exception e) {
                System.err.println("HeroImageService: Failed to delete file (continuing anyway): " + e.getMessage());
            }
        }
        
        // Delete database record
        heroImageRepository.delete(heroImage);
        System.out.println("HeroImageService: Deleted hero image record");
    }
    
    /**
     * Delete all hero images using FileStorageService
     */
    public void deleteAllHeroImages() {
        System.out.println("HeroImageService: Deleting all hero images");
        
        List<HeroImage> allImages = heroImageRepository.findAll();
        
        for (HeroImage image : allImages) {
            // Delete physical file using FileStorageService
            if (image.getImageUrl() != null) {
                try {
                    fileStorageService.deleteFile(image.getImageUrl());
                } catch (Exception e) {
                    System.err.println("HeroImageService: Failed to delete file (continuing anyway): " + e.getMessage());
                }
            }
        }
        
        // Delete all database records
        heroImageRepository.deleteAll();
        System.out.println("HeroImageService: Deleted all hero images");
    }
    
    /**
     * Set an image as primary (unset others)
     */
    public HeroImage setAsPrimaryImage(Long id) {
        Optional<HeroImage> imageOptional = heroImageRepository.findById(id);
        if (imageOptional.isEmpty()) {
            throw new IllegalArgumentException("Hero image with ID " + id + " not found");
        }
        
        HeroImage heroImage = imageOptional.get();
        return setAsPrimaryImage(heroImage);
    }
    
    /**
     * Set an image as primary (unset others)
     */
    private HeroImage setAsPrimaryImage(HeroImage heroImage) {
        // Unset all other primary images
        List<HeroImage> existingPrimaryImages = heroImageRepository.findByIsPrimaryTrue();
        for (HeroImage existing : existingPrimaryImages) {
            if (!existing.getId().equals(heroImage.getId())) {
                existing.setIsPrimary(false);
                heroImageRepository.save(existing);
            }
        }
        
        // Set this image as primary
        heroImage.setIsPrimary(true);
        return heroImageRepository.save(heroImage);
    }
    
    /**
     * Update hero image
     */
    public HeroImage updateHeroImage(Long id, HeroImage heroImageDetails) {
        Optional<HeroImage> existingOptional = heroImageRepository.findById(id);
        if (existingOptional.isEmpty()) {
            throw new IllegalArgumentException("Hero image with ID " + id + " not found");
        }
        
        HeroImage heroImage = existingOptional.get();
        
        if (heroImageDetails.getImageUrl() != null) {
            heroImage.setImageUrl(heroImageDetails.getImageUrl());
        }
        if (heroImageDetails.getSortOrder() != null) {
            heroImage.setSortOrder(heroImageDetails.getSortOrder());
        }
        if (heroImageDetails.getIsPrimary() != null) {
            heroImage.setIsPrimary(heroImageDetails.getIsPrimary());
            if (heroImageDetails.getIsPrimary()) {
                setAsPrimaryImage(heroImage);
            }
        }
        
        return heroImageRepository.save(heroImage);
    }
    
    /**
     * Get next sort order
     */
    private int getNextSortOrder() {
        List<HeroImage> existingImages = heroImageRepository.findAllByOrderBySortOrderAsc();
        if (existingImages.isEmpty()) {
            return 1;
        }
        return existingImages.stream()
            .mapToInt(img -> img.getSortOrder() != null ? img.getSortOrder() : 0)
            .max()
            .orElse(0) + 1;
    }
}
