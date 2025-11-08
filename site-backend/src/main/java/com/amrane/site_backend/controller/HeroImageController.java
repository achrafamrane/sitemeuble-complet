package com.amrane.site_backend.controller;

import com.amrane.site_backend.entity.HeroImage;
import com.amrane.site_backend.service.HeroImageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/hero-image")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001"})
@Tag(name = "Hero Image Management", description = "Operations pertaining to hero images on the home page")
public class HeroImageController {
    
    @Autowired
    private HeroImageService heroImageService;
    
    private static final List<String> ALLOWED_IMAGE_TYPES = Arrays.asList(
            "image/jpeg",
            "image/png",
            "image/gif",
            "image/webp",
            "image/svg+xml"
    );
    
    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
    
    @Operation(summary = "Get all hero images", description = "Retrieves all hero images ordered by sort order")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved hero images",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = HeroImage.class))),
    })
    @GetMapping
    public ResponseEntity<List<HeroImage>> getAllHeroImages() {
        try {
            List<HeroImage> images = heroImageService.getAllHeroImages();
            return ResponseEntity.ok(images);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get primary hero image", description = "Retrieves the primary hero image")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved primary hero image",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = HeroImage.class))),
        @ApiResponse(responseCode = "404", description = "No primary hero image found")
    })
    @GetMapping("/primary")
    public ResponseEntity<?> getPrimaryHeroImage() {
        try {
            return heroImageService.getPrimaryHeroImage()
                    .map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to retrieve primary hero image: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
    
    @Operation(summary = "Get hero image by ID", description = "Retrieves a specific hero image by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved the hero image",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = HeroImage.class))),
        @ApiResponse(responseCode = "404", description = "Hero image not found")
    })
    @GetMapping("/{id}")
    public ResponseEntity<?> getHeroImageById(
            @Parameter(description = "ID of the hero image to retrieve") @PathVariable Long id) {
        try {
            return heroImageService.getHeroImageById(id)
                    .map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to retrieve hero image: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
    
    @Operation(summary = "Upload multiple hero images", 
               description = "Upload multiple hero images using FileStorageService")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Hero images successfully uploaded",
                    content = @Content(mediaType = "application/json")),
        @ApiResponse(responseCode = "400", description = "Invalid files"),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @PostMapping("/upload-multiple")
    public ResponseEntity<?> uploadHeroImages(
            @Parameter(description = "Array of image files to upload", required = true) 
            @RequestParam("files") MultipartFile[] files,
            @Parameter(description = "Set first image as primary if no primary exists") 
            @RequestParam(defaultValue = "true") boolean setFirstAsPrimary) {
        
        System.out.println("HeroImageController: UPLOAD MULTIPLE REQUEST");
        System.out.println("Files count: " + (files != null ? files.length : 0));
        
        try {
            // Validate files
            if (files == null || files.length == 0) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Please select at least one file to upload");
                return ResponseEntity.badRequest().body(error);
            }

            // Validate all files
            for (MultipartFile file : files) {
                if (file.isEmpty()) {
                    Map<String, String> error = new HashMap<>();
                    error.put("error", "One or more files are empty");
                    return ResponseEntity.badRequest().body(error);
                }

                String contentType = file.getContentType();
                if (contentType == null || !ALLOWED_IMAGE_TYPES.contains(contentType)) {
                    Map<String, String> error = new HashMap<>();
                    error.put("error", "All files must be images (JPG, PNG, GIF, WebP, SVG)");
                    return ResponseEntity.badRequest().body(error);
                }

                if (file.getSize() > MAX_FILE_SIZE) {
                    Map<String, String> error = new HashMap<>();
                    error.put("error", "All files must not exceed 5MB");
                    return ResponseEntity.badRequest().body(error);
                }
            }

            // Upload images using FileStorageService
            List<HeroImage> heroImages = heroImageService.uploadHeroImages(files, setFirstAsPrimary);
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Successfully uploaded " + heroImages.size() + " hero images");
            response.put("imageCount", heroImages.size());
            response.put("images", heroImages);

            return ResponseEntity.status(HttpStatus.CREATED).body(response);

        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        } catch (Exception e) {
            System.err.println("ERROR: " + e.getMessage());
            e.printStackTrace();
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to upload hero images: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
    
    @Operation(summary = "Upload a single hero image", 
               description = "Upload a single hero image using FileStorageService")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Hero image successfully uploaded",
                    content = @Content(mediaType = "application/json")),
        @ApiResponse(responseCode = "400", description = "Invalid file"),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @PostMapping("/upload")
    public ResponseEntity<?> uploadHeroImage(
            @Parameter(description = "Image file to upload", required = true) 
            @RequestParam("file") MultipartFile file,
            @Parameter(description = "Set as primary image") 
            @RequestParam(defaultValue = "false") boolean isPrimary,
            @Parameter(description = "Sort order for the image") 
            @RequestParam(required = false) Integer sortOrder) {
        
        System.out.println("HeroImageController: UPLOAD SINGLE REQUEST");
        System.out.println("File: " + (file != null ? file.getOriginalFilename() : "null"));
        
        try {
            // Validate file
            if (file == null || file.isEmpty()) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Please select a file to upload");
                return ResponseEntity.badRequest().body(error);
            }

            String contentType = file.getContentType();
            if (contentType == null || !ALLOWED_IMAGE_TYPES.contains(contentType)) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "File must be an image (JPG, PNG, GIF, WebP, SVG)");
                return ResponseEntity.badRequest().body(error);
            }

            if (file.getSize() > MAX_FILE_SIZE) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "File size must not exceed 5MB");
                return ResponseEntity.badRequest().body(error);
            }

            // Upload image using FileStorageService
            HeroImage heroImage = heroImageService.uploadHeroImage(file, isPrimary, sortOrder);
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Hero image successfully uploaded");
            response.put("heroImage", heroImage);

            return ResponseEntity.status(HttpStatus.CREATED).body(response);

        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        } catch (Exception e) {
            System.err.println("ERROR: " + e.getMessage());
            e.printStackTrace();
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to upload hero image: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
    
    @Operation(summary = "Set image as primary", description = "Sets a specific hero image as primary")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Image successfully set as primary",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = HeroImage.class))),
        @ApiResponse(responseCode = "404", description = "Hero image not found")
    })
    @PutMapping("/{id}/set-primary")
    public ResponseEntity<?> setAsPrimaryImage(
            @Parameter(description = "ID of the hero image to set as primary") @PathVariable Long id) {
        try {
            HeroImage updatedImage = heroImageService.setAsPrimaryImage(id);
            return ResponseEntity.ok(updatedImage);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to set primary image: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
    
    @Operation(summary = "Update hero image", description = "Updates an existing hero image")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Hero image successfully updated",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = HeroImage.class))),
        @ApiResponse(responseCode = "404", description = "Hero image not found")
    })
    @PutMapping("/{id}")
    public ResponseEntity<?> updateHeroImage(
            @Parameter(description = "ID of the hero image to update") @PathVariable Long id,
            @Parameter(description = "Updated hero image data", required = true) 
            @RequestBody HeroImage heroImageDetails) {
        try {
            HeroImage updatedImage = heroImageService.updateHeroImage(id, heroImageDetails);
            return ResponseEntity.ok(updatedImage);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to update hero image: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
    
    @Operation(summary = "Delete a hero image", description = "Deletes a specific hero image by ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Hero image successfully deleted"),
        @ApiResponse(responseCode = "404", description = "Hero image not found")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteHeroImage(
            @Parameter(description = "ID of the hero image to delete") @PathVariable Long id) {
        try {
            heroImageService.deleteHeroImage(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to delete hero image: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
    
    @Operation(summary = "Delete all hero images", description = "Deletes all hero images")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "All hero images successfully deleted")
    })
    @DeleteMapping
    public ResponseEntity<?> deleteAllHeroImages() {
        try {
            heroImageService.deleteAllHeroImages();
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to delete all hero images: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
}
