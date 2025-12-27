package com.amrane.site_backend.controller;

import com.amrane.site_backend.entity.AdminUser;
import com.amrane.site_backend.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
public class UserController {
    
    @Autowired
    private UserService userService;
    
    // Get all users with pagination
    @GetMapping("/page")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<AdminUser>> getAllUsers(Pageable pageable) {
        Page<AdminUser> users = userService.getAllUsers(pageable);
        return ResponseEntity.ok(users);
    }
    
    // Get all users (existing endpoint)
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AdminUser>> getAllUsers() {
        List<AdminUser> users = userService.getAllUsers();
        return ResponseEntity.ok(users);
    }
    
    // Get user by ID
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminUser> getUserById(@PathVariable Long id) {
        return userService.getUserById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    // Create a new user
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminUser> createUser(@Valid @RequestBody AdminUser user) {
        // Check if username or email already exists
        if (userService.existsByUsername(user.getUsername())) {
            throw new RuntimeException("Username is already taken!");
        }
        
        if (userService.existsByEmail(user.getEmail())) {
            throw new RuntimeException("Email is already in use!");
        }
        
        AdminUser createdUser = userService.createUser(user);
        return ResponseEntity.ok(createdUser);
    }
    
    // Update user
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminUser> updateUser(@PathVariable Long id, @Valid @RequestBody AdminUser userDetails) {
        AdminUser updatedUser = userService.updateUser(id, userDetails);
        return ResponseEntity.ok(updatedUser);
    }
    
    // Delete user
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }
    
    // Search users with pagination
    @GetMapping("/search")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<AdminUser>> searchUsers(
            @RequestParam String q,
            Pageable pageable) {
        Page<AdminUser> users = userService.searchUsers(q, pageable);
        return ResponseEntity.ok(users);
    }
    
    // Search users without pagination
    @GetMapping("/search-all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AdminUser>> searchAllUsers(
            @RequestParam String q) {
        List<AdminUser> users = userService.searchUsers(q);
        return ResponseEntity.ok(users);
    }
}