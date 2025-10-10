package com.amrane.site_backend.controller;

import com.amrane.site_backend.dto.DeliveryCompanyDTO;
import com.amrane.site_backend.service.DeliveryCompanyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/delivery-companies")
@CrossOrigin(origins = "*")
@Tag(name = "Delivery Company Management", description = "Operations pertaining to delivery companies")
public class DeliveryCompanyController {
    
    @Autowired
    private DeliveryCompanyService deliveryCompanyService;
    
    @Operation(summary = "Get all delivery companies", description = "Returns a list of all delivery companies")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved delivery companies",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = DeliveryCompanyDTO.class))),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping
    public ResponseEntity<List<DeliveryCompanyDTO>> getAllDeliveryCompanies() {
        List<DeliveryCompanyDTO> companies = deliveryCompanyService.getAllDeliveryCompanies();
        return ResponseEntity.ok(companies);
    }
    
    @Operation(summary = "Get all active delivery companies", description = "Returns a list of all active delivery companies")
    @GetMapping("/active")
    public ResponseEntity<List<DeliveryCompanyDTO>> getActiveDeliveryCompanies() {
        List<DeliveryCompanyDTO> companies = deliveryCompanyService.getActiveDeliveryCompanies();
        return ResponseEntity.ok(companies);
    }
    
    @Operation(summary = "Get all inactive delivery companies", description = "Returns a list of all inactive delivery companies")
    @GetMapping("/inactive")
    public ResponseEntity<List<DeliveryCompanyDTO>> getInactiveDeliveryCompanies() {
        List<DeliveryCompanyDTO> companies = deliveryCompanyService.getInactiveDeliveryCompanies();
        return ResponseEntity.ok(companies);
    }
    
