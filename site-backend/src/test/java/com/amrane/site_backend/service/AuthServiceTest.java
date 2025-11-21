package com.amrane.site_backend.service;

import com.amrane.site_backend.dto.LoginRequest;
import com.amrane.site_backend.dto.SignupRequest;
import com.amrane.site_backend.entity.AdminUser;
import com.amrane.site_backend.repository.AdminUserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class AuthServiceTest {

    @Mock
    private AdminUserRepository adminUserRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private AuthService authService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void testRegisterUser_Success() {
        // Given
        SignupRequest signupRequest = new SignupRequest();
        signupRequest.setUsername("testuser");
        signupRequest.setEmail("test@example.com");
        signupRequest.setPassword("password123");
        signupRequest.setFirstName("Test");
        signupRequest.setLastName("User");

        when(adminUserRepository.existsByUsername("testuser")).thenReturn(false);
        when(adminUserRepository.existsByEmail("test@example.com")).thenReturn(false);
        when(passwordEncoder.encode("password123")).thenReturn("encodedPassword");

        // When
        var response = authService.registerUser(signupRequest);

        // Then
        assertEquals("User registered successfully!", response.getMessage());
        verify(adminUserRepository, times(1)).save(any(AdminUser.class));
    }

    @Test
    void testRegisterUser_UsernameExists() {
        // Given
        SignupRequest signupRequest = new SignupRequest();
        signupRequest.setUsername("existinguser");
        signupRequest.setEmail("new@example.com");

        when(adminUserRepository.existsByUsername("existinguser")).thenReturn(true);

        // When
        var response = authService.registerUser(signupRequest);

        // Then
        assertEquals("Error: Username is already taken!", response.getMessage());
        verify(adminUserRepository, never()).save(any(AdminUser.class));
    }

    @Test
    void testRegisterUser_EmailExists() {
        // Given
        SignupRequest signupRequest = new SignupRequest();
        signupRequest.setUsername("newuser");
        signupRequest.setEmail("existing@example.com");

        when(adminUserRepository.existsByUsername("newuser")).thenReturn(false);
        when(adminUserRepository.existsByEmail("existing@example.com")).thenReturn(true);

        // When
        var response = authService.registerUser(signupRequest);

        // Then
        assertEquals("Error: Email is already in use!", response.getMessage());
        verify(adminUserRepository, never()).save(any(AdminUser.class));
    }
}