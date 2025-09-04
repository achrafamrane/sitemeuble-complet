//package com.amrane.site_backend.controller;
//
//import com.amrane.site_backend.dto.*;
//import com.amrane.site_backend.entity.*;
//import com.amrane.site_backend.service.*;
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.data.domain.Page;
//import org.springframework.data.domain.PageRequest;
//import org.springframework.data.domain.Pageable;
//import org.springframework.http.ResponseEntity;
//import org.springframework.web.bind.annotation.*;
//
//import java.math.BigDecimal;
//import java.util.List;
//import java.util.stream.Collectors;
//
//@RestController
//@RequestMapping("/api")
//@CrossOrigin(origins = "*")
//public class FrontendController {
//
//    @Autowired
//    private CategoryService categoryService;
//
//    @Autowired
//    private ProductService productService;
//
//    @Autowired
//    private PromotionService promotionService;
//
//    @Autowired
//    private PackService packService;
//
//    @Autowired
//    private OrderService orderService;
//
//    @Autowired
//    private MappingService mappingService;
//
//    // ===== ENDPOINTS POUR CATEGORIES =====
//
////    @GetMapping("/categories")
////    public ResponseEntity<List<CategoryDTO>> getCategories() {
////        List<Category> categories = categoryService.getAllCategories();
////        List<CategoryDTO> categoryDTOs = categories.stream()
////                .map(mappingService::toCategoryDTO)
////                .collect(Collectors.toList());
////        return ResponseEntity.ok(categoryDTOs);
////    }
//
//    // ===== ENDPOINTS POUR PRODUCTS =====
//
//    @GetMapping("/products")
//    public ResponseEntity<List<ProductDTO>> getProducts() {
//        List<Product> products = productService.getAllProducts(PageRequest.of(0, 100)).getContent();
//        List<ProductDTO> productDTOs = products.stream()
//                .map(mappingService::toProductDTO)
//                .collect(Collectors.toList());
//        return ResponseEntity.ok(productDTOs);
//    }
//
//    @GetMapping("/products/featured")
//    public ResponseEntity<List<ProductDTO>> getFeaturedProducts() {
//        List<Product> products = productService.getFeaturedProducts();
//        List<ProductDTO> productDTOs = products.stream()
//                .map(mappingService::toProductDTO)
//                .collect(Collectors.toList());
//        return ResponseEntity.ok(productDTOs);
//    }
//
//    @GetMapping("/products/category/{categorySlug}")
//    public ResponseEntity<List<ProductDTO>> getProductsByCategory(@PathVariable String categorySlug) {
//        List<Product> products = productService.getProductsByCategory(categorySlug, PageRequest.of(0, 100)).getContent();
//        List<ProductDTO> productDTOs = products.stream()
//                .map(mappingService::toProductDTO)
//                .collect(Collectors.toList());
//        return ResponseEntity.ok(productDTOs);
//    }
//
//    @GetMapping("/products/{id}")
//    public ResponseEntity<ProductDTO> getProductById(@PathVariable Long id) {
//        return productService.getProductById(id)
//                .map(product -> ResponseEntity.ok(mappingService.toProductDTO(product)))
//                .orElse(ResponseEntity.notFound().build());
//    }
//
//    // ===== ENDPOINTS POUR PROMOTIONS =====
//
//    @GetMapping("/promotions")
//    public ResponseEntity<List<PromotionDTO>> getPromotions() {
//        List<Promotion> promotions = promotionService.getActivePromotions();
//        List<PromotionDTO> promotionDTOs = promotions.stream()
//                .map(mappingService::toPromotionDTO)
//                .collect(Collectors.toList());
//        return ResponseEntity.ok(promotionDTOs);
//    }
//
//    // ===== ENDPOINTS POUR PACKS =====
//
//    @GetMapping("/packs")
//    public ResponseEntity<List<PackDTO>> getPacks() {
//        List<Pack> packs = packService.getAvailablePacks();
//        List<PackDTO> packDTOs = packs.stream()
//                .map(mappingService::toPackDTO)
//                .collect(Collectors.toList());
//        return ResponseEntity.ok(packDTOs);
//    }
//
//    // ===== ENDPOINTS POUR ORDERS =====
//
//    @PostMapping("/orders")
//    public ResponseEntity<OrderDTO> createOrder(@RequestBody OrderDTO orderDTO) {
//        try {
//            // Convertir DTO vers entité Order
//            Order order = new Order();
//            order.setDeliveryNom(orderDTO.getAddress().getNom());
//            order.setDeliveryPrenom(orderDTO.getAddress().getPrenom());
//            order.setDeliveryEmail(orderDTO.getAddress().getEmail());
//            order.setDeliveryTelephone(orderDTO.getAddress().getTelephone());
//            order.setDeliveryWilaya(orderDTO.getAddress().getWilaya());
//            order.setDeliveryCommune(orderDTO.getAddress().getCommune());
//            order.setDeliveryAdresse(orderDTO.getAddress().getAdresse());
//
//            // Créer les OrderItems
//            for (OrderItemDTO itemDTO : orderDTO.getItems()) {
//                OrderItem orderItem = new OrderItem();
//                orderItem.setQuantity(itemDTO.getQuantity());
//                orderItem.setUnitPrice(itemDTO.getUnitPrice());
//
//                // Récupérer le produit
//                Product product = productService.getProductById(itemDTO.getProduct().getId())
//                        .orElseThrow(() -> new RuntimeException("Produit non trouvé"));
//                orderItem.setProduct(product);
//
//                order.getItems().add(orderItem);
//            }
//
//            Order createdOrder = orderService.createOrder(order);
//
//            // Convertir vers DTO pour la réponse
//            OrderDTO responseDTO = mappingService.toOrderDTO(createdOrder);
//
//            return ResponseEntity.ok(responseDTO);
//        } catch (Exception e) {
//            return ResponseEntity.badRequest().build();
//        }
//    }
//
//    @GetMapping("/orders/email/{email}")
//    public ResponseEntity<List<OrderDTO>> getOrdersByEmail(@PathVariable String email) {
//        List<Order> orders = orderService.getOrdersByEmail(email);
//        List<OrderDTO> orderDTOs = orders.stream()
//                .map(mappingService::toOrderDTO)
//                .collect(Collectors.toList());
//        return ResponseEntity.ok(orderDTOs);
//    }
//
//    // ===== ENDPOINTS POUR LA RECHERCHE =====
//
//    @GetMapping("/products/search")
//    public ResponseEntity<List<ProductDTO>> searchProducts(
//            @RequestParam(required = false) String search,
//            @RequestParam(required = false) String category,
//            @RequestParam(required = false) BigDecimal minPrice,
//            @RequestParam(required = false) BigDecimal maxPrice,
//            @RequestParam(required = false) Boolean inStock) {
//
//        Pageable pageable = PageRequest.of(0, 100);
//        Page<Product> products = productService.searchProducts(search, category, minPrice, maxPrice, inStock, pageable);
//        List<ProductDTO> productDTOs = products.getContent().stream()
//                .map(mappingService::toProductDTO)
//                .collect(Collectors.toList());
//        return ResponseEntity.ok(productDTOs);
//    }
//}
