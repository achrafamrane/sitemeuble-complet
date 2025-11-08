package com.amrane.site_backend.dto;

import com.amrane.site_backend.entity.Contact;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ContactDTO {
    
    private Long id;
    
    @NotBlank(message = "Le nom est obligatoire")
    @Size(max = 100, message = "Le nom ne peut pas dépasser 100 caractères")
    private String name;
    
    @NotBlank(message = "L'email est obligatoire")
    @Email(message = "L'email doit être valide")
    @Size(max = 255, message = "L'email ne peut pas dépasser 255 caractères")
    private String email;
    
    @Pattern(regexp = "^[+]?[0-9\\s\\-\\(\\)]{8,20}$", message = "Le format du téléphone n'est pas valide")
    @Size(max = 20, message = "Le téléphone ne peut pas dépasser 20 caractères")
    private String phone;
    
    @Size(max = 200, message = "Le sujet ne peut pas dépasser 200 caractères")
    private String subject;
    
    @NotBlank(message = "Le message est obligatoire")
    @Size(max = 5000, message = "Le message ne peut pas dépasser 5000 caractères")
    private String message;
    
    private Contact.ContactStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // Constructeur pour faciliter la création
    public ContactDTO(String name, String email, String message) {
        this.name = name;
        this.email = email;
        this.message = message;
        this.status = Contact.ContactStatus.UNREAD;
    }
}

