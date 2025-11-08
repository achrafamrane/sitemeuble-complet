package com.amrane.site_backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class FileStorageService {

    @Value("${file.upload-dir}")
    private String uploadDir;

    public String storeFile(MultipartFile file, String folder) {
        try {
            // Validate file
            if (file.isEmpty()) {
                throw new RuntimeException("Failed to store empty file");
            }

            // Get original filename and extension
            String originalFilename = StringUtils.cleanPath(file.getOriginalFilename());
            String fileExtension = "";
            
            if (originalFilename.contains(".")) {
                fileExtension = originalFilename.substring(originalFilename.lastIndexOf("."));
            }

            // Generate unique filename
            String filename = UUID.randomUUID().toString() + fileExtension;

            // Get absolute path for upload directory
            Path uploadPath = Paths.get(uploadDir).toAbsolutePath().normalize().resolve(folder);
            System.out.println("FileStorageService: Upload path = " + uploadPath);
            
            if (!Files.exists(uploadPath)) {
                System.out.println("FileStorageService: Creating directory = " + uploadPath);
                Files.createDirectories(uploadPath);
            }

            // Copy file to the target location
            Path targetLocation = uploadPath.resolve(filename);
            System.out.println("FileStorageService: Saving file to = " + targetLocation);
            Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);

            // Return the relative path (for URL construction)
            String relativePath = "/" + folder + "/" + filename;
            System.out.println("FileStorageService: Returning relative path = " + relativePath);
            return relativePath;

        } catch (IOException ex) {
            System.err.println("FileStorageService: Error storing file - " + ex.getMessage());
            ex.printStackTrace();
            throw new RuntimeException("Failed to store file: " + ex.getMessage(), ex);
        }
    }

    /**
     * Store multiple files in a specified folder
     * @param files Array of files to store
     * @param folder Folder name where files will be stored
     * @return List of relative file paths
     */
    public List<String> storeFiles(MultipartFile[] files, String folder) {
        List<String> filePaths = new ArrayList<>();
        
        if (files == null || files.length == 0) {
            return filePaths;
        }
        
        for (MultipartFile file : files) {
            if (!file.isEmpty()) {
                String filePath = storeFile(file, folder);
                filePaths.add(filePath);
            }
        }
        
        return filePaths;
    }

    public void deleteFile(String filePath) {
        try {
            if (filePath != null && !filePath.isEmpty()) {
                // Get absolute path and resolve the file path
                Path basePath = Paths.get(uploadDir).toAbsolutePath().normalize();
                
                // Extract path from URL if it's a full URL
                String cleanPath = filePath;
                if (filePath.startsWith("http://") || filePath.startsWith("https://")) {
                    // Extract path after /uploads
                    int uploadsIndex = filePath.indexOf("/uploads");
                    if (uploadsIndex != -1) {
                        cleanPath = filePath.substring(uploadsIndex + "/uploads".length());
                    } else {
                        // External URL, not our uploaded file - skip deletion
                        System.out.println("FileStorageService: Skipping deletion of external URL: " + filePath);
                        return;
                    }
                }
                
                // Skip placeholder images
                if (cleanPath.contains("placeholder")) {
                    System.out.println("FileStorageService: Skipping deletion of placeholder: " + filePath);
                    return;
                }
                
                // Remove leading slash if present
                cleanPath = cleanPath.startsWith("/") ? cleanPath.substring(1) : cleanPath;
                
                Path fullPath = basePath.resolve(cleanPath);
                System.out.println("FileStorageService: Attempting to delete file: " + fullPath);
                
                boolean deleted = Files.deleteIfExists(fullPath);
                if (deleted) {
                    System.out.println("FileStorageService: Successfully deleted file: " + fullPath);
                } else {
                    System.out.println("FileStorageService: File not found: " + fullPath);
                }
            }
        } catch (IOException ex) {
            System.err.println("FileStorageService: Failed to delete file: " + ex.getMessage());
            throw new RuntimeException("Failed to delete file", ex);
        }
    }

    public boolean fileExists(String filePath) {
        if (filePath == null || filePath.isEmpty()) {
            return false;
        }
        
        // Get absolute path and resolve the file path
        Path basePath = Paths.get(uploadDir).toAbsolutePath().normalize();
        
        // Remove leading slash if present
        String cleanPath = filePath.startsWith("/") ? filePath.substring(1) : filePath;
        
        Path fullPath = basePath.resolve(cleanPath);
        return Files.exists(fullPath);
    }
}

