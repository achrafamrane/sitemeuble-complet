package com.amrane.site_backend.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.io.File;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/debug")
@CrossOrigin(origins = "*")
public class DebugController {
    
    @Value("${file.upload-dir}")
    private String uploadDir;
    
    @GetMapping("/upload-info")
    public Map<String, Object> getUploadInfo() {
        Map<String, Object> info = new HashMap<>();
        
        // Current working directory
        String workingDir = System.getProperty("user.dir");
        info.put("workingDirectory", workingDir);
        
        // Upload directory config
        info.put("uploadDirConfig", uploadDir);
        
        // Absolute path for upload directory
        Path uploadPath = Paths.get(uploadDir).toAbsolutePath().normalize();
        info.put("uploadDirAbsolute", uploadPath.toString());
        
        // Check if directories exist
        File uploadsDir = uploadPath.toFile();
        info.put("uploadsDirExists", uploadsDir.exists());
        info.put("uploadsDirIsDirectory", uploadsDir.isDirectory());
        
        File productsDir = uploadPath.resolve("products").toFile();
        info.put("productsDirExists", productsDir.exists());
        info.put("productsDirIsDirectory", productsDir.isDirectory());
        
        // List files in products directory
        if (productsDir.exists() && productsDir.isDirectory()) {
            File[] files = productsDir.listFiles();
            info.put("productsFileCount", files != null ? files.length : 0);
        }
        
        File logosDir = uploadPath.resolve("logos").toFile();
        info.put("logosDirExists", logosDir.exists());
        if (logosDir.exists() && logosDir.isDirectory()) {
            File[] files = logosDir.listFiles();
            info.put("logosFileCount", files != null ? files.length : 0);
        }
        
        return info;
    }
}

