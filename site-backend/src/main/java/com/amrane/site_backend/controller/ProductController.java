package com.amrane.site_backend.controller;

import com.amrane.site_backend.dto.ProductCreateUpdateDTO;
import com.amrane.site_backend.dto.ProductDTO;
import com.amrane.site_backend.entity.Product;
import com.amrane.site_backend.entity.ProductColor;
import com.amrane.site_backend.entity.ProductImage;
import com.amrane.site_backend.service.MappingService;
import com.amrane.site_backend.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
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

import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "*")
@Tag(name = "Product Management", description = "Operations pertaining to products in the furniture store")
public class ProductController {
    
    @Autowired
    private ProductService productService;
    
    @Autowired
    private MappingService mappingService;
    
    @Operation(summary = "Get all products", description = "Returns a paginated list of all products")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved products",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = ProductDTO.class))),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping
    public ResponseEntity<Page<ProductDTO>> getAllProducts(
            @Parameter(description = "Page number (0-based)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Number of items per page") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "Field to sort by") @RequestParam(defaultValue = "id") String sortBy,
            @Parameter(description = "Sort direction (asc/desc)") @RequestParam(defaultValue = "asc") String sortDir) {
        
        try {
            System.out.println("Getting all products...");
            Sort sort = sortDir.equalsIgnoreCase("desc") ? 
                       Sort.by(sortBy).descending() : 
                       Sort.by(sortBy).ascending();
            
            Pageable pageable = PageRequest.of(page, size, sort);
            Page<Product> products = productService.getAllProducts(pageable);
            System.out.println("Found " + products.getTotalElements() + " products");
            
            Page<ProductDTO> productDTOs = products.map(mappingService::toProductDTO);
            System.out.println("Converted to " + productDTOs.getTotalElements() + " DTOs");
            
            return ResponseEntity.ok(productDTOs);
        } catch (Exception e) {
            System.err.println("Error getting products: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @GetMapping("/featured")
    public ResponseEntity<List<ProductDTO>> getFeaturedProducts() {
        List<Product> products = productService.getFeaturedProducts();
        List<ProductDTO> productDTOs = products.stream()
                .map(mappingService::toProductDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(productDTOs);
    }
    
    @GetMapping("/in-stock")
    public ResponseEntity<Page<ProductDTO>> getInStockProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        Pageable pageable = PageRequest.of(page, size);
        Page<Product> products = productService.getInStockProducts(pageable);
        Page<ProductDTO> productDTOs = products.map(mappingService::toProductDTO);
        return ResponseEntity.ok(productDTOs);
    }
    
    @GetMapping("/category/{categorySlug}")
    public ResponseEntity<Page<ProductDTO>> getProductsByCategory(
            @PathVariable String categorySlug,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        Pageable pageable = PageRequest.of(page, size);
        Page<Product> products = productService.getProductsByCategory(categorySlug, pageable);
        Page<ProductDTO> productDTOs = products.map(mappingService::toProductDTO);
        return ResponseEntity.ok(productDTOs);
    }
    
    @Operation(summary = "Search products", description = "Search products with various filters")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved filtered products",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = ProductDTO.class)))
    })
    @GetMapping("/search")
    public ResponseEntity<Page<ProductDTO>> searchProducts(
            @Parameter(description = "Search term for product name/description") 
            @RequestParam(required = false) String search,
            @Parameter(description = "Category to filter by") 
            @RequestParam(required = false) String category,
            @Parameter(description = "Minimum price") 
            @RequestParam(required = false) BigDecimal minPrice,
            @Parameter(description = "Maximum price") 
            @RequestParam(required = false) BigDecimal maxPrice,
            @Parameter(description = "Filter for in-stock products") 
            @RequestParam(required = false) Boolean inStock,
            @Parameter(description = "Page number (0-based)") 
            @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Number of items per page") 
            @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "Field to sort by") 
            @RequestParam(defaultValue = "name") String sortBy,
            @Parameter(description = "Sort direction (asc/desc)") 
            @RequestParam(defaultValue = "asc") String sortDir) {
        
        Sort sort = sortDir.equalsIgnoreCase("desc") ? 
                   Sort.by(sortBy).descending() : 
                   Sort.by(sortBy).ascending();
        
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<Product> products = productService.searchProducts(search, category, minPrice, maxPrice, inStock, pageable);
        Page<ProductDTO> productDTOs = products.map(mappingService::toProductDTO);
        return ResponseEntity.ok(productDTOs);
    }
    
    @GetMapping("/top-rated")
    public ResponseEntity<List<ProductDTO>> getTopRatedProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        Pageable pageable = PageRequest.of(page, size);
        List<Product> products = productService.getTopRatedProducts(pageable);
        List<ProductDTO> productDTOs = products.stream()
                .map(mappingService::toProductDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(productDTOs);
    }
    
    @GetMapping("/discounted")
    public ResponseEntity<List<ProductDTO>> getDiscountedProducts() {
        List<Product> products = productService.getDiscountedProducts();
        List<ProductDTO> productDTOs = products.stream()
                .map(mappingService::toProductDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(productDTOs);
    }
    
    @Operation(summary = "Get product by ID", description = "Returns a single product by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successfully retrieved the product",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = ProductDTO.class))),
        @ApiResponse(responseCode = "404", description = "Product not found")
    })
    @GetMapping("/{id}")
    public ResponseEntity<ProductDTO> getProductById(
            @Parameter(description = "ID of the product to retrieve", required = true) 
            @PathVariable Long id) {
        System.out.println("\n=== ProductController.getProductById ===");
        System.out.println("ProductController: Getting product by ID: " + id);
        Optional<Product> product = productService.getProductById(id);
        if (product.isPresent()) {
            Product prod = product.get();
            System.out.println("ProductController: Product found: " + prod.getName());
            System.out.println("ProductController: Product price: " + prod.getPrice());
            System.out.println("ProductController: Product category ID: " + (prod.getCategory() != null ? prod.getCategory().getId() : "null"));
            
            ProductDTO dto = mappingService.toProductDTO(prod);
            
            System.out.println("ProductController: ProductDTO hasPromotion: " + dto.getHasPromotion());
            if (dto.getHasPromotion() != null && dto.getHasPromotion()) {
                System.out.println("ProductController: Promotion details:");
                System.out.println("  - Type: " + dto.getPromotionType());
                System.out.println("  - Discount: " + dto.getPromotionDiscount());
                System.out.println("  - Amount: " + dto.getPromotionAmount() + " DA");
                System.out.println("  - Original Price: " + prod.getPrice() + " DA");
                System.out.println("  - Promotional Price: " + dto.getPromotionalPrice() + " DA");
            } else {
                System.out.println("ProductController: No promotion found for this product");
            }
            System.out.println("=== End ProductController.getProductById ===\n");
            
            return ResponseEntity.ok(dto);
        }
        System.out.println("ProductController: Product not found with ID: " + id);
        return ResponseEntity.notFound().build();
    }
    
    @GetMapping("/search/name")
    public ResponseEntity<List<ProductDTO>> searchProductsByName(@RequestParam String name) {
        List<Product> products = productService.searchProductsByName(name);
        List<ProductDTO> productDTOs = products.stream()
                .map(mappingService::toProductDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(productDTOs);
    }
    
    @Operation(summary = "Create a new product", description = "Creates a new product in the system")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Product successfully created",
                    content = @Content(mediaType = "application/json", 
                    schema = @Schema(implementation = ProductDTO.class))),
        @ApiResponse(responseCode = "400", description = "Invalid input data")
    })
    @PostMapping
    public ResponseEntity<ProductDTO> createProduct(
            @Parameter(description = "Product to create", required = true) 
            @Valid @RequestBody ProductCreateUpdateDTO productDTO) {
        try {
            Product createdProduct = productService.createProductFromDTO(productDTO);
            ProductDTO responseDTO = mappingService.toProductDTO(createdProduct);
            return ResponseEntity.status(HttpStatus.CREATED).body(responseDTO);
        } catch (RuntimeException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<ProductDTO> updateProduct(@PathVariable Long id, @Valid @RequestBody ProductCreateUpdateDTO productDTO) {
        try {
            Product updatedProduct = productService.updateProductFromDTO(id, productDTO);
            ProductDTO responseDTO = mappingService.toProductDTO(updatedProduct);
            return ResponseEntity.ok(responseDTO);
        } catch (RuntimeException e) {
            e.printStackTrace();
            return ResponseEntity.notFound().build();
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        System.out.println("Received DELETE request for product ID: " + id);
        
        try {
            productService.deleteProduct(id);
            System.out.println("Product deleted successfully: " + id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            System.err.println("Error deleting product with ID " + id + ": " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            System.err.println("Unexpected error deleting product with ID " + id + ": " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @PostMapping("/{id}/images")
    public ResponseEntity<Product> addImageToProduct(@PathVariable Long id, @Valid @RequestBody ProductImage image) {
        try {
            Product product = productService.addImageToProduct(id, image);
            return ResponseEntity.ok(product);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @PostMapping("/{id}/colors")
    public ResponseEntity<Product> addColorToProduct(@PathVariable Long id, @Valid @RequestBody ProductColor color) {
        try {
            Product product = productService.addColorToProduct(id, color);
            return ResponseEntity.ok(product);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @DeleteMapping("/{id}/images/{imageId}")
    public ResponseEntity<Void> removeImageFromProduct(@PathVariable Long id, @PathVariable Long imageId) {
        try {
            productService.removeImageFromProduct(id, imageId);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @DeleteMapping("/{id}/colors/{colorId}")
    public ResponseEntity<Void> removeColorFromProduct(@PathVariable Long id, @PathVariable Long colorId) {
        try {
            productService.removeColorFromProduct(id, colorId);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    // Active/Inactive Product Endpoints
    @Operation(summary = "Get all active products", description = "Returns a paginated list of all active products")
    @GetMapping("/active")
    public ResponseEntity<Page<ProductDTO>> getActiveProducts(
            @Parameter(description = "Page number (0-based)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "Sort field") @RequestParam(defaultValue = "id") String sortBy,
            @Parameter(description = "Sort direction") @RequestParam(defaultValue = "asc") String sortDir) {
        try {
            System.out.println("Getting active products - page: " + page + ", size: " + size + ", sortBy: " + sortBy + ", sortDir: " + sortDir);
            Sort sort = sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
            Pageable pageable = PageRequest.of(page, size, sort);
            Page<Product> products = productService.getActiveProducts(pageable);
            System.out.println("Found " + products.getTotalElements() + " active products");
            Page<ProductDTO> productDTOs = products.map(mappingService::toProductDTO);
            System.out.println("Successfully converted " + productDTOs.getTotalElements() + " products to DTOs");
            return ResponseEntity.ok(productDTOs);
        } catch (Exception e) {
            System.err.println("Error getting active products: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get all inactive products", description = "Returns a paginated list of all inactive products")
    @GetMapping("/inactive")
    public ResponseEntity<Page<ProductDTO>> getInactiveProducts(
            @Parameter(description = "Page number (0-based)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "Sort field") @RequestParam(defaultValue = "id") String sortBy,
            @Parameter(description = "Sort direction") @RequestParam(defaultValue = "asc") String sortDir) {
        try {
            Sort sort = sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
            Pageable pageable = PageRequest.of(page, size, sort);
            Page<Product> products = productService.getInactiveProducts(pageable);
            Page<ProductDTO> productDTOs = products.map(mappingService::toProductDTO);
            return ResponseEntity.ok(productDTOs);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get active products by category", description = "Returns active products filtered by category slug")
    @GetMapping("/active/category/{categorySlug}")
    public ResponseEntity<Page<ProductDTO>> getActiveProductsByCategory(
            @Parameter(description = "Category slug") @PathVariable String categorySlug,
            @Parameter(description = "Page number (0-based)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "Sort field") @RequestParam(defaultValue = "id") String sortBy,
            @Parameter(description = "Sort direction") @RequestParam(defaultValue = "asc") String sortDir) {
        try {
            Sort sort = sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
            Pageable pageable = PageRequest.of(page, size, sort);
            Page<Product> products = productService.getActiveProductsByCategory(categorySlug, pageable);
            Page<ProductDTO> productDTOs = products.map(mappingService::toProductDTO);
            return ResponseEntity.ok(productDTOs);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get active featured products", description = "Returns all active featured products")
    @GetMapping("/active/featured")
    public ResponseEntity<List<ProductDTO>> getActiveFeaturedProducts() {
        try {
            List<Product> products = productService.getActiveFeaturedProducts();
            List<ProductDTO> productDTOs = products.stream()
                    .map(mappingService::toProductDTO)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(productDTOs);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get active in-stock products", description = "Returns active products that are in stock")
    @GetMapping("/active/in-stock")
    public ResponseEntity<Page<ProductDTO>> getActiveInStockProducts(
            @Parameter(description = "Page number (0-based)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "Sort field") @RequestParam(defaultValue = "id") String sortBy,
            @Parameter(description = "Sort direction") @RequestParam(defaultValue = "asc") String sortDir) {
        try {
            Sort sort = sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
            Pageable pageable = PageRequest.of(page, size, sort);
            Page<Product> products = productService.getActiveInStockProducts(pageable);
            Page<ProductDTO> productDTOs = products.map(mappingService::toProductDTO);
            return ResponseEntity.ok(productDTOs);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Search active products", description = "Search active products with filters")
    @GetMapping("/active/search")
    public ResponseEntity<Page<ProductDTO>> searchActiveProducts(
            @Parameter(description = "Search term") @RequestParam(required = false) String search,
            @Parameter(description = "Category slug") @RequestParam(required = false) String categorySlug,
            @Parameter(description = "Minimum price") @RequestParam(required = false) BigDecimal minPrice,
            @Parameter(description = "Maximum price") @RequestParam(required = false) BigDecimal maxPrice,
            @Parameter(description = "In stock filter") @RequestParam(required = false) Boolean inStock,
            @Parameter(description = "Page number (0-based)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "Sort field") @RequestParam(defaultValue = "id") String sortBy,
            @Parameter(description = "Sort direction") @RequestParam(defaultValue = "asc") String sortDir) {
        try {
            Sort sort = sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
            Pageable pageable = PageRequest.of(page, size, sort);
            Page<Product> products = productService.searchActiveProducts(search, categorySlug, minPrice, maxPrice, inStock, pageable);
            Page<ProductDTO> productDTOs = products.map(mappingService::toProductDTO);
            return ResponseEntity.ok(productDTOs);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get active top-rated products", description = "Returns active products sorted by rating")
    @GetMapping("/active/top-rated")
    public ResponseEntity<List<ProductDTO>> getActiveTopRatedProducts(
            @Parameter(description = "Page number (0-based)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size") @RequestParam(defaultValue = "10") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size);
            List<Product> products = productService.getActiveTopRatedProducts(pageable);
            List<ProductDTO> productDTOs = products.stream()
                    .map(mappingService::toProductDTO)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(productDTOs);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get active discounted products", description = "Returns active products with discounts")
    @GetMapping("/active/discounted")
    public ResponseEntity<List<ProductDTO>> getActiveDiscountedProducts() {
        try {
            List<Product> products = productService.getActiveDiscountedProducts();
            List<ProductDTO> productDTOs = products.stream()
                    .map(mappingService::toProductDTO)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(productDTOs);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Toggle product active status", description = "Toggle the active status of a product")
    @PutMapping("/{id}/toggle-status")
    public ResponseEntity<ProductDTO> toggleProductStatus(@PathVariable Long id) {
        try {
            Product product = productService.toggleProductStatus(id);
            ProductDTO productDTO = mappingService.toProductDTO(product);
            return ResponseEntity.ok(productDTO);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @Operation(summary = "Activate product", description = "Activate a product")
    @PutMapping("/{id}/activate")
    public ResponseEntity<ProductDTO> activateProduct(@PathVariable Long id) {
        try {
            Product product = productService.activateProduct(id);
            ProductDTO productDTO = mappingService.toProductDTO(product);
            return ResponseEntity.ok(productDTO);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @Operation(summary = "Deactivate product", description = "Deactivate a product")
    @PutMapping("/{id}/deactivate")
    public ResponseEntity<ProductDTO> deactivateProduct(@PathVariable Long id) {
        try {
            Product product = productService.deactivateProduct(id);
            ProductDTO productDTO = mappingService.toProductDTO(product);
            return ResponseEntity.ok(productDTO);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @Operation(summary = "Get active products count", description = "Returns the count of active products")
    @GetMapping("/active/count")
    public ResponseEntity<Long> getActiveProductsCount() {
        try {
            long count = productService.getActiveProductsCount();
            return ResponseEntity.ok(count);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get inactive products count", description = "Returns the count of inactive products")
    @GetMapping("/inactive/count")
    public ResponseEntity<Long> getInactiveProductsCount() {
        try {
            long count = productService.getInactiveProductsCount();
            return ResponseEntity.ok(count);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get products statistics", description = "Returns total products count, active products count, and trend percentage")
    @GetMapping("/statistics")
    public ResponseEntity<Map<String, Object>> getProductsStatistics() {
        try {
            Map<String, Object> stats = productService.getProductsStatistics();
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    // Similar products endpoints
    @Operation(summary = "Get similar products by category ID", description = "Returns all active products in the same category excluding the current product")
    @GetMapping("/{productId}/similar/category/{categoryId}")
    public ResponseEntity<List<ProductDTO>> getSimilarProductsByCategoryId(
            @PathVariable Long productId,
            @PathVariable Long categoryId) {
        try {
            List<Product> products = productService.getActiveSimilarProductsByCategoryId(categoryId, productId);
            List<ProductDTO> productDTOs = products.stream()
                    .map(mappingService::toProductDTO)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(productDTOs);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get similar products by category slug", description = "Returns all active products in the same category excluding the current product")
    @GetMapping("/{productId}/similar/category-slug/{categorySlug}")
    public ResponseEntity<List<ProductDTO>> getSimilarProductsByCategorySlug(
            @PathVariable Long productId,
            @PathVariable String categorySlug) {
        try {
            List<Product> products = productService.getActiveSimilarProductsByCategorySlug(categorySlug, productId);
            List<ProductDTO> productDTOs = products.stream()
                    .map(mappingService::toProductDTO)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(productDTOs);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get products by delivery company", description = "Returns all active products for a specific delivery company")
    @GetMapping("/delivery-company/{deliveryCompanyName}")
    public ResponseEntity<List<ProductDTO>> getProductsByDeliveryCompany(@PathVariable String deliveryCompanyName) {
        try {
            Pageable pageable = PageRequest.of(0, 1000); // Get up to 1000 products
            Page<Product> productPage = productService.getActiveProducts(pageable);
            List<Product> products = productPage.getContent();
            List<ProductDTO> productDTOs = products.stream()
                    .filter(product -> product.getDeliveryCompany() != null && 
                            product.getDeliveryCompany().getName().equalsIgnoreCase(deliveryCompanyName))
                    .map(mappingService::toProductDTO)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(productDTOs);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get products without delivery company", description = "Returns all active products that don't have a delivery company assigned")
    @GetMapping("/no-delivery-company")
    public ResponseEntity<List<ProductDTO>> getProductsWithoutDeliveryCompany() {
        try {
            Pageable pageable = PageRequest.of(0, 1000); // Get up to 1000 products
            Page<Product> productPage = productService.getActiveProducts(pageable);
            List<Product> products = productPage.getContent();
            List<ProductDTO> productDTOs = products.stream()
                    .filter(product -> product.getDeliveryCompany() == null)
                    .map(mappingService::toProductDTO)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(productDTOs);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Assign delivery company to product", description = "Assigns a delivery company to a specific product")
    @PutMapping("/{id}/delivery-company/{deliveryCompanyId}")
    public ResponseEntity<ProductDTO> assignDeliveryCompanyToProduct(
            @PathVariable Long id, 
            @PathVariable Long deliveryCompanyId) {
        try {
            Product updatedProduct = productService.assignDeliveryCompany(id, deliveryCompanyId);
            ProductDTO productDTO = mappingService.toProductDTO(updatedProduct);
            return ResponseEntity.ok(productDTO);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Remove delivery company from product", description = "Removes delivery company assignment from a product")
    @DeleteMapping("/{id}/delivery-company")
    public ResponseEntity<ProductDTO> removeDeliveryCompanyFromProduct(@PathVariable Long id) {
        try {
            Product updatedProduct = productService.assignDeliveryCompany(id, null);
            ProductDTO productDTO = mappingService.toProductDTO(updatedProduct);
            return ResponseEntity.ok(productDTO);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get products by delivery company ID", description = "Returns all products for a specific delivery company by ID")
    @GetMapping("/delivery-company-id/{deliveryCompanyId}")
    public ResponseEntity<List<ProductDTO>> getProductsByDeliveryCompanyId(@PathVariable Long deliveryCompanyId) {
        try {
            List<Product> products = productService.getProductsByDeliveryCompany(deliveryCompanyId);
            List<ProductDTO> productDTOs = products.stream()
                    .map(mappingService::toProductDTO)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(productDTOs);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Get products by promotion ID", description = "Returns all active products that are applicable to the given promotion")
    @GetMapping("/promotion/{promotionId}")
    public ResponseEntity<List<ProductDTO>> getProductsByPromotionId(
            @Parameter(description = "Promotion ID") @PathVariable Long promotionId) {
        try {
            List<Product> products = productService.getProductsByPromotionId(promotionId);
            List<ProductDTO> productDTOs = products.stream()
                    .map(mappingService::toProductDTO)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(productDTOs);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @Operation(summary = "Test products with delivery companies", description = "Test endpoint to check current state of products with delivery companies")
    @GetMapping("/test-delivery-companies")
    public ResponseEntity<Map<String, Object>> testProductsWithDeliveryCompanies() {
        Map<String, Object> response = new HashMap<>();
        try {
            // Get all products
            Pageable pageable = PageRequest.of(0, 100);
            Page<Product> productPage = productService.getActiveProducts(pageable);
            List<Product> products = productPage.getContent();
            
            // Count products with and without delivery companies
            long productsWithDeliveryCompany = products.stream()
                    .filter(product -> product.getDeliveryCompany() != null)
                    .count();
            
            long productsWithoutDeliveryCompany = products.stream()
                    .filter(product -> product.getDeliveryCompany() == null)
                    .count();
            
            // Get delivery company assignments
            Map<String, Long> deliveryCompanyAssignments = new HashMap<>();
            for (Product product : products) {
                if (product.getDeliveryCompany() != null) {
                    String companyName = product.getDeliveryCompany().getName();
                    deliveryCompanyAssignments.put(companyName, 
                            deliveryCompanyAssignments.getOrDefault(companyName, 0L) + 1);
                }
            }
            
            response.put("success", true);
            response.put("totalProducts", products.size());
            response.put("productsWithDeliveryCompany", productsWithDeliveryCompany);
            response.put("productsWithoutDeliveryCompany", productsWithoutDeliveryCompany);
            response.put("deliveryCompanyAssignments", deliveryCompanyAssignments);
            response.put("message", "Product delivery company data retrieved successfully");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("error", e.getMessage());
            response.put("message", "Error retrieving product delivery company data");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    @GetMapping("/test-delivery-company/{id}")
    public ResponseEntity<Map<String, Object>> testProductDeliveryCompany(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        try {
            Optional<Product> productOpt = productService.getProductById(id);
            if (productOpt.isPresent()) {
                Product product = productOpt.get();
                response.put("success", true);
                response.put("productId", product.getId());
                response.put("productName", product.getName());
                response.put("deliveryCompany", product.getDeliveryCompany() != null ? product.getDeliveryCompany().getName() : "NULL");
                response.put("deliveryCompanyId", product.getDeliveryCompany() != null ? product.getDeliveryCompany().getId() : "NULL");
                response.put("message", "Product delivery company data retrieved successfully");
            } else {
                response.put("success", false);
                response.put("message", "Product not found");
            }
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("error", e.getMessage());
            response.put("message", "Error retrieving product delivery company data");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
}
