package com.amrane.site_backend.controller;

import com.amrane.site_backend.dto.ClientServiceDTO;
import com.amrane.site_backend.service.ClientServiceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/client-service")
@CrossOrigin(origins = "*")
@Tag(name = "Client Service Management", description = "Operations pertaining to client service information")
public class ClientServiceController {
    
    @Autowired
    private ClientServiceService clientServiceService;
    
    @Operation(summary = "Get all client services", description = "Returns a list of all client services")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved client services"),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping
    public ResponseEntity<List<ClientServiceDTO>> getAllClientServices() {
        try {
            List<ClientServiceDTO> clientServices = clientServiceService.getAllClientServices();
            return ResponseEntity.ok(clientServices);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get active client service", description = "Returns the active client service information")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved active client service"),
        @ApiResponse(responseCode = "404", description = "No active client service found"),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/active")
    public ResponseEntity<ClientServiceDTO> getActiveClientService() {
        try {
            Optional<ClientServiceDTO> clientService = clientServiceService.getActiveClientService();
            return clientService.map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get client service by ID", description = "Returns a specific client service by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved client service"),
        @ApiResponse(responseCode = "404", description = "Client service not found"),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/{id}")
    public ResponseEntity<ClientServiceDTO> getClientServiceById(
            @Parameter(description = "ID of the client service to retrieve") @PathVariable Long id) {
        try {
            Optional<ClientServiceDTO> clientService = clientServiceService.getClientServiceById(id);
            return clientService.map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get client service by company name", description = "Returns a client service by company name")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved client service"),
        @ApiResponse(responseCode = "404", description = "Client service not found"),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/company/{companyName}")
    public ResponseEntity<ClientServiceDTO> getClientServiceByCompanyName(
            @Parameter(description = "Company name to search for") @PathVariable String companyName) {
        try {
            Optional<ClientServiceDTO> clientService = clientServiceService.getClientServiceByCompanyName(companyName);
            return clientService.map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Search client services by company name", description = "Returns client services matching the company name")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved client services"),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/search")
    public ResponseEntity<List<ClientServiceDTO>> searchClientServicesByCompanyName(
            @Parameter(description = "Company name to search for") @RequestParam String companyName) {
        try {
            List<ClientServiceDTO> clientServices = clientServiceService.searchClientServicesByCompanyName(companyName);
            return ResponseEntity.ok(clientServices);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get client services by experience", description = "Returns client services with minimum experience years")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved client services"),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/experience/{experienceYears}")
    public ResponseEntity<List<ClientServiceDTO>> getClientServicesByExperience(
            @Parameter(description = "Minimum experience years") @PathVariable Integer experienceYears) {
        try {
            List<ClientServiceDTO> clientServices = clientServiceService.getClientServicesByExperience(experienceYears);
            return ResponseEntity.ok(clientServices);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Create a new client service", description = "Creates a new client service with the provided information")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Client service created successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid input data"),
        @ApiResponse(responseCode = "409", description = "Client service already exists"),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @PostMapping
    public ResponseEntity<?> createClientService(@Valid @RequestBody ClientServiceDTO clientServiceDTO) {
        try {
            ClientServiceDTO createdClientService = clientServiceService.createClientService(clientServiceDTO);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdClientService);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.CONFLICT).body(error);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Update a client service", description = "Updates an existing client service with the provided information")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Client service updated successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid input data"),
        @ApiResponse(responseCode = "404", description = "Client service not found"),
        @ApiResponse(responseCode = "409", description = "Conflict with existing data"),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @PutMapping("/{id}")
    public ResponseEntity<?> updateClientService(
            @Parameter(description = "ID of the client service to update") @PathVariable Long id,
            @Valid @RequestBody ClientServiceDTO clientServiceDTO) {
        try {
            ClientServiceDTO updatedClientService = clientServiceService.updateClientService(id, clientServiceDTO);
            return ResponseEntity.ok(updatedClientService);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Delete a client service", description = "Deletes a client service by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Client service deleted successfully"),
        @ApiResponse(responseCode = "404", description = "Client service not found"),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteClientService(
            @Parameter(description = "ID of the client service to delete") @PathVariable Long id) {
        try {
            clientServiceService.deleteClientService(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Deactivate a client service", description = "Deactivates a client service by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Client service deactivated successfully"),
        @ApiResponse(responseCode = "404", description = "Client service not found"),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @PutMapping("/{id}/deactivate")
    public ResponseEntity<?> deactivateClientService(
            @Parameter(description = "ID of the client service to deactivate") @PathVariable Long id) {
        try {
            ClientServiceDTO deactivatedClientService = clientServiceService.deactivateClientService(id);
            return ResponseEntity.ok(deactivatedClientService);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Activate a client service", description = "Activates a client service by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Client service activated successfully"),
        @ApiResponse(responseCode = "404", description = "Client service not found"),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @PutMapping("/{id}/activate")
    public ResponseEntity<?> activateClientService(
            @Parameter(description = "ID of the client service to activate") @PathVariable Long id) {
        try {
            ClientServiceDTO activatedClientService = clientServiceService.activateClientService(id);
            return ResponseEntity.ok(activatedClientService);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
