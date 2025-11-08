package com.amrane.site_backend.controller;

import com.amrane.site_backend.entity.OrderItem;
import com.amrane.site_backend.service.OrderItemService;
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
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/order-items")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001"})
@Tag(name = "Order Item Management", description = "Operations pertaining to order items in the furniture store")
public class OrderItemController {
    
    @Autowired
    private OrderItemService orderItemService;
    
    @Operation(summary = "Get all order items", description = "Retrieves all order items")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved order items",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = OrderItem.class))),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping
    public ResponseEntity<List<OrderItem>> getAllOrderItems() {
        try {
            List<OrderItem> orderItems = orderItemService.getAllOrderItems();
            return ResponseEntity.ok(orderItems);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get order item by ID", description = "Retrieves a specific order item by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved the order item",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = OrderItem.class))),
        @ApiResponse(responseCode = "404", description = "Order item not found")
    })
    @GetMapping("/{id}")
    public ResponseEntity<OrderItem> getOrderItemById(
            @Parameter(description = "ID of the order item to retrieve") @PathVariable Long id) {
        Optional<OrderItem> orderItem = orderItemService.getOrderItemById(id);
        return orderItem.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @Operation(summary = "Get items by order ID", description = "Retrieves all items for a specific order")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved order items",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = OrderItem.class))),
        @ApiResponse(responseCode = "404", description = "Order not found")
    })
    @GetMapping("/order/{orderId}")
    public ResponseEntity<List<OrderItem>> getItemsByOrderId(
            @Parameter(description = "ID of the order") @PathVariable Long orderId) {
        try {
            List<OrderItem> orderItems = orderItemService.getItemsByOrderId(orderId);
            return ResponseEntity.ok(orderItems);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get items by order ID with details", description = "Retrieves all items for a specific order with full product details")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved order items with details",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = OrderItem.class))),
        @ApiResponse(responseCode = "404", description = "Order not found")
    })
    @GetMapping("/order/{orderId}/with-details")
    public ResponseEntity<List<OrderItem>> getItemsByOrderIdWithDetails(
            @Parameter(description = "ID of the order") @PathVariable Long orderId) {
        try {
            List<OrderItem> orderItems = orderItemService.getItemsByOrderIdWithDetails(orderId);
            return ResponseEntity.ok(orderItems);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get items by product ID", description = "Retrieves all order items for a specific product")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved order items",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = OrderItem.class))),
        @ApiResponse(responseCode = "404", description = "Product not found")
    })
    @GetMapping("/product/{productId}")
    public ResponseEntity<List<OrderItem>> getItemsByProductId(
            @Parameter(description = "ID of the product") @PathVariable Long productId) {
        try {
            List<OrderItem> orderItems = orderItemService.getItemsByProductId(productId);
            return ResponseEntity.ok(orderItems);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Create a new order item", description = "Creates a new order item in the system")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Order item successfully created",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = OrderItem.class))),
        @ApiResponse(responseCode = "400", description = "Invalid input data")
    })
    @PostMapping
    public ResponseEntity<?> createOrderItem(
            @Parameter(description = "Order item data to create", required = true) 
            @Valid @RequestBody OrderItem orderItem) {
        try {
            OrderItem createdOrderItem = orderItemService.createOrderItem(orderItem);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdOrderItem);
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Update an existing order item", description = "Updates an existing order item by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Order item successfully updated",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = OrderItem.class))),
        @ApiResponse(responseCode = "404", description = "Order item not found"),
        @ApiResponse(responseCode = "400", description = "Invalid input data")
    })
    @PutMapping("/{id}")
    public ResponseEntity<?> updateOrderItem(
            @Parameter(description = "ID of the order item to update") @PathVariable Long id,
            @Parameter(description = "Updated order item data", required = true) 
            @Valid @RequestBody OrderItem orderItemDetails) {
        try {
            OrderItem updatedOrderItem = orderItemService.updateOrderItem(id, orderItemDetails);
            return ResponseEntity.ok(updatedOrderItem);
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Update quantity of an order item", description = "Updates the quantity of a specific order item")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Order item quantity successfully updated",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = OrderItem.class))),
        @ApiResponse(responseCode = "404", description = "Order item not found")
    })
    @PutMapping("/{id}/quantity")
    public ResponseEntity<?> updateQuantity(
            @Parameter(description = "ID of the order item") @PathVariable Long id,
            @Parameter(description = "New quantity") @RequestParam Integer quantity) {
        try {
            OrderItem updatedOrderItem = orderItemService.updateQuantity(id, quantity);
            return ResponseEntity.ok(updatedOrderItem);
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Update unit price of an order item", description = "Updates the unit price of a specific order item")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Order item unit price successfully updated",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = OrderItem.class))),
        @ApiResponse(responseCode = "404", description = "Order item not found")
    })
    @PutMapping("/{id}/unit-price")
    public ResponseEntity<?> updateUnitPrice(
            @Parameter(description = "ID of the order item") @PathVariable Long id,
            @Parameter(description = "New unit price") @RequestParam BigDecimal unitPrice) {
        try {
            OrderItem updatedOrderItem = orderItemService.updateUnitPrice(id, unitPrice);
            return ResponseEntity.ok(updatedOrderItem);
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Delete an order item", description = "Deletes an existing order item by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Order item successfully deleted"),
        @ApiResponse(responseCode = "404", description = "Order item not found")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteOrderItem(
            @Parameter(description = "ID of the order item to delete") @PathVariable Long id) {
        try {
            orderItemService.deleteOrderItem(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Delete all items from an order", description = "Deletes all items from a specific order")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "All items successfully removed from order"),
        @ApiResponse(responseCode = "404", description = "Order not found")
    })
    @DeleteMapping("/order/{orderId}/all")
    public ResponseEntity<?> deleteAllItemsFromOrder(
            @Parameter(description = "ID of the order") @PathVariable Long orderId) {
        try {
            orderItemService.deleteAllItemsFromOrder(orderId);
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Delete a specific product from an order", description = "Deletes a specific product from an order")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Product successfully removed from order"),
        @ApiResponse(responseCode = "404", description = "Order or product not found")
    })
    @DeleteMapping("/order/{orderId}/product/{productId}")
    public ResponseEntity<?> deleteProductFromOrder(
            @Parameter(description = "ID of the order") @PathVariable Long orderId,
            @Parameter(description = "ID of the product") @PathVariable Long productId) {
        try {
            orderItemService.deleteProductFromOrder(orderId, productId);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Check if product is in order", description = "Checks if a specific product is in an order")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully checked relationship")
    })
    @GetMapping("/order/{orderId}/product/{productId}/exists")
    public ResponseEntity<Map<String, Object>> isProductInOrder(
            @Parameter(description = "ID of the order") @PathVariable Long orderId,
            @Parameter(description = "ID of the product") @PathVariable Long productId) {
        try {
            boolean exists = orderItemService.isProductInOrder(orderId, productId);
            Map<String, Object> response = new HashMap<>();
            response.put("orderId", orderId);
            response.put("productId", productId);
            response.put("exists", exists);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Get item count in order", description = "Gets the number of items in a specific order")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved item count")
    })
    @GetMapping("/order/{orderId}/count")
    public ResponseEntity<Map<String, Object>> getItemCountInOrder(
            @Parameter(description = "ID of the order") @PathVariable Long orderId) {
        try {
            long count = orderItemService.getItemCountInOrder(orderId);
            Map<String, Object> response = new HashMap<>();
            response.put("orderId", orderId);
            response.put("itemCount", count);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Get total quantity for product", description = "Gets the total quantity of a product across all orders")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved total quantity")
    })
    @GetMapping("/product/{productId}/total-quantity")
    public ResponseEntity<Map<String, Object>> getTotalQuantityForProduct(
            @Parameter(description = "ID of the product") @PathVariable Long productId) {
        try {
            long totalQuantity = orderItemService.getTotalQuantityForProduct(productId);
            Map<String, Object> response = new HashMap<>();
            response.put("productId", productId);
            response.put("totalQuantity", totalQuantity);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Get total value for order", description = "Gets the total value of all items in a specific order")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved total value")
    })
    @GetMapping("/order/{orderId}/total-value")
    public ResponseEntity<Map<String, Object>> getTotalValueForOrder(
            @Parameter(description = "ID of the order") @PathVariable Long orderId) {
        try {
            BigDecimal totalValue = orderItemService.getTotalValueForOrder(orderId);
            Map<String, Object> response = new HashMap<>();
            response.put("orderId", orderId);
            response.put("totalValue", totalValue);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @Operation(summary = "Get top selling products", description = "Gets the top selling products based on quantity sold in confirmed orders")
    @GetMapping("/top-selling")
    @Transactional(readOnly = true)
    public ResponseEntity<List<Map<String, Object>>> getTopSellingProducts(
            @RequestParam(defaultValue = "4") int limit) {
        List<Map<String, Object>> topProducts = orderItemService.getTopSellingProducts(limit);
        return ResponseEntity.ok(topProducts);
    }
    
    @Operation(summary = "Get top selling packs", description = "Gets the top selling packs based on quantity sold in confirmed orders")
    @GetMapping("/top-selling-packs")
    @Transactional(readOnly = true)
    public ResponseEntity<List<Map<String, Object>>> getTopSellingPacks(
            @RequestParam(defaultValue = "4") int limit) {
        List<Map<String, Object>> topPacks = orderItemService.getTopSellingPacks(limit);
        return ResponseEntity.ok(topPacks);
    }
    
    @Operation(summary = "Get total value for product", description = "Gets the total value of a product across all orders")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved total value")
    })
    @GetMapping("/product/{productId}/total-value")
    public ResponseEntity<Map<String, Object>> getTotalValueForProduct(
            @Parameter(description = "ID of the product") @PathVariable Long productId) {
        try {
            BigDecimal totalValue = orderItemService.getTotalValueForProduct(productId);
            Map<String, Object> response = new HashMap<>();
            response.put("productId", productId);
            response.put("totalValue", totalValue);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}
