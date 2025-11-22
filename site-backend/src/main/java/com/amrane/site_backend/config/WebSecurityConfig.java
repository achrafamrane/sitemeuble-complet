package com.amrane.site_backend.config;

import com.amrane.site_backend.config.AuthEntryPointJwt;
import com.amrane.site_backend.config.AuthTokenFilter;
import com.amrane.site_backend.service.UserDetailsServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.http.HttpMethod;

import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;


@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class WebSecurityConfig {
    
    @Autowired
    UserDetailsServiceImpl userDetailsService;

    @Autowired
    private AuthEntryPointJwt unauthorizedHandler;

    @Bean
    public AuthTokenFilter authenticationJwtTokenFilter() {
        return new AuthTokenFilter();
    }

    @Bean
    public DaoAuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider();
        
        authProvider.setUserDetailsService(userDetailsService);
        authProvider.setPasswordEncoder(passwordEncoder());
        
        return authProvider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration authConfig) throws Exception {
        return authConfig.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return PasswordEncoderFactories.createDelegatingPasswordEncoder();
    }


    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http.cors().and()
            .csrf(csrf -> csrf.disable())
            .exceptionHandling(exception -> exception.authenticationEntryPoint(unauthorizedHandler))
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth ->
                auth.requestMatchers("/api/auth/**").permitAll()
                    .requestMatchers("/api-docs/**", "/swagger-ui/**", "/swagger-ui.html").permitAll()
                    .requestMatchers("/actuator/**").permitAll()
                    // User management endpoints - require authentication
                    .requestMatchers(HttpMethod.GET, "/api/users/**").authenticated()
                    .requestMatchers(HttpMethod.POST, "/api/users/**").authenticated()
                    .requestMatchers(HttpMethod.PUT, "/api/users/**").authenticated()
                    .requestMatchers(HttpMethod.DELETE, "/api/users/**").authenticated()
                    // Only require authentication for product and category operations
                    .requestMatchers(HttpMethod.POST, "/api/products").authenticated()
                    .requestMatchers(HttpMethod.PUT, "/api/products/**").authenticated()
                    .requestMatchers(HttpMethod.DELETE, "/api/products/**").authenticated()
                    .requestMatchers(HttpMethod.POST, "/api/categories").authenticated()
                    .requestMatchers(HttpMethod.PUT, "/api/categories/**").authenticated()
                    .requestMatchers(HttpMethod.DELETE, "/api/categories/**").authenticated()
                    // Also require authentication for product images and colors operations
                    .requestMatchers(HttpMethod.POST, "/api/product-images/**").authenticated()
                    .requestMatchers(HttpMethod.PUT, "/api/product-images/**").authenticated()
                    .requestMatchers(HttpMethod.DELETE, "/api/product-images/**").authenticated()
                    .requestMatchers(HttpMethod.POST, "/api/product-colors/**").authenticated()
                    .requestMatchers(HttpMethod.PUT, "/api/product-colors/**").authenticated()
                    .requestMatchers(HttpMethod.DELETE, "/api/product-colors/**").authenticated()
                    // Also require authentication for client service operations
                    .requestMatchers(HttpMethod.POST, "/api/client-service").authenticated()
                    .requestMatchers(HttpMethod.PUT, "/api/client-service/**").authenticated()
                    .requestMatchers(HttpMethod.DELETE, "/api/client-service/**").authenticated()
                    // Also require authentication for promotion operations
                    .requestMatchers(HttpMethod.POST, "/api/promotions/**").authenticated()
                    .requestMatchers(HttpMethod.PUT, "/api/promotions/**").authenticated()
                    .requestMatchers(HttpMethod.DELETE, "/api/promotions/**").authenticated()
                    // Also require authentication for delivery company operations
                    .requestMatchers(HttpMethod.POST, "/api/delivery-companies/**").authenticated()
                    .requestMatchers(HttpMethod.PUT, "/api/delivery-companies/**").authenticated()
                    .requestMatchers(HttpMethod.DELETE, "/api/delivery-companies/**").authenticated()
                    // Also require authentication for delivery price operations
                    // But allow public access to delivery cost calculation endpoints
                    .requestMatchers(HttpMethod.POST, "/api/delivery-prices/calculate").permitAll()
                    .requestMatchers(HttpMethod.POST, "/api/delivery-prices/calculate-body").permitAll()
                    .requestMatchers(HttpMethod.POST, "/api/delivery-prices/**").authenticated()
                    .requestMatchers(HttpMethod.PUT, "/api/delivery-prices/**").authenticated()
                    .requestMatchers(HttpMethod.DELETE, "/api/delivery-prices/**").authenticated()
                    // Also require authentication for contact operations
                    .requestMatchers(HttpMethod.DELETE, "/api/contacts/**").authenticated()
                    // Also require authentication for dashboard statistics
                    .requestMatchers(HttpMethod.GET, "/api/products/statistics").authenticated()
                    .requestMatchers(HttpMethod.GET, "/api/orders/statistics/**").authenticated()
                    .requestMatchers(HttpMethod.GET, "/api/order-items/top-selling").authenticated()
                    .requestMatchers(HttpMethod.GET, "/api/order-items/top-selling-packs").authenticated()
                    .requestMatchers(HttpMethod.GET, "/api/promotions/active/count").authenticated()
                    // Also require authentication for order operations
                    // But allow public access to order creation
                    .requestMatchers(HttpMethod.POST, "/api/orders").permitAll()
                    .requestMatchers(HttpMethod.POST, "/api/orders/**").authenticated()
                    .requestMatchers(HttpMethod.PUT, "/api/orders/**").authenticated()
                    .requestMatchers(HttpMethod.DELETE, "/api/orders/**").authenticated()
                    // Also require authentication for file deletion operations
                    .requestMatchers(HttpMethod.DELETE, "/api/upload/**").authenticated()
                    // Also require authentication for pack operations
                    .requestMatchers(HttpMethod.POST, "/api/packs").authenticated()
                    .requestMatchers(HttpMethod.PUT, "/api/packs/**").authenticated()
                    .requestMatchers(HttpMethod.DELETE, "/api/packs/**").authenticated()
                    // All other requests are permitted without authentication
                    .anyRequest().permitAll()
            );

        http.authenticationProvider(authenticationProvider());

        http.addFilterBefore(authenticationJwtTokenFilter(), UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}