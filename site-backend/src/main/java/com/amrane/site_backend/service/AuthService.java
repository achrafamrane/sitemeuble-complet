package com.amrane.site_backend.service;

import com.amrane.site_backend.dto.JwtResponse;
import com.amrane.site_backend.dto.LoginRequest;
import com.amrane.site_backend.dto.MessageResponse;
import com.amrane.site_backend.dto.SignupRequest;
import com.amrane.site_backend.entity.AdminUser;
import com.amrane.site_backend.repository.AdminUserRepository;
import com.amrane.site_backend.config.JwtUtils;
import com.amrane.site_backend.config.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class AuthService {
    
    @Autowired
    AuthenticationManager authenticationManager;

    @Autowired
    AdminUserRepository adminUserRepository;

    @Autowired
    PasswordEncoder encoder;

    @Autowired
    JwtUtils jwtUtils;

    public JwtResponse authenticateUser(LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getEmailOrUsername(), loginRequest.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String accessToken = jwtUtils.generateJwtToken(authentication);
        String refreshToken = jwtUtils.generateRefreshToken(authentication);

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

        return new JwtResponse(
                accessToken,
                refreshToken,
                userDetails.getId(),
                userDetails.getUsername(),
                userDetails.getEmail(),
                userDetails.getFirstName(),
                userDetails.getLastName());
    }

    public MessageResponse registerUser(SignupRequest signUpRequest) {
        // Check if username is already taken
        if (adminUserRepository.existsByUsername(signUpRequest.getUsername())) {
            return new MessageResponse("Error: Username is already taken!");
        }

        // Check if email is already in use
        if (adminUserRepository.existsByEmail(signUpRequest.getEmail())) {
            return new MessageResponse("Error: Email is already in use!");
        }

        // Create new user's account
        AdminUser user = new AdminUser();
        user.setUsername(signUpRequest.getUsername());
        user.setEmail(signUpRequest.getEmail());
        user.setPassword(encoder.encode(signUpRequest.getPassword()));
        user.setFirstName(signUpRequest.getFirstName());
        user.setLastName(signUpRequest.getLastName());
        user.setActive(true);

        adminUserRepository.save(user);

        return new MessageResponse("User registered successfully!");
    }
    
    public Map<String, Object> getUserProfile(String token) {
        Map<String, Object> profile = new HashMap<>();
        
        String email = jwtUtils.getEmailFromJwtToken(token);
        String username = jwtUtils.getUsernameFromJwtToken(token);
        Long userId = jwtUtils.getUserIdFromJwtToken(token);
        
        profile.put("id", userId);
        profile.put("username", username);
        profile.put("email", email);
        
        return profile;
    }
}