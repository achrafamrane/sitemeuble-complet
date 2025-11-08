package com.amrane.site_backend.repository;

import com.amrane.site_backend.entity.Contact;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ContactRepository extends JpaRepository<Contact, Long> {
    
    /**
     * Find all contacts ordered by creation date (newest first)
     */
    List<Contact> findAllByOrderByCreatedAtDesc();
    
    /**
     * Find all contacts with pagination ordered by creation date (newest first)
     */
    @Query("SELECT c FROM Contact c ORDER BY c.createdAt DESC")
    Page<Contact> findAllOrderByCreatedAtDesc(Pageable pageable);
    
    /**
     * Find contacts by status
     */
    List<Contact> findByStatusOrderByCreatedAtDesc(Contact.ContactStatus status);
    
    /**
     * Find contacts by status with pagination
     */
    Page<Contact> findByStatusOrderByCreatedAtDesc(Contact.ContactStatus status, Pageable pageable);
    
    /**
     * Find contacts by email
     */
    List<Contact> findByEmailOrderByCreatedAtDesc(String email);
    
    /**
     * Find contacts by email with pagination
     */
    Page<Contact> findByEmailOrderByCreatedAtDesc(String email, Pageable pageable);
    
    /**
     * Count contacts by status
     */
    long countByStatus(Contact.ContactStatus status);
    
    /**
     * Count unread contacts
     */
    @Query("SELECT COUNT(c) FROM Contact c WHERE c.status = 'UNREAD'")
    long countUnreadContacts();
    
    /**
     * Search contacts by name, email, subject, or message
     */
    @Query("SELECT c FROM Contact c WHERE " +
           "LOWER(c.name) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(c.email) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(COALESCE(c.subject, '')) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(c.message) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "ORDER BY c.createdAt DESC")
    Page<Contact> searchContacts(@Param("search") String search, Pageable pageable);
    
    /**
     * Search contacts by status and text
     */
    @Query("SELECT c FROM Contact c WHERE c.status = :status AND (" +
           "LOWER(c.name) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(c.email) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(COALESCE(c.subject, '')) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(c.message) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "ORDER BY c.createdAt DESC")
    Page<Contact> searchContactsByStatus(@Param("status") Contact.ContactStatus status, 
                                         @Param("search") String search, 
                                         Pageable pageable);
}

