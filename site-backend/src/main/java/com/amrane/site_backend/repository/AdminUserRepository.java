package com.amrane.site_backend.repository;

import com.amrane.site_backend.entity.AdminUser;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AdminUserRepository extends JpaRepository<AdminUser, Long> {
    Optional<AdminUser> findByEmail(String email);
    Optional<AdminUser> findByUsername(String username);
    Optional<AdminUser> findByEmailOrUsername(String email, String username);
    Boolean existsByUsername(String username);
    Boolean existsByEmail(String email);
    
    // Find all active users
    List<AdminUser> findByActiveTrue();
    
    // Search users by username, email, firstName, or lastName
    List<AdminUser> findByUsernameContainingIgnoreCaseOrEmailContainingIgnoreCaseOrFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCase(
        String username, String email, String firstName, String lastName);
    
    // Search users by username, email, firstName, or lastName with pagination
    org.springframework.data.domain.Page<AdminUser> findByUsernameContainingIgnoreCaseOrEmailContainingIgnoreCaseOrFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCase(
        String username, String email, String firstName, String lastName, org.springframework.data.domain.Pageable pageable);
}