package com.amrane.site_backend.controller;

import com.amrane.site_backend.dto.DeliveryPriceDTO;
import com.amrane.site_backend.entity.DeliveryPrice;
import com.amrane.site_backend.entity.Region;
import com.amrane.site_backend.service.DeliveryPriceService;
import com.amrane.site_backend.service.MappingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/delivery-prices")
@CrossOrigin(origins = "*")
@Tag(name = "Delivery Price Management", description = "Operations pertaining to delivery prices in the furniture store")
public class DeliveryPriceController {
    
    @Autowired
    private DeliveryPriceService deliveryPriceService;
    
    @Autowired
    private MappingService mappingService;
    
    @Operation(summary = "Create delivery price for product and wilaya", 
               description = "Creates a new delivery price for a specific product and wilaya")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Delivery price created successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid input or delivery price already exists"),
        @ApiResponse(responseCode = "404", description = "Product or Wilaya not found")
    })
    @PostMapping("/product/{productId}/wilaya/{wilayaId}")
    public ResponseEntity<?> createDeliveryPriceForProductAndWilaya(
            @Parameter(description = "Product ID") @PathVariable Long productId,
            @Parameter(description = "Wilaya ID") @PathVariable Long wilayaId,
            @Parameter(description = "Delivery price") @RequestParam BigDecimal price,
            @Parameter(description = "Estimation minimum days") @RequestParam(required = false) Integer estimationMinDays,
            @Parameter(description = "Estimation maximum days") @RequestParam(required = false) Integer estimationMaxDays) {
        try {
            DeliveryPrice deliveryPrice;
            if (estimationMinDays != null && estimationMaxDays != null) {
                deliveryPrice = deliveryPriceService.createDeliveryPriceForProductAndWilaya(productId, wilayaId, price, estimationMinDays, estimationMaxDays);
            } else {
                deliveryPrice = deliveryPriceService.createDeliveryPriceForProductAndWilaya(productId, wilayaId, price);
            }
            DeliveryPriceDTO dto = mappingService.toDeliveryPriceDTO(deliveryPrice);
            return ResponseEntity.status(HttpStatus.CREATED).body(dto);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Create delivery price for product and region", 
               description = "Creates a new delivery price for a specific product and region")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Delivery price created successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid input or delivery price already exists"),
        @ApiResponse(responseCode = "404", description = "Product not found")
    })
    @PostMapping("/product/{productId}/region/{region}")
    public ResponseEntity<?> createDeliveryPriceForProductAndRegion(
            @Parameter(description = "Product ID") @PathVariable Long productId,
            @Parameter(description = "Region") @PathVariable Region region,
            @Parameter(description = "Delivery price") @RequestParam BigDecimal price,
            @Parameter(description = "Estimation minimum days") @RequestParam(required = false) Integer estimationMinDays,
            @Parameter(description = "Estimation maximum days") @RequestParam(required = false) Integer estimationMaxDays) {
        try {
            DeliveryPrice deliveryPrice;
            if (estimationMinDays != null && estimationMaxDays != null) {
                deliveryPrice = deliveryPriceService.createDeliveryPriceForProductAndRegion(productId, region, price, estimationMinDays, estimationMaxDays);
            } else {
                deliveryPrice = deliveryPriceService.createDeliveryPriceForProductAndRegion(productId, region, price);
            }
            DeliveryPriceDTO dto = mappingService.toDeliveryPriceDTO(deliveryPrice);
            return ResponseEntity.status(HttpStatus.CREATED).body(dto);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Create delivery price for pack and wilaya", 
               description = "Creates a new delivery price for a specific pack and wilaya")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Delivery price created successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid input or delivery price already exists"),
        @ApiResponse(responseCode = "404", description = "Pack or Wilaya not found")
    })
    @PostMapping("/pack/{packId}/wilaya/{wilayaId}")
    public ResponseEntity<?> createDeliveryPriceForPackAndWilaya(
            @Parameter(description = "Pack ID") @PathVariable Long packId,
            @Parameter(description = "Wilaya ID") @PathVariable Long wilayaId,
            @Parameter(description = "Delivery price") @RequestParam BigDecimal price,
            @Parameter(description = "Estimation minimum days") @RequestParam(required = false) Integer estimationMinDays,
            @Parameter(description = "Estimation maximum days") @RequestParam(required = false) Integer estimationMaxDays) {
        try {
            DeliveryPrice deliveryPrice;
            if (estimationMinDays != null && estimationMaxDays != null) {
                deliveryPrice = deliveryPriceService.createDeliveryPriceForPackAndWilaya(packId, wilayaId, price, estimationMinDays, estimationMaxDays);
            } else {
                deliveryPrice = deliveryPriceService.createDeliveryPriceForPackAndWilaya(packId, wilayaId, price);
            }
            DeliveryPriceDTO dto = mappingService.toDeliveryPriceDTO(deliveryPrice);
            return ResponseEntity.status(HttpStatus.CREATED).body(dto);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Create delivery price for pack and region", 
               description = "Creates a new delivery price for a specific pack and region")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Delivery price created successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid input or delivery price already exists"),
        @ApiResponse(responseCode = "404", description = "Pack not found")
    })
    @PostMapping("/pack/{packId}/region/{region}")
    public ResponseEntity<?> createDeliveryPriceForPackAndRegion(
            @Parameter(description = "Pack ID") @PathVariable Long packId,
            @Parameter(description = "Region") @PathVariable Region region,
            @Parameter(description = "Delivery price") @RequestParam BigDecimal price,
            @Parameter(description = "Estimation minimum days") @RequestParam(required = false) Integer estimationMinDays,
            @Parameter(description = "Estimation maximum days") @RequestParam(required = false) Integer estimationMaxDays) {
        try {
            DeliveryPrice deliveryPrice;
            if (estimationMinDays != null && estimationMaxDays != null) {
                deliveryPrice = deliveryPriceService.createDeliveryPriceForPackAndRegion(packId, region, price, estimationMinDays, estimationMaxDays);
            } else {
                deliveryPrice = deliveryPriceService.createDeliveryPriceForPackAndRegion(packId, region, price);
            }
            DeliveryPriceDTO dto = mappingService.toDeliveryPriceDTO(deliveryPrice);
            return ResponseEntity.status(HttpStatus.CREATED).body(dto);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Get delivery price for product and wilaya", 
               description = "Retrieves delivery price for a specific product and wilaya")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Delivery price found"),
        @ApiResponse(responseCode = "404", description = "Delivery price not found")
    })
    @GetMapping("/product/{productId}/wilaya/{wilayaId}")
    public ResponseEntity<?> getDeliveryPriceForProductAndWilaya(
            @Parameter(description = "Product ID") @PathVariable Long productId,
            @Parameter(description = "Wilaya ID") @PathVariable Long wilayaId) {
        try {
            Optional<DeliveryPrice> deliveryPrice = deliveryPriceService.getDeliveryPriceForProductAndWilaya(productId, wilayaId);
            if (deliveryPrice.isPresent()) {
                DeliveryPriceDTO dto = mappingService.toDeliveryPriceDTO(deliveryPrice.get());
                return ResponseEntity.ok(dto);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Get delivery price for product and region", 
               description = "Retrieves delivery price for a specific product and region")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Delivery price found"),
        @ApiResponse(responseCode = "404", description = "Delivery price not found")
    })
    @GetMapping("/product/{productId}/region/{region}")
    public ResponseEntity<?> getDeliveryPriceForProductAndRegion(
            @Parameter(description = "Product ID") @PathVariable Long productId,
            @Parameter(description = "Region") @PathVariable Region region) {
        try {
            Optional<DeliveryPrice> deliveryPrice = deliveryPriceService.getDeliveryPriceForProductAndRegion(productId, region);
            if (deliveryPrice.isPresent()) {
                DeliveryPriceDTO dto = mappingService.toDeliveryPriceDTO(deliveryPrice.get());
                return ResponseEntity.ok(dto);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Get delivery price for pack and wilaya", 
               description = "Retrieves delivery price for a specific pack and wilaya")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Delivery price found"),
        @ApiResponse(responseCode = "404", description = "Delivery price not found")
    })
    @GetMapping("/pack/{packId}/wilaya/{wilayaId}")
    public ResponseEntity<?> getDeliveryPriceForPackAndWilaya(
            @Parameter(description = "Pack ID") @PathVariable Long packId,
            @Parameter(description = "Wilaya ID") @PathVariable Long wilayaId) {
        try {
            Optional<DeliveryPrice> deliveryPrice = deliveryPriceService.getDeliveryPriceForPackAndWilaya(packId, wilayaId);
            if (deliveryPrice.isPresent()) {
                DeliveryPriceDTO dto = mappingService.toDeliveryPriceDTO(deliveryPrice.get());
                return ResponseEntity.ok(dto);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Get delivery price for pack and region", 
               description = "Retrieves delivery price for a specific pack and region")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Delivery price found"),
        @ApiResponse(responseCode = "404", description = "Delivery price not found")
    })
    @GetMapping("/pack/{packId}/region/{region}")
    public ResponseEntity<?> getDeliveryPriceForPackAndRegion(
            @Parameter(description = "Pack ID") @PathVariable Long packId,
            @Parameter(description = "Region") @PathVariable Region region) {
        try {
            Optional<DeliveryPrice> deliveryPrice = deliveryPriceService.getDeliveryPriceForPackAndRegion(packId, region);
            if (deliveryPrice.isPresent()) {
                DeliveryPriceDTO dto = mappingService.toDeliveryPriceDTO(deliveryPrice.get());
                return ResponseEntity.ok(dto);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Get all delivery prices for a product", 
               description = "Retrieves all delivery prices for a specific product")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Delivery prices found"),
        @ApiResponse(responseCode = "404", description = "Product not found")
    })
    @GetMapping("/product/{productId}")
    public ResponseEntity<?> getDeliveryPricesForProduct(
            @Parameter(description = "Product ID") @PathVariable Long productId) {
        try {
            List<DeliveryPrice> deliveryPrices = deliveryPriceService.getDeliveryPricesForProduct(productId);
            List<DeliveryPriceDTO> dtos = deliveryPrices.stream()
                    .map(mappingService::toDeliveryPriceDTO)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(dtos);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Get all delivery prices for a product with pagination", 
               description = "Retrieves all delivery prices for a specific product with pagination support")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Delivery prices found"),
        @ApiResponse(responseCode = "404", description = "Product not found")
    })
    @GetMapping("/product/{productId}/paginated")
    public ResponseEntity<?> getDeliveryPricesForProductPaginated(
            @Parameter(description = "Product ID") @PathVariable Long productId,
            @Parameter(description = "Page number (0-based)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Number of items per page") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "Field to sort by") @RequestParam(defaultValue = "id") String sortBy,
            @Parameter(description = "Sort direction (asc/desc)") @RequestParam(defaultValue = "asc") String sortDir) {
        try {
            Pageable pageable = PageRequest.of(page, size, 
                sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending());
            
            Page<DeliveryPrice> deliveryPricePage = deliveryPriceService.getDeliveryPricesForProduct(productId, pageable);
            
            Page<DeliveryPriceDTO> dtoPage = deliveryPricePage.map(mappingService::toDeliveryPriceDTO);
            
            return ResponseEntity.ok(dtoPage);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Get all delivery prices for a pack", 
               description = "Retrieves all delivery prices for a specific pack")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Delivery prices found"),
        @ApiResponse(responseCode = "404", description = "Pack not found")
    })
    @GetMapping("/pack/{packId}")
    public ResponseEntity<?> getDeliveryPricesForPack(
            @Parameter(description = "Pack ID") @PathVariable Long packId) {
        try {
            List<DeliveryPrice> deliveryPrices = deliveryPriceService.getDeliveryPricesForPack(packId);
            List<DeliveryPriceDTO> dtos = deliveryPrices.stream()
                    .map(mappingService::toDeliveryPriceDTO)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(dtos);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Get all delivery prices for a pack with pagination", 
               description = "Retrieves all delivery prices for a specific pack with pagination support")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Delivery prices found"),
        @ApiResponse(responseCode = "404", description = "Pack not found")
    })
    @GetMapping("/pack/{packId}/paginated")
    public ResponseEntity<?> getDeliveryPricesForPackPaginated(
            @Parameter(description = "Pack ID") @PathVariable Long packId,
            @Parameter(description = "Page number (0-based)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Number of items per page") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "Field to sort by") @RequestParam(defaultValue = "id") String sortBy,
            @Parameter(description = "Sort direction (asc/desc)") @RequestParam(defaultValue = "desc") String sortDir) {
        try {
            Pageable pageable = PageRequest.of(page, size, 
                sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending());
            
            Page<DeliveryPrice> deliveryPricePage = deliveryPriceService.getDeliveryPricesForPack(packId, pageable);
            
            Page<DeliveryPriceDTO> dtoPage = deliveryPricePage.map(mappingService::toDeliveryPriceDTO);
            
            return ResponseEntity.ok(dtoPage);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Get all delivery prices for a wilaya", 
               description = "Retrieves all delivery prices for a specific wilaya")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Delivery prices found"),
        @ApiResponse(responseCode = "404", description = "Wilaya not found")
    })
    @GetMapping("/wilaya/{wilayaId}")
    public ResponseEntity<?> getDeliveryPricesForWilaya(
            @Parameter(description = "Wilaya ID") @PathVariable Long wilayaId) {
        try {
            List<DeliveryPrice> deliveryPrices = deliveryPriceService.getDeliveryPricesForWilaya(wilayaId);
            List<DeliveryPriceDTO> dtos = deliveryPrices.stream()
                    .map(mappingService::toDeliveryPriceDTO)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(dtos);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Get all delivery prices for a region", 
               description = "Retrieves all delivery prices for a specific region")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Delivery prices found")
    })
    @GetMapping("/region/{region}")
    public ResponseEntity<?> getDeliveryPricesForRegion(
            @Parameter(description = "Region") @PathVariable Region region) {
        List<DeliveryPrice> deliveryPrices = deliveryPriceService.getDeliveryPricesForRegion(region);
        List<DeliveryPriceDTO> dtos = deliveryPrices.stream()
                .map(mappingService::toDeliveryPriceDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }
    
    @Operation(summary = "Get all active delivery prices", 
               description = "Retrieves all active delivery prices with pagination")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Delivery prices found")
    })
    @GetMapping("/active")
    public ResponseEntity<Page<DeliveryPriceDTO>> getAllActiveDeliveryPrices(
            @Parameter(description = "Page number (0-based)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Number of items per page") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "Field to sort by") @RequestParam(defaultValue = "id") String sortBy,
            @Parameter(description = "Sort direction (asc/desc)") @RequestParam(defaultValue = "desc") String sortDir) {
        try {
            Sort sort = sortDir.equalsIgnoreCase("desc") ? 
                       Sort.by(sortBy).descending() : 
                       Sort.by(sortBy).ascending();
            
            Pageable pageable = PageRequest.of(page, size, sort);
            Page<DeliveryPrice> deliveryPrices = deliveryPriceService.getAllActiveDeliveryPrices(pageable);
            Page<DeliveryPriceDTO> dtos = deliveryPrices.map(mappingService::toDeliveryPriceDTO);
            
            return ResponseEntity.ok(dtos);
        } catch (Exception e) {
            System.err.println("Error getting active delivery prices: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Update delivery price", 
               description = "Updates the price of a specific delivery price")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Delivery price updated successfully"),
        @ApiResponse(responseCode = "404", description = "Delivery price not found")
    })
    @PutMapping("/{id}")
    public ResponseEntity<?> updateDeliveryPrice(
            @Parameter(description = "Delivery price ID") @PathVariable Long id,
            @Parameter(description = "New price") @RequestParam BigDecimal price,
            @Parameter(description = "Estimation minimum days") @RequestParam(required = false) Integer estimationMinDays,
            @Parameter(description = "Estimation maximum days") @RequestParam(required = false) Integer estimationMaxDays) {
        try {
            DeliveryPrice deliveryPrice;
            if (estimationMinDays != null || estimationMaxDays != null) {
                deliveryPrice = deliveryPriceService.updateDeliveryPriceWithEstimation(id, price, estimationMinDays, estimationMaxDays);
            } else {
                deliveryPrice = deliveryPriceService.updateDeliveryPrice(id, price);
            }
            DeliveryPriceDTO dto = mappingService.toDeliveryPriceDTO(deliveryPrice);
            return ResponseEntity.ok(dto);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Deactivate delivery price", 
               description = "Deactivates a specific delivery price")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Delivery price deactivated successfully"),
        @ApiResponse(responseCode = "404", description = "Delivery price not found")
    })
    @PutMapping("/{id}/deactivate")
    public ResponseEntity<?> deactivateDeliveryPrice(
            @Parameter(description = "Delivery price ID") @PathVariable Long id) {
        try {
            deliveryPriceService.deactivateDeliveryPrice(id);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Delivery price deactivated successfully");
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Activate delivery price", 
               description = "Activates a specific delivery price")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Delivery price activated successfully"),
        @ApiResponse(responseCode = "404", description = "Delivery price not found")
    })
    @PutMapping("/{id}/activate")
    public ResponseEntity<?> activateDeliveryPrice(
            @Parameter(description = "Delivery price ID") @PathVariable Long id) {
        try {
            deliveryPriceService.activateDeliveryPrice(id);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Delivery price activated successfully");
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Delete delivery price", 
               description = "Deletes a specific delivery price")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Delivery price deleted successfully"),
        @ApiResponse(responseCode = "404", description = "Delivery price not found")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteDeliveryPrice(
            @Parameter(description = "Delivery price ID") @PathVariable Long id) {
        try {
            deliveryPriceService.deleteDeliveryPrice(id);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Delivery price deleted successfully");
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Get delivery price by ID", 
               description = "Retrieves a specific delivery price by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Delivery price found"),
        @ApiResponse(responseCode = "404", description = "Delivery price not found")
    })
    @GetMapping("/{id}")
    public ResponseEntity<?> getDeliveryPriceById(
            @Parameter(description = "Delivery price ID") @PathVariable Long id) {
        Optional<DeliveryPrice> deliveryPrice = deliveryPriceService.getDeliveryPriceById(id);
        if (deliveryPrice.isPresent()) {
            DeliveryPriceDTO dto = mappingService.toDeliveryPriceDTO(deliveryPrice.get());
            return ResponseEntity.ok(dto);
        } else {
            return ResponseEntity.notFound().build();
        }
    }
    
    @Operation(summary = "Calculate delivery cost for products and wilaya", 
               description = "Calculates total delivery cost for a list of products in a specific wilaya")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Delivery cost calculated successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid input")
    })
    @PostMapping("/calculate")
    public ResponseEntity<?> calculateDeliveryCost(
            @Parameter(description = "Wilaya code") @RequestParam String wilayaCode,
            @Parameter(description = "Product IDs") @RequestParam List<Long> productIds,
            @Parameter(description = "Pack IDs") @RequestParam(required = false) List<Long> packIds) {
        try {
            BigDecimal totalCost = deliveryPriceService.calculateDeliveryCostForProductsAndWilaya(
                    wilayaCode, productIds, packIds != null ? packIds : List.of());
            
            Map<String, Object> response = new HashMap<>();
            response.put("wilayaCode", wilayaCode);
            response.put("productIds", productIds);
            response.put("packIds", packIds);
            response.put("totalDeliveryCost", totalCost);
            
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Calculate delivery cost for products and wilaya (POST with body)", 
               description = "Calculates total delivery cost for a list of products in a specific wilaya using POST body")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Delivery cost calculated successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid input")
    })
    @PostMapping("/calculate-body")
    public ResponseEntity<?> calculateDeliveryCostWithBody(
            @Parameter(description = "Delivery calculation request") @RequestBody Map<String, Object> request) {
        try {
            System.out.println("DeliveryPriceController: Received request: " + request);
            
            String wilayaCode = (String) request.get("wilayaCode");
            if (wilayaCode == null || wilayaCode.trim().isEmpty()) {
                throw new IllegalArgumentException("Wilaya code is required");
            }
            
            // Handle productIds - convert from List<Number> to List<Long>
            List<Long> productIds = new ArrayList<>();
            Object productIdsObj = request.get("productIds");
            if (productIdsObj != null) {
                if (productIdsObj instanceof List) {
                    @SuppressWarnings("unchecked")
                    List<Object> productIdsList = (List<Object>) productIdsObj;
                    for (Object id : productIdsList) {
                        if (id instanceof Number) {
                            productIds.add(((Number) id).longValue());
                        } else if (id instanceof String) {
                            productIds.add(Long.parseLong((String) id));
                        }
                    }
                }
            }
            
            // Handle packIds - convert from List<Number> to List<Long>
            List<Long> packIds = new ArrayList<>();
            Object packIdsObj = request.get("packIds");
            if (packIdsObj != null) {
                if (packIdsObj instanceof List) {
                    @SuppressWarnings("unchecked")
                    List<Object> packIdsList = (List<Object>) packIdsObj;
                    for (Object id : packIdsList) {
                        if (id instanceof Number) {
                            packIds.add(((Number) id).longValue());
                        } else if (id instanceof String) {
                            packIds.add(Long.parseLong((String) id));
                        }
                    }
                }
            }
            
            System.out.println("DeliveryPriceController: Processed - wilayaCode: " + wilayaCode + 
                             ", productIds: " + productIds + ", packIds: " + packIds);
            
            com.amrane.site_backend.dto.DeliveryCalculationResponseDTO result = 
                    deliveryPriceService.calculateDeliveryCostWithEstimation(wilayaCode, productIds, packIds);
            
            Map<String, Object> response = new HashMap<>();
            response.put("wilayaCode", result.getWilayaCode());
            response.put("productIds", result.getProductIds());
            response.put("packIds", result.getPackIds());
            response.put("totalDeliveryCost", result.getTotalDeliveryCost());
            response.put("estimationMinDays", result.getEstimationMinDays());
            response.put("estimationMaxDays", result.getEstimationMaxDays());
            
            System.out.println("DeliveryPriceController: Returning response: " + response);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            System.err.println("DeliveryPriceController: IllegalArgumentException: " + e.getMessage());
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        } catch (Exception e) {
            System.err.println("DeliveryPriceController: Unexpected error: " + e.getMessage());
            e.printStackTrace();
            Map<String, String> error = new HashMap<>();
            error.put("error", "Internal server error: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
    
    @Operation(summary = "Get products without delivery prices", 
               description = "Retrieves all products that do not have any delivery price configured")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Products found")
    })
    @GetMapping("/products/without-prices")
    public ResponseEntity<?> getProductsWithoutDeliveryPrices() {
        try {
            List<com.amrane.site_backend.entity.Product> products = deliveryPriceService.getProductsWithoutDeliveryPrices();
            
            // Convert to simple DTO with just id and name
            List<Map<String, Object>> productDTOs = products.stream()
                    .map(product -> {
                        Map<String, Object> dto = new HashMap<>();
                        dto.put("id", product.getId());
                        dto.put("name", product.getName());
                        return dto;
                    })
                    .collect(Collectors.toList());
            
            return ResponseEntity.ok(productDTOs);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
    
    @Operation(summary = "Get packs without delivery prices", 
               description = "Retrieves all packs that do not have any delivery price configured")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Packs found")
    })
    @GetMapping("/packs/without-prices")
    public ResponseEntity<?> getPacksWithoutDeliveryPrices() {
        try {
            List<com.amrane.site_backend.entity.Pack> packs = deliveryPriceService.getPacksWithoutDeliveryPrices();
            
            // Convert to simple DTO with just id and name
            List<Map<String, Object>> packDTOs = packs.stream()
                    .map(pack -> {
                        Map<String, Object> dto = new HashMap<>();
                        dto.put("id", pack.getId());
                        dto.put("name", pack.getName());
                        return dto;
                    })
                    .collect(Collectors.toList());
            
            return ResponseEntity.ok(packDTOs);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
    
    @Operation(summary = "Copy delivery prices from product to product", 
               description = "Copies all delivery prices from one product to another")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Delivery prices copied successfully"),
        @ApiResponse(responseCode = "404", description = "Source or target product not found")
    })
    @PostMapping("/copy/product/{sourceProductId}/to/{targetProductId}")
    public ResponseEntity<?> copyDeliveryPricesFromProductToProduct(
            @Parameter(description = "Source Product ID") @PathVariable Long sourceProductId,
            @Parameter(description = "Target Product ID") @PathVariable Long targetProductId) {
        try {
            deliveryPriceService.copyDeliveryPricesFromProductToProduct(sourceProductId, targetProductId);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Delivery prices copied successfully from product " + sourceProductId + " to product " + targetProductId);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Copy delivery prices from pack to pack", 
               description = "Copies all delivery prices from one pack to another")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Delivery prices copied successfully"),
        @ApiResponse(responseCode = "404", description = "Source or target pack not found")
    })
    @PostMapping("/copy/pack/{sourcePackId}/to/{targetPackId}")
    public ResponseEntity<?> copyDeliveryPricesFromPackToPack(
            @Parameter(description = "Source Pack ID") @PathVariable Long sourcePackId,
            @Parameter(description = "Target Pack ID") @PathVariable Long targetPackId) {
        try {
            deliveryPriceService.copyDeliveryPricesFromPackToPack(sourcePackId, targetPackId);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Delivery prices copied successfully from pack " + sourcePackId + " to pack " + targetPackId);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Copy delivery prices from product to pack", 
               description = "Copies all delivery prices from a product to a pack")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Delivery prices copied successfully"),
        @ApiResponse(responseCode = "404", description = "Source product or target pack not found")
    })
    @PostMapping("/copy/product/{sourceProductId}/to/pack/{targetPackId}")
    public ResponseEntity<?> copyDeliveryPricesFromProductToPack(
            @Parameter(description = "Source Product ID") @PathVariable Long sourceProductId,
            @Parameter(description = "Target Pack ID") @PathVariable Long targetPackId) {
        try {
            deliveryPriceService.copyDeliveryPricesFromProductToPack(sourceProductId, targetPackId);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Delivery prices copied successfully from product " + sourceProductId + " to pack " + targetPackId);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Copy delivery prices from pack to product", 
               description = "Copies all delivery prices from a pack to a product")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Delivery prices copied successfully"),
        @ApiResponse(responseCode = "404", description = "Source pack or target product not found")
    })
    @PostMapping("/copy/pack/{sourcePackId}/to/product/{targetProductId}")
    public ResponseEntity<?> copyDeliveryPricesFromPackToProduct(
            @Parameter(description = "Source Pack ID") @PathVariable Long sourcePackId,
            @Parameter(description = "Target Product ID") @PathVariable Long targetProductId) {
        try {
            deliveryPriceService.copyDeliveryPricesFromPackToProduct(sourcePackId, targetProductId);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Delivery prices copied successfully from pack " + sourcePackId + " to product " + targetProductId);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}
