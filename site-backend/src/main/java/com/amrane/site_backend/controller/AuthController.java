package com.amrane.site_backend.controller;

import com.amrane.site_backend.dto.JwtResponse;
import com.amrane.site_backend.dto.LoginRequest;
import com.amrane.site_backend.dto.MessageResponse;
import com.amrane.site_backend.dto.SignupRequest;
import com.amrane.site_backend.entity.AdminUser;
import com.amrane.site_backend.config.JwtUtils;
import com.amrane.site_backend.config.UserDetailsImpl;
import com.amrane.site_backend.repository.AdminUserRepository;
import com.amrane.site_backend.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/auth")
@Tag(name = "Authentication", description = "Authentication management APIs")
public class AuthController {
    
    @Autowired
    AuthService authService;
    
    @Autowired
    JwtUtils jwtUtils;
    
    @Autowired
    AdminUserRepository adminUserRepository;

    @Operation(summary = "Authenticate user", description = "Authenticate user with email/username and password")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "User authenticated successfully"),
        @ApiResponse(responseCode = "401", description = "Invalid credentials")
    })
    @PostMapping("/signin")
    public ResponseEntity<JwtResponse> authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {
        JwtResponse jwtResponse = authService.authenticateUser(loginRequest);
        return ResponseEntity.ok(jwtResponse);
    }

    @Operation(summary = "Register user", description = "Register a new admin user")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "User registered successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid input or user already exists")
    })
    @PostMapping("/signup")
    public ResponseEntity<MessageResponse> registerUser(@Valid @RequestBody SignupRequest signUpRequest) {
        MessageResponse messageResponse = authService.registerUser(signUpRequest);
        return ResponseEntity.ok(messageResponse);
    }
    
    @Operation(summary = "Get user profile", description = "Get user profile information using JWT token")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "User profile retrieved successfully"),
        @ApiResponse(responseCode = "401", description = "Invalid or missing token")
    })
    @GetMapping("/profile")
    public ResponseEntity<Map<String, Object>> getUserProfile(@RequestHeader("Authorization") String token) {
        // Remove "Bearer " prefix if present
        if (token.startsWith("Bearer ")) {
            token = token.substring(7);
        }
        
        Map<String, Object> profile = authService.getUserProfile(token);
        return ResponseEntity.ok(profile);
    }
    
    @Operation(summary = "Refresh access token", description = "Generate new access token using refresh token")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Access token refreshed successfully"),
        @ApiResponse(responseCode = "401", description = "Invalid or missing refresh token")
    })
    @PostMapping("/refresh-token")
    public ResponseEntity<JwtResponse> refreshToken(@RequestHeader("Authorization") String refreshToken) {
        // Remove "Bearer " prefix if present
        if (refreshToken.startsWith("Bearer ")) {
            refreshToken = refreshToken.substring(7);
        }
        
        // Validate refresh token
        if (!jwtUtils.validateJwtToken(refreshToken)) {
            return ResponseEntity.status(401).build();
        }
        
        // Get user details from refresh token
        String username = jwtUtils.getUsernameFromJwtToken(refreshToken);
        AdminUser user = adminUserRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        // Create authentication object
        Authentication authentication = new UsernamePasswordAuthenticationToken(
                UserDetailsImpl.build(user), null, UserDetailsImpl.build(user).getAuthorities());
        
        // Generate new access token
        String newAccessToken = jwtUtils.generateJwtToken(authentication);
        
        // Return response with new access token and same refresh token
        JwtResponse response = new JwtResponse(
                newAccessToken,
                refreshToken, // Keep the same refresh token
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getFirstName(),
                user.getLastName());
        
        return ResponseEntity.ok(response);
    }
}