package com.amrane.site_backend.service;

import com.amrane.site_backend.dto.ContactDTO;
import com.amrane.site_backend.entity.Contact;
import com.amrane.site_backend.repository.ContactRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class ContactService {
    
    @Autowired
    private ContactRepository contactRepository;
    
    /**
     * Get all contacts with pagination
     */
    @Transactional(readOnly = true)
    public Map<String, Object> getAllContacts(int page, int size, String search, Contact.ContactStatus status) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Contact> contactsPage;
        
        if (search != null && !search.trim().isEmpty()) {
            if (status != null) {
                contactsPage = contactRepository.searchContactsByStatus(status, search.trim(), pageable);
            } else {
                contactsPage = contactRepository.searchContacts(search.trim(), pageable);
            }
        } else if (status != null) {
            contactsPage = contactRepository.findByStatusOrderByCreatedAtDesc(status, pageable);
        } else {
            contactsPage = contactRepository.findAllOrderByCreatedAtDesc(pageable);
        }
        
        List<ContactDTO> contactDTOs = contactsPage.getContent().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        
        Map<String, Object> response = new HashMap<>();
        response.put("content", contactDTOs);
        response.put("pageable", Map.of(
            "pageNumber", contactsPage.getNumber(),
            "pageSize", contactsPage.getSize()
        ));
        response.put("totalElements", contactsPage.getTotalElements());
        response.put("totalPages", contactsPage.getTotalPages());
        response.put("first", contactsPage.isFirst());
        response.put("last", contactsPage.isLast());
        response.put("numberOfElements", contactsPage.getNumberOfElements());
        response.put("size", contactsPage.getSize());
        response.put("number", contactsPage.getNumber());
        response.put("empty", contactsPage.isEmpty());
        
        return response;
    }
    
    /**
     * Get all contacts (no pagination)
     */
    @Transactional(readOnly = true)
    public List<ContactDTO> getAllContacts() {
        List<Contact> contacts = contactRepository.findAllByOrderByCreatedAtDesc();
        return contacts.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Get contact by ID
     */
    @Transactional(readOnly = true)
    public Optional<ContactDTO> getContactById(Long id) {
        Optional<Contact> contact = contactRepository.findById(id);
        return contact.map(this::convertToDTO);
    }
    
    /**
     * Get contacts by status
     */
    @Transactional(readOnly = true)
    public List<ContactDTO> getContactsByStatus(Contact.ContactStatus status) {
        List<Contact> contacts = contactRepository.findByStatusOrderByCreatedAtDesc(status);
        return contacts.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Get contacts by email
     */
    @Transactional(readOnly = true)
    public List<ContactDTO> getContactsByEmail(String email) {
        List<Contact> contacts = contactRepository.findByEmailOrderByCreatedAtDesc(email);
        return contacts.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Get statistics
     */
    @Transactional(readOnly = true)
    public Map<String, Object> getStatistics() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("total", contactRepository.count());
        stats.put("unread", contactRepository.countUnreadContacts());
        stats.put("read", contactRepository.countByStatus(Contact.ContactStatus.READ));
        stats.put("replied", contactRepository.countByStatus(Contact.ContactStatus.REPLIED));
        stats.put("archived", contactRepository.countByStatus(Contact.ContactStatus.ARCHIVED));
        return stats;
    }
    
    /**
     * Create a new contact
     */
    public ContactDTO createContact(ContactDTO contactDTO) {
        Contact contact = convertToEntity(contactDTO);
        contact.setCreatedAt(LocalDateTime.now());
        contact.setUpdatedAt(LocalDateTime.now());
        
        Contact savedContact = contactRepository.save(contact);
        return convertToDTO(savedContact);
    }
    
    /**
     * Update contact status
     */
    public ContactDTO updateContactStatus(Long id, Contact.ContactStatus status) {
        Optional<Contact> contactOpt = contactRepository.findById(id);
        if (contactOpt.isEmpty()) {
            throw new IllegalArgumentException("Contact non trouvé avec l'ID: " + id);
        }
        
        Contact contact = contactOpt.get();
        contact.setStatus(status);
        contact.setUpdatedAt(LocalDateTime.now());
        
        Contact updatedContact = contactRepository.save(contact);
        return convertToDTO(updatedContact);
    }
    
    /**
     * Mark contact as read
     */
    public ContactDTO markAsRead(Long id) {
        return updateContactStatus(id, Contact.ContactStatus.READ);
    }
    
    /**
     * Mark contact as replied
     */
    public ContactDTO markAsReplied(Long id) {
        return updateContactStatus(id, Contact.ContactStatus.REPLIED);
    }
    
    /**
     * Archive contact
     */
    public ContactDTO archiveContact(Long id) {
        return updateContactStatus(id, Contact.ContactStatus.ARCHIVED);
    }
    
    /**
     * Update contact
     */
    public ContactDTO updateContact(Long id, ContactDTO contactDTO) {
        Optional<Contact> contactOpt = contactRepository.findById(id);
        if (contactOpt.isEmpty()) {
            throw new IllegalArgumentException("Contact non trouvé avec l'ID: " + id);
        }
        
        Contact contact = contactOpt.get();
        contact.setName(contactDTO.getName());
        contact.setEmail(contactDTO.getEmail());
        contact.setPhone(contactDTO.getPhone());
        contact.setSubject(contactDTO.getSubject());
        contact.setMessage(contactDTO.getMessage());
        if (contactDTO.getStatus() != null) {
            contact.setStatus(contactDTO.getStatus());
        }
        contact.setUpdatedAt(LocalDateTime.now());
        
        Contact updatedContact = contactRepository.save(contact);
        return convertToDTO(updatedContact);
    }
    
    /**
     * Delete contact
     */
    public void deleteContact(Long id) {
        if (!contactRepository.existsById(id)) {
            throw new IllegalArgumentException("Contact non trouvé avec l'ID: " + id);
        }
        contactRepository.deleteById(id);
    }
    
    /**
     * Convert Entity to DTO
     */
    private ContactDTO convertToDTO(Contact contact) {
        ContactDTO dto = new ContactDTO();
        dto.setId(contact.getId());
        dto.setName(contact.getName());
        dto.setEmail(contact.getEmail());
        dto.setPhone(contact.getPhone());
        dto.setSubject(contact.getSubject());
        dto.setMessage(contact.getMessage());
        dto.setStatus(contact.getStatus());
        dto.setCreatedAt(contact.getCreatedAt());
        dto.setUpdatedAt(contact.getUpdatedAt());
        return dto;
    }
    
    /**
     * Convert DTO to Entity
     */
    private Contact convertToEntity(ContactDTO dto) {
        Contact contact = new Contact();
        contact.setId(dto.getId());
        contact.setName(dto.getName());
        contact.setEmail(dto.getEmail());
        contact.setPhone(dto.getPhone());
        contact.setSubject(dto.getSubject());
        contact.setMessage(dto.getMessage());
        contact.setStatus(dto.getStatus() != null ? dto.getStatus() : Contact.ContactStatus.UNREAD);
        return contact;
    }
}

