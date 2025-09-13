package com.amrane.site_backend.controller;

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
import java.util.List;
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
        Optional<Product> product = productService.getProductById(id);
        return product.map(p -> ResponseEntity.ok(mappingService.toProductDTO(p)))
                      .orElse(ResponseEntity.notFound().build());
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
                    schema = @Schema(implementation = Product.class))),
        @ApiResponse(responseCode = "400", description = "Invalid input data")
    })
    @PostMapping
    public ResponseEntity<Product> createProduct(
            @Parameter(description = "Product to create", required = true) 
            @Valid @RequestBody Product product) {
        try {
            Product createdProduct = productService.createProduct(product);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdProduct);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Product> updateProduct(@PathVariable Long id, @Valid @RequestBody Product productDetails) {
        try {
            Product updatedProduct = productService.updateProduct(id, productDetails);
            return ResponseEntity.ok(updatedProduct);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        try {
            productService.deleteProduct(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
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
}