    @Operation(summary = "Get delivery company by ID", description = "Returns a delivery company by its ID")
    @GetMapping("/{id}")
    public ResponseEntity<DeliveryCompanyDTO> getDeliveryCompanyById(
            @Parameter(description = "ID of the delivery company") @PathVariable Long id) {
        Optional<DeliveryCompanyDTO> company = deliveryCompanyService.getDeliveryCompanyById(id);
        return company.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @Operation(summary = "Get delivery company by name", description = "Returns a delivery company by its name")
    @GetMapping("/name/{name}")
    public ResponseEntity<DeliveryCompanyDTO> getDeliveryCompanyByName(
            @Parameter(description = "Name of the delivery company") @PathVariable String name) {
        Optional<DeliveryCompanyDTO> company = deliveryCompanyService.getDeliveryCompanyByName(name);
        return company.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @Operation(summary = "Get delivery company by code", description = "Returns a delivery company by its code")
    @GetMapping("/code/{code}")
    public ResponseEntity<DeliveryCompanyDTO> getDeliveryCompanyByCode(
            @Parameter(description = "Code of the delivery company") @PathVariable String code) {
        Optional<DeliveryCompanyDTO> company = deliveryCompanyService.getDeliveryCompanyByCode(code);
        return company.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @Operation(summary = "Search delivery companies by name", description = "Returns delivery companies matching the search term")
    @GetMapping("/search")
    public ResponseEntity<List<DeliveryCompanyDTO>> searchDeliveryCompaniesByName(
            @Parameter(description = "Search term for company name") @RequestParam String name) {
        List<DeliveryCompanyDTO> companies = deliveryCompanyService.searchDeliveryCompaniesByName(name);
        return ResponseEntity.ok(companies);
    }
    
    @Operation(summary = "Search active delivery companies by name", description = "Returns active delivery companies matching the search term")
    @GetMapping("/active/search")
    public ResponseEntity<List<DeliveryCompanyDTO>> searchActiveDeliveryCompaniesByName(
            @Parameter(description = "Search term for company name") @RequestParam String name) {
        List<DeliveryCompanyDTO> companies = deliveryCompanyService.searchActiveDeliveryCompaniesByName(name);
        return ResponseEntity.ok(companies);
    }
    
    @Operation(summary = "Get delivery companies by delivery time range", description = "Returns delivery companies within the specified delivery time range")
    @GetMapping("/time-range")
    public ResponseEntity<List<DeliveryCompanyDTO>> getDeliveryCompaniesByTimeRange(
            @Parameter(description = "Minimum delivery time in days") @RequestParam Integer minDays,
            @Parameter(description = "Maximum delivery time in days") @RequestParam Integer maxDays) {
        List<DeliveryCompanyDTO> companies = deliveryCompanyService.getDeliveryCompaniesByTimeRange(minDays, maxDays);
        return ResponseEntity.ok(companies);
    }
    
    @Operation(summary = "Get active delivery companies by delivery time range", description = "Returns active delivery companies within the specified delivery time range")
    @GetMapping("/active/time-range")
    public ResponseEntity<List<DeliveryCompanyDTO>> getActiveDeliveryCompaniesByTimeRange(
            @Parameter(description = "Minimum delivery time in days") @RequestParam Integer minDays,
            @Parameter(description = "Maximum delivery time in days") @RequestParam Integer maxDays) {
        List<DeliveryCompanyDTO> companies = deliveryCompanyService.getActiveDeliveryCompaniesByTimeRange(minDays, maxDays);
        return ResponseEntity.ok(companies);
    }
    
    @Operation(summary = "Get delivery companies with free delivery", description = "Returns delivery companies that offer free delivery")
    @GetMapping("/free-delivery")
    public ResponseEntity<List<DeliveryCompanyDTO>> getDeliveryCompaniesWithFreeDelivery() {
        List<DeliveryCompanyDTO> companies = deliveryCompanyService.getDeliveryCompaniesWithFreeDelivery();
        return ResponseEntity.ok(companies);
    }
    
    @Operation(summary = "Get active delivery companies with free delivery", description = "Returns active delivery companies that offer free delivery")
    @GetMapping("/active/free-delivery")
    public ResponseEntity<List<DeliveryCompanyDTO>> getActiveDeliveryCompaniesWithFreeDelivery() {
        List<DeliveryCompanyDTO> companies = deliveryCompanyService.getActiveDeliveryCompaniesWithFreeDelivery();
        return ResponseEntity.ok(companies);
    }
    
    @Operation(summary = "Create a new delivery company", description = "Creates a new delivery company")
    @PostMapping
    public ResponseEntity<DeliveryCompanyDTO> createDeliveryCompany(@Valid @RequestBody DeliveryCompanyDTO deliveryCompanyDTO) {
        try {
            DeliveryCompanyDTO createdCompany = deliveryCompanyService.createDeliveryCompany(deliveryCompanyDTO);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdCompany);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @Operation(summary = "Update an existing delivery company", description = "Updates an existing delivery company")
    @PutMapping("/{id}")
    public ResponseEntity<DeliveryCompanyDTO> updateDeliveryCompany(
            @Parameter(description = "ID of the delivery company") @PathVariable Long id,
            @Valid @RequestBody DeliveryCompanyDTO deliveryCompanyDTO) {
        Optional<DeliveryCompanyDTO> updatedCompany = deliveryCompanyService.updateDeliveryCompany(id, deliveryCompanyDTO);
        return updatedCompany.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @Operation(summary = "Delete delivery company by ID", description = "Deletes a delivery company by its ID")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDeliveryCompany(
            @Parameter(description = "ID of the delivery company") @PathVariable Long id) {
        boolean deleted = deliveryCompanyService.deleteDeliveryCompany(id);
        return deleted ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
    
    @Operation(summary = "Toggle delivery company status", description = "Toggles the active status of a delivery company")
    @PutMapping("/{id}/toggle-status")
    public ResponseEntity<DeliveryCompanyDTO> toggleDeliveryCompanyStatus(
            @Parameter(description = "ID of the delivery company") @PathVariable Long id) {
        Optional<DeliveryCompanyDTO> updatedCompany = deliveryCompanyService.toggleDeliveryCompanyStatus(id);
        return updatedCompany.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @Operation(summary = "Activate delivery company", description = "Activates a delivery company")
    @PutMapping("/{id}/activate")
    public ResponseEntity<DeliveryCompanyDTO> activateDeliveryCompany(
            @Parameter(description = "ID of the delivery company") @PathVariable Long id) {
        Optional<DeliveryCompanyDTO> updatedCompany = deliveryCompanyService.activateDeliveryCompany(id);
        return updatedCompany.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @Operation(summary = "Deactivate delivery company", description = "Deactivates a delivery company")
    @PutMapping("/{id}/deactivate")
    public ResponseEntity<DeliveryCompanyDTO> deactivateDeliveryCompany(
            @Parameter(description = "ID of the delivery company") @PathVariable Long id) {
        Optional<DeliveryCompanyDTO> updatedCompany = deliveryCompanyService.deactivateDeliveryCompany(id);
        return updatedCompany.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @Operation(summary = "Check if delivery company exists by name", description = "Checks if a delivery company exists by name")
    @GetMapping("/exists/name/{name}")
    public ResponseEntity<Boolean> existsByName(
            @Parameter(description = "Name of the delivery company") @PathVariable String name) {
        boolean exists = deliveryCompanyService.existsByName(name);
        return ResponseEntity.ok(exists);
    }
    
    @Operation(summary = "Check if delivery company exists by code", description = "Checks if a delivery company exists by code")
    @GetMapping("/exists/code/{code}")
    public ResponseEntity<Boolean> existsByCode(
            @Parameter(description = "Code of the delivery company") @PathVariable String code) {
        boolean exists = deliveryCompanyService.existsByCode(code);
        return ResponseEntity.ok(exists);
    }
    
    @Operation(summary = "Get total count of delivery companies", description = "Returns the total count of delivery companies")
    @GetMapping("/count")
    public ResponseEntity<Long> getDeliveryCompaniesCount() {
        long count = deliveryCompanyService.getDeliveryCompaniesCount();
        return ResponseEntity.ok(count);
    }
    
    @Operation(summary = "Get count of active delivery companies", description = "Returns the count of active delivery companies")
    @GetMapping("/active/count")
    public ResponseEntity<Long> getActiveDeliveryCompaniesCount() {
        long count = deliveryCompanyService.getActiveDeliveryCompaniesCount();
        return ResponseEntity.ok(count);
    }
    
    @Operation(summary = "Get count of inactive delivery companies", description = "Returns the count of inactive delivery companies")
    @GetMapping("/inactive/count")
    public ResponseEntity<Long> getInactiveDeliveryCompaniesCount() {
        long count = deliveryCompanyService.getInactiveDeliveryCompaniesCount();
        return ResponseEntity.ok(count);
    }
    
    @Operation(summary = "Test delivery companies endpoint", description = "Tests if the delivery companies system is working")
    @GetMapping("/test")
    public ResponseEntity<Map<String, Object>> testDeliveryCompanies() {
        Map<String, Object> response = new HashMap<>();
        try {
            long count = deliveryCompanyService.getDeliveryCompaniesCount();
            List<DeliveryCompanyDTO> companies = deliveryCompanyService.getAllDeliveryCompanies();
            
            response.put("success", true);
            response.put("count", count);
            response.put("companiesCount", companies.size());
            response.put("message", "Delivery companies system is working correctly");
            
            if (companies.size() > 0) {
                response.put("firstCompany", companies.get(0));
            }
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("error", e.getMessage());
            response.put("message", "Error in delivery companies system");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
}
