package com.amrane.site_backend.config;

import com.amrane.site_backend.entity.*;
import com.amrane.site_backend.dto.*;
import com.amrane.site_backend.repository.AdminUserRepository;
import com.amrane.site_backend.service.*;
import com.amrane.site_backend.repository.DeliveryCompanyRepository;
import com.amrane.site_backend.repository.ProductColorRepository;
import com.amrane.site_backend.repository.WilayaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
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
    @Override
    public void run(String... args) throws Exception {
        System.out.println("DataInitializer: Starting initialization...");
        
        // Create default admin user if not exists
        if (adminUserRepository.findByUsername("admin").isEmpty()) {
            AdminUser adminUser = new AdminUser();
            adminUser.setUsername("admin");
            adminUser.setEmail("admin@example.com");
            adminUser.setPassword(passwordEncoder.encode("admin123"));
            adminUser.setFirstName("Admin");
            adminUser.setLastName("User");
            adminUser.setActive(true);
            adminUserRepository.save(adminUser);
            System.out.println("Default admin user created: admin/admin123");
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
    }
        }
