package com.amrane.site_backend.dto;

import com.amrane.site_backend.entity.Contact;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ContactDTO {
    
    private Long id;
    private String name;
    private String email;
    private String phone;
    private String subject;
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

