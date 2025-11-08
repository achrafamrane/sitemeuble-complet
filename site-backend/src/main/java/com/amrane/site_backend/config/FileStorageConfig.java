package com.amrane.site_backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import jakarta.annotation.PostConstruct;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@Configuration
public class FileStorageConfig implements WebMvcConfigurer {

    @Value("${file.upload-dir}")
    private String uploadDir;

    @PostConstruct
    public void init() {
        try {
            // Get the upload path
            Path uploadPath = Paths.get(uploadDir).toAbsolutePath().normalize();
            
            System.out.println("=================================================");
            System.out.println("File Storage Configuration");
            System.out.println("Upload Directory: " + uploadPath);
            System.out.println("=================================================");
            
            // Create base directory if it doesn't exist
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
                System.out.println("Created upload directory: " + uploadPath);
            }
            
            // Create subdirectories for different types
            Path productsDir = uploadPath.resolve("products");
            Path logosDir = uploadPath.resolve("logos");
            
            if (!Files.exists(productsDir)) {
                Files.createDirectories(productsDir);
                System.out.println("Created products directory: " + productsDir);
            }
            
            if (!Files.exists(logosDir)) {
                Files.createDirectories(logosDir);
                System.out.println("Created logos directory: " + logosDir);
            }
            
            System.out.println("=================================================");
            
        } catch (IOException e) {
            throw new RuntimeException("Could not create upload directories!", e);
        }
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Get the absolute path and normalize it
        Path uploadPath = Paths.get(uploadDir).toAbsolutePath().normalize();
        
        // Convert to file URI (works for both Windows and Linux)
        String fileUrl = uploadPath.toUri().toString();
        
        System.out.println("Configuring resource handler:");
        System.out.println("  URL Pattern: /uploads/**");
        System.out.println("  File Location: " + fileUrl);
        
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations(fileUrl);
    }
}

