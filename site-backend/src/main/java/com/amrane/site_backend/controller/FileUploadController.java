package com.amrane.site_backend.controller;

import com.amrane.site_backend.service.FileStorageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/upload")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001"})
@Tag(name = "File Upload", description = "File upload operations")
public class FileUploadController {

    @Autowired
    private FileStorageService fileStorageService;

    @Value("${server.servlet.context-path:}")
    private String contextPath;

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

    @Operation(summary = "Upload logo image", description = "Upload a logo image file")
    @PostMapping("/logo")
    public ResponseEntity<?> uploadLogo(
            @Parameter(description = "Image file to upload") @RequestParam("file") MultipartFile file) {
        
        try {
            // Validate file is not empty
            if (file.isEmpty()) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Please select a file to upload");
                return ResponseEntity.badRequest().body(error);
            }

            // Validate file type
            String contentType = file.getContentType();
            if (contentType == null || !ALLOWED_IMAGE_TYPES.contains(contentType)) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Only image files are allowed (JPG, PNG, GIF, WebP, SVG)");
                return ResponseEntity.badRequest().body(error);
            }

            // Validate file size
            if (file.getSize() > MAX_FILE_SIZE) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "File size must not exceed 5MB");
                return ResponseEntity.badRequest().body(error);
            }

            // Store the file
            String filePath = fileStorageService.storeFile(file, "logos");

            // Generate full URL
            String fileUrl = "http://localhost:" + serverPort + "/uploads" + filePath;

            // Return response
            Map<String, Object> response = new HashMap<>();
            response.put("url", fileUrl);
            response.put("path", filePath);
            response.put("filename", file.getOriginalFilename());
            response.put("size", file.getSize());
            response.put("contentType", file.getContentType());

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to upload file: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    @Operation(summary = "Upload category image", description = "Upload a category image file")
    @PostMapping("/category")
    public ResponseEntity<?> uploadCategoryImage(
            @Parameter(description = "Image file to upload") @RequestParam("file") MultipartFile file) {
        
        try {
            if (file.isEmpty()) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Please select a file to upload");
                return ResponseEntity.badRequest().body(error);
            }

            String contentType = file.getContentType();
            if (contentType == null || !ALLOWED_IMAGE_TYPES.contains(contentType)) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Only image files are allowed");
                return ResponseEntity.badRequest().body(error);
            }

            if (file.getSize() > MAX_FILE_SIZE) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "File size must not exceed 5MB");
                return ResponseEntity.badRequest().body(error);
            }

            String filePath = fileStorageService.storeFile(file, "categories");
            String fileUrl = "http://localhost:" + serverPort + "/uploads" + filePath;

            Map<String, Object> response = new HashMap<>();
            response.put("url", fileUrl);
            response.put("path", filePath);
            response.put("filename", file.getOriginalFilename());
            response.put("size", file.getSize());
            response.put("contentType", file.getContentType());

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to upload file: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    @Operation(summary = "Upload category icon", description = "Upload a category icon file")
    @PostMapping("/category/icon")
    public ResponseEntity<?> uploadCategoryIcon(
            @Parameter(description = "Icon file to upload") @RequestParam("file") MultipartFile file) {
        
        try {
            if (file.isEmpty()) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Please select a file to upload");
                return ResponseEntity.badRequest().body(error);
            }

            String contentType = file.getContentType();
            if (contentType == null || !ALLOWED_IMAGE_TYPES.contains(contentType)) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Only image files are allowed");
                return ResponseEntity.badRequest().body(error);
            }

            if (file.getSize() > MAX_FILE_SIZE) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "File size must not exceed 5MB");
                return ResponseEntity.badRequest().body(error);
            }

            String filePath = fileStorageService.storeFile(file, "categories/icons");
            String fileUrl = "http://localhost:" + serverPort + "/uploads" + filePath;

            Map<String, Object> response = new HashMap<>();
            response.put("url", fileUrl);
            response.put("path", filePath);
            response.put("filename", file.getOriginalFilename());
            response.put("size", file.getSize());
            response.put("contentType", file.getContentType());

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to upload file: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    @Operation(summary = "Upload pack image", description = "Upload a pack image file")
    @PostMapping("/pack")
    public ResponseEntity<?> uploadPackImage(
            @Parameter(description = "Image file to upload") @RequestParam("file") MultipartFile file) {
        
        try {
            if (file.isEmpty()) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Please select a file to upload");
                return ResponseEntity.badRequest().body(error);
            }

            String contentType = file.getContentType();
            if (contentType == null || !ALLOWED_IMAGE_TYPES.contains(contentType)) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Only image files are allowed");
                return ResponseEntity.badRequest().body(error);
            }

            if (file.getSize() > MAX_FILE_SIZE) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "File size must not exceed 5MB");
                return ResponseEntity.badRequest().body(error);
            }

            String filePath = fileStorageService.storeFile(file, "packs");
            String fileUrl = "http://localhost:" + serverPort + "/uploads" + filePath;

            Map<String, Object> response = new HashMap<>();
            response.put("url", fileUrl);
            response.put("path", filePath);
            response.put("filename", file.getOriginalFilename());
            response.put("size", file.getSize());
            response.put("contentType", file.getContentType());

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to upload file: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    @Operation(summary = "Upload product image", description = "Upload a product image file")
    @PostMapping("/product")
    public ResponseEntity<?> uploadProductImage(
            @Parameter(description = "Image file to upload") @RequestParam("file") MultipartFile file) {
        
        try {
            if (file.isEmpty()) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Please select a file to upload");
                return ResponseEntity.badRequest().body(error);
            }

            String contentType = file.getContentType();
            if (contentType == null || !ALLOWED_IMAGE_TYPES.contains(contentType)) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Only image files are allowed");
                return ResponseEntity.badRequest().body(error);
            }

            if (file.getSize() > MAX_FILE_SIZE) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "File size must not exceed 5MB");
                return ResponseEntity.badRequest().body(error);
            }

            String filePath = fileStorageService.storeFile(file, "products");
            String fileUrl = "http://localhost:" + serverPort + "/uploads" + filePath;

            Map<String, Object> response = new HashMap<>();
            response.put("url", fileUrl);
            response.put("path", filePath);
            response.put("filename", file.getOriginalFilename());
            response.put("size", file.getSize());
            response.put("contentType", file.getContentType());

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to upload file: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    @Operation(summary = "Upload multiple product images", description = "Upload multiple product image files at once")
    @PostMapping("/products")
    public ResponseEntity<?> uploadProductImages(
            @Parameter(description = "Array of image files to upload") @RequestParam("files") MultipartFile[] files) {
        
        try {
            if (files == null || files.length == 0) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Please select at least one file to upload");
                return ResponseEntity.badRequest().body(error);
            }

            // Validate all files before uploading
            for (MultipartFile file : files) {
                if (file.isEmpty()) {
                    Map<String, String> error = new HashMap<>();
                    error.put("error", "One or more files are empty");
                    return ResponseEntity.badRequest().body(error);
                }

                String contentType = file.getContentType();
                if (contentType == null || !ALLOWED_IMAGE_TYPES.contains(contentType)) {
                    Map<String, String> error = new HashMap<>();
                    error.put("error", "All files must be images (JPG, PNG, GIF, WebP, SVG). Invalid file: " + file.getOriginalFilename());
                    return ResponseEntity.badRequest().body(error);
                }

                if (file.getSize() > MAX_FILE_SIZE) {
                    Map<String, String> error = new HashMap<>();
                    error.put("error", "All files must not exceed 5MB. File too large: " + file.getOriginalFilename());
                    return ResponseEntity.badRequest().body(error);
                }
            }

            // Store all files
            List<String> filePaths = fileStorageService.storeFiles(files, "products");
            
            // Build response for each uploaded file
            List<Map<String, Object>> uploadedFiles = new java.util.ArrayList<>();
            for (int i = 0; i < filePaths.size(); i++) {
                String filePath = filePaths.get(i);
                MultipartFile file = files[i];
                
                String fileUrl = "http://localhost:" + serverPort + "/uploads" + filePath;
                
                Map<String, Object> fileInfo = new HashMap<>();
                fileInfo.put("url", fileUrl);
                fileInfo.put("path", filePath);
                fileInfo.put("filename", file.getOriginalFilename());
                fileInfo.put("size", file.getSize());
                fileInfo.put("contentType", file.getContentType());
                fileInfo.put("sortOrder", i);
                
                uploadedFiles.add(fileInfo);
            }

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Successfully uploaded " + uploadedFiles.size() + " files");
            response.put("count", uploadedFiles.size());
            response.put("files", uploadedFiles);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to upload files: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    @Operation(summary = "Delete uploaded file", description = "Delete an uploaded file")
    @DeleteMapping
    public ResponseEntity<?> deleteFile(
            @Parameter(description = "File path to delete") @RequestParam("path") String filePath) {
        
        try {
            fileStorageService.deleteFile(filePath);
            
            Map<String, String> response = new HashMap<>();
            response.put("message", "File deleted successfully");
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to delete file: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
}

