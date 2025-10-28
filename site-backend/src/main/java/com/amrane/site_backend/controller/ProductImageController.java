package com.amrane.site_backend.controller;

import com.amrane.site_backend.entity.ProductImage;
import com.amrane.site_backend.service.ProductImageService;
import com.amrane.site_backend.service.FileStorageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import jakarta.validation.Valid;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/product-images")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001"})
@Tag(name = "Product Image Management", description = "Operations pertaining to product images in the furniture store")
public class ProductImageController {
    
    @Autowired
    private ProductImageService productImageService;
    
    @Autowired
    private FileStorageService fileStorageService;
    
    @Value("${server.port:8089}")
    private String serverPort;
    
    private static final List<String> ALLOWED_IMAGE_TYPES = Arrays.asList(
            "image/jpeg",
            "image/png",
            "image/gif",
            "image/webp",
            "image/svg+xml"
    );
    
    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
    
    @Operation(summary = "Get all product images", description = "Retrieves all product images")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved product images",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = ProductImage.class))),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping
    public ResponseEntity<List<ProductImage>> getAllProductImages() {
        try {
            List<ProductImage> images = productImageService.getAllProductImages();
            return ResponseEntity.ok(images);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get product image by ID", description = "Retrieves a specific product image by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved the product image",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = ProductImage.class))),
        @ApiResponse(responseCode = "404", description = "Product image not found")
    })
    @GetMapping("/{id}")
    public ResponseEntity<ProductImage> getProductImageById(
            @Parameter(description = "ID of the product image to retrieve") @PathVariable Long id) {
        Optional<ProductImage> image = productImageService.getProductImageById(id);
        return image.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @Operation(summary = "Get images by product ID", description = "Retrieves all images for a specific product")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved product images",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = ProductImage.class))),
        @ApiResponse(responseCode = "404", description = "Product not found")
    })
    @GetMapping("/product/{productId}")
    public ResponseEntity<List<ProductImage>> getImagesByProductId(
            @Parameter(description = "ID of the product") @PathVariable Long productId) {
        try {
            List<ProductImage> images = productImageService.getImagesByProductId(productId);
            return ResponseEntity.ok(images);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get images by product ID ordered", description = "Retrieves all images for a specific product ordered by sort order")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved product images",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = ProductImage.class))),
        @ApiResponse(responseCode = "404", description = "Product not found")
    })
    @GetMapping("/product/{productId}/ordered")
    public ResponseEntity<List<ProductImage>> getImagesByProductIdOrdered(
            @Parameter(description = "ID of the product") @PathVariable Long productId) {
        try {
            List<ProductImage> images = productImageService.getImagesByProductIdOrdered(productId);
            return ResponseEntity.ok(images);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get primary image by product ID", description = "Retrieves the primary image for a specific product")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved the primary image",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = ProductImage.class))),
        @ApiResponse(responseCode = "404", description = "Product or primary image not found")
    })
    @GetMapping("/product/{productId}/primary")
    public ResponseEntity<ProductImage> getPrimaryImageByProductId(
            @Parameter(description = "ID of the product") @PathVariable Long productId) {
        Optional<ProductImage> image = productImageService.getPrimaryImageByProductId(productId);
        return image.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @Operation(summary = "Get all primary images", description = "Retrieves all primary images across all products")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved primary images",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = ProductImage.class)))
    })
    @GetMapping("/primary")
    public ResponseEntity<List<ProductImage>> getAllPrimaryImages() {
        try {
            List<ProductImage> images = productImageService.getAllPrimaryImages();
            return ResponseEntity.ok(images);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Create a new product image", description = "Creates a new product image in the system")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Product image successfully created",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = ProductImage.class))),
        @ApiResponse(responseCode = "400", description = "Invalid input data")
    })
    @PostMapping
    public ResponseEntity<?> createProductImage(
            @Parameter(description = "Product image data to create", required = true) 
            @Valid @RequestBody ProductImage productImage) {
        try {
            ProductImage createdImage = productImageService.createProductImage(productImage);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdImage);
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Update an existing product image", description = "Updates an existing product image by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Product image successfully updated",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = ProductImage.class))),
        @ApiResponse(responseCode = "404", description = "Product image not found"),
        @ApiResponse(responseCode = "400", description = "Invalid input data")
    })
    @PutMapping("/{id}")
    public ResponseEntity<?> updateProductImage(
            @Parameter(description = "ID of the product image to update") @PathVariable Long id,
            @Parameter(description = "Updated product image data", required = true) 
            @Valid @RequestBody ProductImage productImageDetails) {
        try {
            ProductImage updatedImage = productImageService.updateProductImage(id, productImageDetails);
            return ResponseEntity.ok(updatedImage);
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Set image as primary", description = "Sets a specific image as the primary image for its product")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Image successfully set as primary",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = ProductImage.class))),
        @ApiResponse(responseCode = "404", description = "Product image not found")
    })
    @PutMapping("/{id}/set-primary")
    public ResponseEntity<?> setAsPrimaryImage(
            @Parameter(description = "ID of the product image to set as primary") @PathVariable Long id) {
        try {
            ProductImage updatedImage = productImageService.setAsPrimaryImage(id);
            return ResponseEntity.ok(updatedImage);
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Delete a product image", description = "Deletes an existing product image by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Product image successfully deleted"),
        @ApiResponse(responseCode = "404", description = "Product image not found")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteProductImage(
            @Parameter(description = "ID of the product image to delete") @PathVariable Long id) {
        try {
            productImageService.deleteProductImage(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Delete all images for a product", description = "Deletes all images associated with a specific product")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Product images successfully deleted"),
        @ApiResponse(responseCode = "404", description = "Product not found")
    })
    @DeleteMapping("/product/{productId}")
    public ResponseEntity<?> deleteImagesByProductId(
            @Parameter(description = "ID of the product") @PathVariable Long productId) {
        try {
            productImageService.deleteImagesByProductId(productId);
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Get image count for a product", description = "Gets the number of images available for a specific product")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved image count")
    })
    @GetMapping("/product/{productId}/count")
    public ResponseEntity<Map<String, Object>> getImageCountByProductId(
            @Parameter(description = "ID of the product") @PathVariable Long productId) {
        try {
            long count = productImageService.getImageCountByProductId(productId);
            Map<String, Object> response = new HashMap<>();
            response.put("productId", productId);
            response.put("imageCount", count);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Upload and associate multiple images to a product", 
               description = "Upload multiple image files and automatically associate them with a product in one request")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Images successfully uploaded and associated"),
        @ApiResponse(responseCode = "400", description = "Invalid input data"),
        @ApiResponse(responseCode = "404", description = "Product not found")
    })
    @PostMapping("/product/{productId}/upload")
    public ResponseEntity<?> uploadAndAssociateImages(
            @Parameter(description = "ID of the product") @PathVariable Long productId,
            @Parameter(description = "Array of image files to upload") @RequestParam("files") MultipartFile[] files,
            @Parameter(description = "Set first image as primary if no primary exists") @RequestParam(defaultValue = "true") boolean setFirstAsPrimary) {
        
        System.out.println("=====================================================");
        System.out.println("ProductImageController: UPLOAD REQUEST RECEIVED");
        System.out.println("Product ID: " + productId);
        System.out.println("Files count: " + (files != null ? files.length : 0));
        System.out.println("setFirstAsPrimary: " + setFirstAsPrimary);
        System.out.println("=====================================================");
        
        try {
            // Validate files
            if (files == null || files.length == 0) {
                System.err.println("ERROR: No files provided");
                Map<String, String> error = new HashMap<>();
                error.put("error", "Please select at least one file to upload");
                return ResponseEntity.badRequest().body(error);
            }

            // Validate all files before uploading
            for (int i = 0; i < files.length; i++) {
                MultipartFile file = files[i];
                System.out.println("Validating file " + (i+1) + ": " + file.getOriginalFilename() + 
                                 " (" + file.getSize() + " bytes, " + file.getContentType() + ")");
                
                if (file.isEmpty()) {
                    System.err.println("ERROR: File is empty");
                    Map<String, String> error = new HashMap<>();
                    error.put("error", "One or more files are empty");
                    return ResponseEntity.badRequest().body(error);
                }

                String contentType = file.getContentType();
                if (contentType == null || !ALLOWED_IMAGE_TYPES.contains(contentType)) {
                    System.err.println("ERROR: Invalid content type: " + contentType);
                    Map<String, String> error = new HashMap<>();
                    error.put("error", "All files must be images (JPG, PNG, GIF, WebP, SVG). Invalid file: " + file.getOriginalFilename());
                    return ResponseEntity.badRequest().body(error);
                }

                if (file.getSize() > MAX_FILE_SIZE) {
                    System.err.println("ERROR: File too large: " + file.getSize());
                    Map<String, String> error = new HashMap<>();
                    error.put("error", "All files must not exceed 5MB. File too large: " + file.getOriginalFilename());
                    return ResponseEntity.badRequest().body(error);
                }
            }

            System.out.println("All files validated successfully!");
            
            // Store all files
            System.out.println("ProductImageController: Storing " + files.length + " files for product " + productId);
            List<String> filePaths = fileStorageService.storeFiles(files, "products");
            System.out.println("ProductImageController: Files stored SUCCESSFULLY, paths = " + filePaths);
            
            // Convert file paths to full URLs
            List<String> imageUrls = new ArrayList<>();
            for (String filePath : filePaths) {
                String fileUrl = "http://localhost:" + serverPort + "/uploads" + filePath;
                System.out.println("ProductImageController: Generated URL = " + fileUrl);
                imageUrls.add(fileUrl);
            }

            // Create product images in database
            System.out.println("ProductImageController: Creating product images in database");
            List<ProductImage> productImages = productImageService.createProductImages(productId, imageUrls, setFirstAsPrimary);
            System.out.println("ProductImageController: Created " + productImages.size() + " product images");

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Successfully uploaded and associated " + productImages.size() + " images");
            response.put("productId", productId);
            response.put("imageCount", productImages.size());
            response.put("images", productImages);

            return ResponseEntity.status(HttpStatus.CREATED).body(response);

        } catch (IllegalArgumentException e) {
            System.err.println("=====================================================");
            System.err.println("ERROR: IllegalArgumentException during upload");
            System.err.println("Message: " + e.getMessage());
            e.printStackTrace();
            System.err.println("=====================================================");
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        } catch (Exception e) {
            System.err.println("=====================================================");
            System.err.println("ERROR: Exception during upload");
            System.err.println("Message: " + e.getMessage());
            System.err.println("Type: " + e.getClass().getName());
            e.printStackTrace();
            System.err.println("=====================================================");
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to upload and associate images: " + e.getMessage());
            error.put("type", e.getClass().getSimpleName());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
    
    @Operation(summary = "Upload and associate a single image to a product", 
               description = "Upload a single image file and automatically associate it with a product")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Image successfully uploaded and associated"),
        @ApiResponse(responseCode = "400", description = "Invalid input data"),
        @ApiResponse(responseCode = "404", description = "Product not found")
    })
    @PostMapping("/product/{productId}/upload-single")
    public ResponseEntity<?> uploadAndAssociateSingleImage(
            @Parameter(description = "ID of the product") @PathVariable Long productId,
            @Parameter(description = "Image file to upload") @RequestParam("file") MultipartFile file,
            @Parameter(description = "Set as primary image") @RequestParam(defaultValue = "false") boolean isPrimary,
            @Parameter(description = "Sort order for the image") @RequestParam(required = false) Integer sortOrder) {
        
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

            // Store file
            String filePath = fileStorageService.storeFile(file, "products");
            String fileUrl = "http://localhost:" + serverPort + "/uploads" + filePath;

            // Create product image
            List<String> imageUrls = Arrays.asList(fileUrl);
            List<ProductImage> productImages = productImageService.createProductImages(productId, imageUrls, isPrimary);
            
            ProductImage productImage = productImages.get(0);
            
            // Update sort order if provided
            if (sortOrder != null) {
                productImage.setSortOrder(sortOrder);
                productImage = productImageService.updateProductImage(productImage.getId(), productImage);
            }

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Successfully uploaded and associated image");
            response.put("productId", productId);
            response.put("image", productImage);

            return ResponseEntity.status(HttpStatus.CREATED).body(response);

        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to upload and associate image: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
    
    @Operation(summary = "Update/Replace image file for a product image", 
               description = "Replace the existing image file with a new one. This will delete the old file and upload the new one.")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Image file successfully updated",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = ProductImage.class))),
        @ApiResponse(responseCode = "404", description = "Product image not found"),
        @ApiResponse(responseCode = "400", description = "Invalid file")
    })
    @PutMapping("/{id}/update-file")
    public ResponseEntity<?> updateImageFile(
            @Parameter(description = "ID of the product image to update") @PathVariable Long id,
            @Parameter(description = "New image file to upload") @RequestParam("file") MultipartFile file) {
        
        System.out.println("=====================================================");
        System.out.println("ProductImageController: UPDATE IMAGE FILE REQUEST");
        System.out.println("Image ID: " + id);
        System.out.println("File: " + (file != null ? file.getOriginalFilename() : "null"));
        System.out.println("=====================================================");
        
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

            // Update the image file
            ProductImage updatedImage = productImageService.updateImageFile(id, file);
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Successfully updated image file");
            response.put("image", updatedImage);

            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {
            System.err.println("ERROR: " + e.getMessage());
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        } catch (Exception e) {
            System.err.println("ERROR: " + e.getMessage());
            e.printStackTrace();
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to update image file: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
    
    @Operation(summary = "Replace primary image of a product", 
               description = "Replace the primary image of a product with a new file. If no primary exists, creates a new one.")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Primary image successfully replaced"),
        @ApiResponse(responseCode = "201", description = "Primary image created (none existed)"),
        @ApiResponse(responseCode = "400", description = "Invalid file"),
        @ApiResponse(responseCode = "404", description = "Product not found")
    })
    @PutMapping("/product/{productId}/replace-primary")
    public ResponseEntity<?> replacePrimaryImage(
            @Parameter(description = "ID of the product") @PathVariable Long productId,
            @Parameter(description = "New image file to upload") @RequestParam("file") MultipartFile file) {
        
        System.out.println("=====================================================");
        System.out.println("ProductImageController: REPLACE PRIMARY IMAGE REQUEST");
        System.out.println("Product ID: " + productId);
        System.out.println("File: " + (file != null ? file.getOriginalFilename() : "null"));
        System.out.println("=====================================================");
        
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

            // Replace or create primary image
            ProductImage primaryImage = productImageService.replacePrimaryImage(productId, file);
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Successfully replaced/created primary image");
            response.put("productId", productId);
            response.put("image", primaryImage);

            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {
            System.err.println("ERROR: " + e.getMessage());
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        } catch (Exception e) {
            System.err.println("ERROR: " + e.getMessage());
            e.printStackTrace();
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to replace primary image: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
}
