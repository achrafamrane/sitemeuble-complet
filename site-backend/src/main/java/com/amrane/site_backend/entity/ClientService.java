package com.amrane.site_backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "client_service")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ClientService {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotBlank(message = "Le nom de l'entreprise est obligatoire")
    @Size(max = 200, message = "Le nom de l'entreprise ne peut pas dépasser 200 caractères")
    @Column(name = "company_name", nullable = false)
    private String companyName;
    
    @NotBlank(message = "L'adresse est obligatoire")
    @Size(max = 500, message = "L'adresse ne peut pas dépasser 500 caractères")
    @Column(nullable = false, columnDefinition = "TEXT")
    private String address;
    
    @NotBlank(message = "Le téléphone est obligatoire")
    @Pattern(regexp = "^[+]?[0-9\\s\\-\\(\\)]{8,20}$", message = "Le format du téléphone n'est pas valide")
    @Column(nullable = false)
    private String phone;
    
    @NotBlank(message = "L'email est obligatoire")
    @Email(message = "L'email doit être valide")
    @Size(max = 255, message = "L'email ne peut pas dépasser 255 caractères")
    @Column(nullable = false)
    private String email;
    
    @NotBlank(message = "Les jours de travail sont obligatoires")
    @Column(name = "working_days", nullable = false)
    private String workingDays; // Format: "Lundi-Vendredi" ou "Lun-Ven"
    
    @NotBlank(message = "Les heures de travail sont obligatoires")
    @Column(name = "working_hours", nullable = false)
    private String workingHours; // Format: "08:00-17:00"
    
    @Column(name = "logo_url")
    private String logoUrl;
    
    @Column(name = "logo_alt_text")
    private String logoAltText;
    
    @Column(name = "experience_years")
    @Min(value = 0, message = "L'expérience ne peut pas être négative")
    private Integer experienceYears;
    
    @Column(name = "experience_description", columnDefinition = "TEXT")
    private String experienceDescription;
    
    // Réseaux sociaux - stockés comme JSON ou champs séparés
    @Column(name = "facebook_url")
    private String facebookUrl;
    
    @Column(name = "instagram_url")
    private String instagramUrl;
    
    @Column(name = "twitter_url")
    private String twitterUrl;
    
    @Column(name = "linkedin_url")
    private String linkedinUrl;
    
    @Column(name = "youtube_url")
    private String youtubeUrl;
    
    @Column(name = "tiktok_url")
    private String tiktokUrl;
    
    @Column(name = "website_url")
    private String websiteUrl;
    
    @Column(name = "is_active", nullable = false)
    private Boolean active = true;
    
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
    
    // Constructeur pour faciliter la création
    public ClientService(String companyName, String address, String phone, String email, 
                        String workingDays, String workingHours) {
        this.companyName = companyName;
        this.address = address;
        this.phone = phone;
        this.email = email;
        this.workingDays = workingDays;
        this.workingHours = workingHours;
        this.active = true;
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }
}
