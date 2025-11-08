package com.amrane.site_backend.controller;

import com.amrane.site_backend.dto.OrderDTO;
import com.amrane.site_backend.entity.Order;
import com.amrane.site_backend.entity.OrderItem;
import com.amrane.site_backend.entity.Wilaya;
import com.amrane.site_backend.repository.WilayaRepository;
import com.amrane.site_backend.service.OrderService;
import com.amrane.site_backend.service.OrderMappingService;
import com.amrane.site_backend.service.PdfService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "*")
public class OrderController {
    
    @Autowired
    private OrderService orderService;
    
    @Autowired
    private OrderMappingService orderMappingService;
    
    @Autowired
    private PdfService pdfService;
    
    @Autowired
    private WilayaRepository wilayaRepository;
    
    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<Map<String, Object>> getAllOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Order.OrderStatus status) {
        
        System.out.println("🔍 getAllOrders called with page=" + page + ", size=" + size + ", search=" + search + ", status=" + status);
        
        Pageable pageable = PageRequest.of(page, size);
        Page<Order> orders;
        
        // Use search if provided, otherwise use regular getAllOrders
        if (search != null && !search.trim().isEmpty()) {
            orders = orderService.searchOrders(search.trim(), status, pageable);
            System.out.println("📊 Search found " + orders.getTotalElements() + " orders, " + orders.getContent().size() + " in current page");
        } else if (status != null) {
            orders = orderService.getOrdersByStatus(status, pageable);
            System.out.println("📊 Found " + orders.getTotalElements() + " orders by status, " + orders.getContent().size() + " in current page");
        } else {
            orders = orderService.getAllOrders(pageable);
            System.out.println("📊 Found " + orders.getTotalElements() + " orders, " + orders.getContent().size() + " in current page");
        }
        
        // Convert to simplified format to avoid circular references
        List<Map<String, Object>> orderMaps = orders.getContent().stream()
            .map(this::convertOrderToSimpleMap)
            .collect(java.util.stream.Collectors.toList());
        
        Map<String, Object> response = new HashMap<>();
        response.put("content", orderMaps);
        response.put("pageable", Map.of(
            "pageNumber", orders.getNumber(),
            "pageSize", orders.getSize(),
            "sort", orders.getSort().isSorted() ? orders.getSort().toString() : "unsorted"
        ));
        response.put("totalElements", orders.getTotalElements());
        response.put("totalPages", orders.getTotalPages());
        response.put("first", orders.isFirst());
        response.put("last", orders.isLast());
        response.put("numberOfElements", orders.getNumberOfElements());
        response.put("size", orders.getSize());
        response.put("number", orders.getNumber());
        response.put("empty", orders.isEmpty());
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Order> getOrderById(@PathVariable Long id) {
        Optional<Order> order = orderService.getOrderById(id);
        return order.map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/order-number/{orderNumber}")
    public ResponseEntity<Order> getOrderByOrderNumber(@PathVariable String orderNumber) {
        Optional<Order> order = orderService.getOrderByOrderNumber(orderNumber);
        return order.map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/email/{email}")
    @Transactional(readOnly = true)
    public ResponseEntity<Map<String, Object>> getOrdersByEmail(
            @PathVariable String email,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {
        
        try {
            System.out.println("=== EMAIL SEARCH DEBUG ===");
            System.out.println("Searching for email: " + email);
            System.out.println("Page: " + page + ", Size: " + size);
            
            Pageable pageable = PageRequest.of(page, size);
            Page<Order> orders = orderService.getOrdersByEmail(email, pageable);
            
            System.out.println("Found " + orders.getTotalElements() + " orders");
            System.out.println("=== END EMAIL SEARCH DEBUG ===");
            
            // Convert to simplified response to avoid circular references
            List<Map<String, Object>> orderList = orders.getContent().stream()
                .map(this::convertOrderToSimpleMap)
                .collect(java.util.stream.Collectors.toList());
            
            Map<String, Object> response = new HashMap<>();
            response.put("content", orderList);
            response.put("number", orders.getNumber());
            response.put("size", orders.getSize());
            response.put("totalElements", orders.getTotalElements());
            response.put("totalPages", orders.getTotalPages());
            response.put("first", orders.isFirst());
            response.put("last", orders.isLast());
            response.put("numberOfElements", orders.getNumberOfElements());
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            System.err.println("Error in getOrdersByEmail: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }
    
    @GetMapping("/phone/{phone}")
    @Transactional(readOnly = true)
    public ResponseEntity<Map<String, Object>> getOrdersByPhone(
            @PathVariable String phone,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {
        
        try {
            System.out.println("=== PHONE SEARCH DEBUG ===");
            System.out.println("Searching for phone: " + phone);
            System.out.println("Phone length: " + phone.length());
            System.out.println("Page: " + page + ", Size: " + size);
            
            Pageable pageable = PageRequest.of(page, size);
            Page<Order> orders = orderService.getOrdersByPhone(phone, pageable);
            
            System.out.println("Found " + orders.getTotalElements() + " orders");
            System.out.println("=== END PHONE SEARCH DEBUG ===");
            
            // Convert to simplified response to avoid circular references
            List<Map<String, Object>> orderList = orders.getContent().stream()
                .map(this::convertOrderToSimpleMap)
                .collect(java.util.stream.Collectors.toList());
            
            Map<String, Object> response = new HashMap<>();
            response.put("content", orderList);
            response.put("number", orders.getNumber());
            response.put("size", orders.getSize());
            response.put("totalElements", orders.getTotalElements());
            response.put("totalPages", orders.getTotalPages());
            response.put("first", orders.isFirst());
            response.put("last", orders.isLast());
            response.put("numberOfElements", orders.getNumberOfElements());
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            System.err.println("Error in getOrdersByPhone: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }
    
    @GetMapping("/status/{status}")
    @Transactional(readOnly = true)
    public ResponseEntity<Map<String, Object>> getOrdersByStatus(
            @PathVariable Order.OrderStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        Pageable pageable = PageRequest.of(page, size);
        Page<Order> orders = orderService.getOrdersByStatus(status, pageable);
        
        // Convert to simplified format to avoid circular references
        List<Map<String, Object>> orderMaps = orders.getContent().stream()
            .map(this::convertOrderToSimpleMap)
            .collect(java.util.stream.Collectors.toList());
        
        Map<String, Object> response = new HashMap<>();
        response.put("content", orderMaps);
        response.put("pageable", Map.of(
            "pageNumber", orders.getNumber(),
            "pageSize", orders.getSize(),
            "sort", orders.getSort().isSorted() ? orders.getSort().toString() : "unsorted"
        ));
        response.put("totalElements", orders.getTotalElements());
        response.put("totalPages", orders.getTotalPages());
        response.put("first", orders.isFirst());
        response.put("last", orders.isLast());
        response.put("numberOfElements", orders.getNumberOfElements());
        response.put("size", orders.getSize());
        response.put("number", orders.getNumber());
        response.put("empty", orders.isEmpty());
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/date-range")
    public ResponseEntity<List<Order>> getOrdersByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        
        List<Order> orders = orderService.getOrdersByDateRange(startDate, endDate);
        return ResponseEntity.ok(orders);
    }
    
    @GetMapping("/email/{email}/status/{status}")
    public ResponseEntity<List<Order>> getOrdersByEmailAndStatus(
            @PathVariable String email,
            @PathVariable Order.OrderStatus status) {
        
        List<Order> orders = orderService.getOrdersByEmailAndStatus(email, status);
        return ResponseEntity.ok(orders);
    }
    
    @GetMapping("/count/status/{status}")
    public ResponseEntity<Long> getOrderCountByStatus(@PathVariable Order.OrderStatus status) {
        Long count = orderService.getOrderCountByStatus(status);
        return ResponseEntity.ok(count);
    }
    
    @GetMapping("/statistics/today")
    @Transactional(readOnly = true)
    public ResponseEntity<Map<String, Object>> getTodayOrdersStatistics() {
        Map<String, Object> stats = orderService.getTodayOrdersStatistics();
        return ResponseEntity.ok(stats);
    }
    
    @GetMapping("/statistics/month")
    @Transactional(readOnly = true)
    public ResponseEntity<Map<String, Object>> getMonthOrdersStatistics() {
        Map<String, Object> stats = orderService.getMonthOrdersStatistics();
        return ResponseEntity.ok(stats);
    }
    
    @GetMapping("/statistics/year")
    @Transactional(readOnly = true)
    public ResponseEntity<Map<String, Object>> getYearOrdersStatistics() {
        Map<String, Object> stats = orderService.getYearOrdersStatistics();
        return ResponseEntity.ok(stats);
    }
    
    @GetMapping("/statistics/monthly-sales")
    @Transactional(readOnly = true)
    public ResponseEntity<List<Map<String, Object>>> getMonthlySales(
            @RequestParam(defaultValue = "10") int months) {
        List<Map<String, Object>> monthlySales = orderService.getMonthlySales(months);
        return ResponseEntity.ok(monthlySales);
    }
    
    @GetMapping("/statistics/deliveries-by-region")
    @Transactional(readOnly = true)
    public ResponseEntity<List<Map<String, Object>>> getDeliveriesByRegion() {
        List<Map<String, Object>> deliveriesByRegion = orderService.getDeliveriesByRegion();
        return ResponseEntity.ok(deliveriesByRegion);
    }
    
    @GetMapping("/statistics/weekly-orders")
    @Transactional(readOnly = true)
    public ResponseEntity<List<Map<String, Object>>> getWeeklyOrdersStatistics() {
        List<Map<String, Object>> weeklyOrders = orderService.getWeeklyOrdersStatistics();
        return ResponseEntity.ok(weeklyOrders);
    }
    
    @GetMapping("/statistics/confirmed-by-wilaya")
    @Transactional(readOnly = true)
    public ResponseEntity<List<Map<String, Object>>> getConfirmedOrdersByWilaya() {
        List<Map<String, Object>> ordersByWilaya = orderService.getConfirmedOrdersByWilaya();
        return ResponseEntity.ok(ordersByWilaya);
    }
    
    @PostMapping
    public ResponseEntity<?> createOrder(@Valid @RequestBody OrderDTO orderDTO) {
        try {
            // Convert DTO to Entity
            Order order = orderMappingService.convertToEntity(orderDTO);
            
            // Create order
            Order createdOrder = orderService.createOrder(order);
            
            // Return success response with order details (avoid circular reference)
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Commande créée avec succès");
            response.put("orderNumber", createdOrder.getOrderNumber());
            response.put("orderId", createdOrder.getId());
            response.put("total", createdOrder.getTotal());
            response.put("status", createdOrder.getStatus().name());
            response.put("createdAt", createdOrder.getCreatedAt());
            
            // Add order items without circular reference
            List<Map<String, Object>> items = new ArrayList<>();
            for (OrderItem item : createdOrder.getItems()) {
                Map<String, Object> itemData = new HashMap<>();
                itemData.put("id", item.getId());
                itemData.put("quantity", item.getQuantity());
                itemData.put("unitPrice", item.getUnitPrice());
                itemData.put("totalPrice", item.getTotalPrice());
                itemData.put("selectedColor", item.getSelectedColor());
                
                if (item.getProduct() != null) {
                    itemData.put("productId", item.getProduct().getId());
                    itemData.put("productName", item.getProduct().getName());
                }
                if (item.getPack() != null) {
                    itemData.put("packId", item.getPack().getId());
                    itemData.put("packName", item.getPack().getName());
                }
                
                items.add(itemData);
            }
            response.put("items", items);
            
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (RuntimeException e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Erreur lors de la création de la commande: " + e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Erreur interne du serveur: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }
    
    @PutMapping("/{id}/status")
    @Transactional
    public ResponseEntity<Map<String, Object>> updateOrderStatus(
            @PathVariable Long id,
            @RequestParam Order.OrderStatus status) {
        try {
            Order updatedOrder = orderService.updateOrderStatus(id, status);
            // Convert to simplified format to avoid circular references
            Map<String, Object> orderMap = convertOrderToSimpleMap(updatedOrder);
            return ResponseEntity.ok(orderMap);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @PutMapping("/{id}/delivery-days")
    @Transactional
    public ResponseEntity<Map<String, Object>> updateOrderDeliveryDays(
            @PathVariable Long id,
            @RequestParam @Min(1) @Max(30) Integer deliveryDays) {
        try {
            Order updatedOrder = orderService.updateOrderDeliveryDays(id, deliveryDays);
            // Convert to simplified format to avoid circular references
            Map<String, Object> orderMap = convertOrderToSimpleMap(updatedOrder);
            return ResponseEntity.ok(orderMap);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Order> updateOrder(@PathVariable Long id, @Valid @RequestBody Order orderDetails) {
        try {
            Order updatedOrder = orderService.updateOrder(id, orderDetails);
            return ResponseEntity.ok(updatedOrder);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteOrder(@PathVariable Long id) {
        try {
            orderService.deleteOrder(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @GetMapping("/debug/products")
    public ResponseEntity<?> debugProducts() {
        try {
            // This is a debug endpoint to see what products are available
            return ResponseEntity.ok("Debug endpoint - check console logs for product list");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error: " + e.getMessage());
        }
    }
    
    @GetMapping("/debug/phone-numbers")
    public ResponseEntity<?> debugPhoneNumbers() {
        try {
            System.out.println("=== DEBUG PHONE NUMBERS ===");
            List<Order> allOrders = orderService.getAllOrders();
            System.out.println("Total orders in database: " + allOrders.size());
            for (Order order : allOrders) {
                System.out.println("Order ID: " + order.getId() + 
                                 ", Phone: '" + order.getDeliveryTelephone() + 
                                 "', Email: " + order.getDeliveryEmail());
            }
            System.out.println("=== END DEBUG PHONE NUMBERS ===");
            return ResponseEntity.ok(Map.of("message", "Check console for phone numbers debug info", "count", allOrders.size()));
        } catch (Exception e) {
            System.err.println("Error in debugPhoneNumbers: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", e.getMessage()));
        }
    }
    
    @GetMapping("/debug/test-phone-search/{phone}")
    public ResponseEntity<?> testPhoneSearch(@PathVariable String phone) {
        try {
            System.out.println("=== TEST PHONE SEARCH ===");
            System.out.println("Testing phone search for: " + phone);
            
            // Test the repository method directly
            Pageable pageable = PageRequest.of(0, 5);
            Page<Order> result = orderService.getOrdersByPhone(phone, pageable);
            
            System.out.println("Search result: " + result.getTotalElements() + " orders found");
            for (Order order : result.getContent()) {
                System.out.println("Found order: " + order.getId() + " with phone: " + order.getDeliveryTelephone());
            }
            System.out.println("=== END TEST PHONE SEARCH ===");
            
            return ResponseEntity.ok(Map.of(
                "phone", phone,
                "totalElements", result.getTotalElements(),
                "orders", result.getContent().stream().map(o -> Map.of(
                    "id", o.getId(),
                    "phone", o.getDeliveryTelephone(),
                    "email", o.getDeliveryEmail()
                )).toList()
            ));
        } catch (Exception e) {
            System.err.println("Error in testPhoneSearch: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", e.getMessage()));
        }
    }
    
    private Map<String, Object> convertOrderToSimpleMap(Order order) {
        System.out.println("🔄 Converting order to simple map: " + order.getId());
        
        Map<String, Object> orderMap = new HashMap<>();
        orderMap.put("id", order.getId());
        orderMap.put("orderNumber", order.getOrderNumber());
        orderMap.put("total", order.getTotal());
        orderMap.put("shippingCost", order.getShippingCost());
        orderMap.put("status", order.getStatus().name());
        orderMap.put("createdAt", order.getCreatedAt());
        orderMap.put("updatedAt", order.getUpdatedAt());
        
        // Delivery information
        orderMap.put("deliveryNom", order.getDeliveryNom());
        orderMap.put("deliveryPrenom", order.getDeliveryPrenom());
        orderMap.put("deliveryEmail", order.getDeliveryEmail());
        orderMap.put("deliveryTelephone", order.getDeliveryTelephone());
        orderMap.put("deliveryWilaya", order.getDeliveryWilaya()); // Keep code for backward compatibility
        // Resolve wilaya name from code
        String wilayaName = order.getDeliveryWilaya();
        try {
            Optional<Wilaya> wilayaOpt = wilayaRepository.findByCode(order.getDeliveryWilaya());
            if (wilayaOpt.isPresent()) {
                wilayaName = wilayaOpt.get().getName();
            } else {
                // Try to find by name (in case it's already a name)
                Optional<Wilaya> wilayaByNameOpt = wilayaRepository.findByNameIgnoreCase(order.getDeliveryWilaya());
                if (wilayaByNameOpt.isPresent()) {
                    wilayaName = wilayaByNameOpt.get().getName();
                }
            }
        } catch (Exception e) {
            System.err.println("Error resolving wilaya name for code: " + order.getDeliveryWilaya() + " - " + e.getMessage());
            // Keep original value if resolution fails
        }
        orderMap.put("deliveryWilayaName", wilayaName);
        orderMap.put("deliveryCommune", order.getDeliveryCommune());
        orderMap.put("deliveryAdresse", order.getDeliveryAdresse());
        orderMap.put("deliveryDays", order.getDeliveryDays());
        
        // Order items with simplified product information
        System.out.println("📦 Processing " + order.getItems().size() + " items for order " + order.getId());
        
        List<Map<String, Object>> items = order.getItems().stream()
            .map(item -> {
                Map<String, Object> itemMap = new HashMap<>();
                itemMap.put("id", item.getId());
                itemMap.put("quantity", item.getQuantity());
                itemMap.put("unitPrice", item.getUnitPrice());
                itemMap.put("totalPrice", item.getTotalPrice());
                itemMap.put("selectedColor", item.getSelectedColor());
                
                if (item.getProduct() != null) {
                    System.out.println("🛍️ Processing item: " + item.getId() + " for product: " + item.getProduct().getId());
                    // Simplified product information
                    Map<String, Object> productMap = new HashMap<>();
                    productMap.put("id", item.getProduct().getId());
                    productMap.put("name", item.getProduct().getName());
                    productMap.put("price", item.getProduct().getPrice());
                    productMap.put("image", item.getProduct().getImage());
                    productMap.put("category", item.getProduct().getCategory() != null ? item.getProduct().getCategory().getSlug() : null);
                    productMap.put("inStock", item.getProduct().getInStock());
                    itemMap.put("product", productMap);
                }
                
                if (item.getPack() != null) {
                    System.out.println("📦 Processing item: " + item.getId() + " for pack: " + item.getPack().getId());
                    // Simplified pack information
                    Map<String, Object> packMap = new HashMap<>();
                    packMap.put("id", item.getPack().getId());
                    packMap.put("name", item.getPack().getName());
                    packMap.put("packPrice", item.getPack().getPackPrice());
                    packMap.put("image", item.getPack().getImage());
                    packMap.put("isAvailable", item.getPack().getIsAvailable());
                    itemMap.put("pack", packMap);
                }
                
                return itemMap;
            })
            .collect(java.util.stream.Collectors.toList());
        
        orderMap.put("items", items);
        return orderMap;
    }
    
    @GetMapping("/pdf/email/{email}")
    @Transactional(readOnly = true)
    public ResponseEntity<byte[]> downloadOrdersPdfByEmail(@PathVariable String email) {
        try {
            // Get all orders for PDF (no pagination)
            Pageable pageable = PageRequest.of(0, 1000); // Large page size to get all orders
            Page<Order> ordersPage = orderService.getOrdersByEmail(email, pageable);
            List<Order> orders = ordersPage.getContent();
            
            // Generate PDF outside of transaction to avoid rollback issues
            byte[] pdfBytes = pdfService.generateOrdersPdf(orders, "email", email);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("attachment", "commandes_" + email + ".pdf");
            headers.setCacheControl("must-revalidate, post-check=0, pre-check=0");
            
            return new ResponseEntity<>(pdfBytes, headers, HttpStatus.OK);
        } catch (Exception e) {
            System.err.println("Error generating PDF for email " + email + ": " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @GetMapping("/pdf/phone/{phone}")
    @Transactional(readOnly = true)
    public ResponseEntity<byte[]> downloadOrdersPdfByPhone(@PathVariable String phone) {
        try {
            // Get all orders for the phone (no pagination for PDF)
            Pageable pageable = PageRequest.of(0, 1000); // Large page size to get all orders
            Page<Order> ordersPage = orderService.getOrdersByPhone(phone, pageable);
            List<Order> orders = ordersPage.getContent();
            
            // Generate PDF outside of transaction to avoid rollback issues
            byte[] pdfBytes = pdfService.generateOrdersPdf(orders, "phone", phone);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("attachment", "commandes_" + phone + ".pdf");
            headers.setCacheControl("must-revalidate, post-check=0, pre-check=0");
            
            return new ResponseEntity<>(pdfBytes, headers, HttpStatus.OK);
        } catch (Exception e) {
            System.err.println("Error generating PDF for phone " + phone + ": " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
