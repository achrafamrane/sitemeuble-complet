package com.amrane.site_backend.config;

import com.amrane.site_backend.entity.*;
import com.amrane.site_backend.repository.AdminUserRepository;
import com.amrane.site_backend.repository.WilayaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;


import java.util.List;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.type.TypeReference;
import java.io.InputStream;

@Component
@org.springframework.context.annotation.DependsOn({"productService", "categoryService", "mappingService", "clientServiceService"})
public class DataInitializer implements CommandLineRunner {
    @Autowired
    private AdminUserRepository adminUserRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private WilayaRepository wilayaRepository;

    @Autowired
    private ObjectMapper objectMapper;
    
    @Value("${APP_ADMIN_USERNAME}")
    private String adminUsername;
    
    @Value("${APP_ADMIN_EMAIL}")
    private String adminEmail;
    
    @Value("${APP_ADMIN_PASSWORD}")
    private String adminPassword;
    
    @Value("${APP_ADMIN_FIRSTNAME}")
    private String adminFirstName;
    
    @Value("${APP_ADMIN_LASTNAME}")
    private String adminLastName;
    
    @Override
    public void run(String... args) throws Exception {
        System.out.println("DataInitializer: Starting initialization...");
        
        // Create default admin user if not exists
        if (adminUserRepository.findByUsername(adminUsername).isEmpty()) {
            AdminUser adminUser = new AdminUser();
            adminUser.setUsername(adminUsername);
            adminUser.setEmail(adminEmail);
            adminUser.setPassword(passwordEncoder.encode(adminPassword));
            adminUser.setFirstName(adminFirstName);
            adminUser.setLastName(adminLastName);
            adminUser.setActive(true);
            adminUserRepository.save(adminUser);
            System.out.println("Default admin user created: " + adminUsername + "/" + adminPassword);
        }

        // Load Wilayas if not exists
        if (wilayaRepository.count() == 0) {
            try {
                InputStream inputStream = TypeReference.class.getResourceAsStream("/data/wilayas.json");
                if (inputStream != null) {
                    List<Wilaya> wilayas = objectMapper.readValue(inputStream, new TypeReference<List<Wilaya>>() {});
                    wilayaRepository.saveAll(wilayas);
                    System.out.println("Wilayas loaded successfully: " + wilayas.size());
                } else {
                    System.out.println("Could not find /data/wilayas.json");
                }
            } catch (Exception e) {
                System.out.println("Error loading wilayas: " + e.getMessage());
                e.printStackTrace();
            }
        }
    }}
