package com.amrane.site_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ClientServiceDTO {
    
    private Long id;
    private String companyName;
    private String address;
    private String phone;
    private String email;
    private String workingDays;
    private String workingHours;
    private String logoUrl;
    private String logoAltText;
    private Integer experienceYears;
    private String experienceDescription;
    private String facebookUrl;
    private String instagramUrl;
    private String twitterUrl;
    private String linkedinUrl;
    private String youtubeUrl;
    private String tiktokUrl;
    private String websiteUrl;
    private Boolean active;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // Constructeur pour faciliter la création
    public ClientServiceDTO(String companyName, String address, String phone, String email, 
                           String workingDays, String workingHours) {
        this.companyName = companyName;
        this.address = address;
        this.phone = phone;
        this.email = email;
        this.workingDays = workingDays;
        this.workingHours = workingHours;
        this.active = true;
    }
}
