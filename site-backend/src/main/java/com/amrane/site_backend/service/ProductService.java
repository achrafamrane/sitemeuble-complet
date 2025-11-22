package com.amrane.site_backend.service;

import com.amrane.site_backend.dto.ProductCreateUpdateDTO;
import com.amrane.site_backend.entity.Category;
import com.amrane.site_backend.entity.DeliveryCompany;
import com.amrane.site_backend.entity.Product;
import com.amrane.site_backend.entity.ProductColor;
import com.amrane.site_backend.entity.ProductImage;
import com.amrane.site_backend.entity.Promotion;
import com.amrane.site_backend.repository.DeliveryCompanyRepository;
import com.amrane.site_backend.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class ProductService {
    
    @Autowired
    private ProductRepository productRepository;
    
    @Autowired
    private DeliveryCompanyRepository deliveryCompanyRepository;
    
    @Autowired
    @org.springframework.context.annotation.Lazy
    private CategoryService categoryService;
    
    @Autowired
    @org.springframework.context.annotation.Lazy
    private PromotionService promotionService;
    
    @Autowired
    @org.springframework.context.annotation.Lazy
    private ProductImageService productImageService;
    
    @Autowired
    private FileStorageService fileStorageService;
    
    @Transactional(readOnly = true)
    public Page<Product> getAllProducts(Pageable pageable) {
        Page<Product> products = productRepository.findAll(pageable);
        // For list views, we don't need to initialize lazy collections (images, colors)
        // This significantly improves performance by avoiding N+1 queries
        // Lazy collections will be loaded on-demand when viewing individual products
        return products;
    }
    
    @Transactional(readOnly = true)
    public List<Product> getFeaturedProducts() {
        List<Product> products = productRepository.findFeaturedProducts();
        products.forEach(this::initializeLazyCollections);
        return products;
    }
    
    @Transactional(readOnly = true)
    public Page<Product> getInStockProducts(Pageable pageable) {
        Page<Product> products = productRepository.findInStockProducts(pageable);
        products.getContent().forEach(this::initializeLazyCollections);
        return products;
    }
    
    @Transactional(readOnly = true)
    public Page<Product> getProductsByCategory(String categorySlug, Pageable pageable) {
        Page<Product> products = productRepository.findByCategorySlug(categorySlug, pageable);
        products.getContent().forEach(this::initializeLazyCollections);
        return products;
    }
    
    @Transactional(readOnly = true)
    public Page<Product> searchProducts(String search, String categorySlug, 
                                      BigDecimal minPrice, BigDecimal maxPrice, 
                                      Boolean inStock, Pageable pageable) {
        Page<Product> products = productRepository.findProductsWithFilters(search, categorySlug, minPrice, maxPrice, inStock, pageable);
        products.getContent().forEach(this::initializeLazyCollections);
        return products;
    }
    
    @Transactional(readOnly = true)
    public List<Product> getTopRatedProducts(Pageable pageable) {
        List<Product> products = productRepository.findTopRatedProducts(pageable).getContent();
        products.forEach(this::initializeLazyCollections);
        return products;
    }
    
    @Transactional(readOnly = true)
    public List<Product> getDiscountedProducts() {
        List<Product> products = productRepository.findDiscountedProducts();
        products.forEach(this::initializeLazyCollections);
        return products;
    }
    
    @Transactional(readOnly = true)
    public Optional<Product> getProductById(Long id) {
        Optional<Product> product = productRepository.findById(id);
        product.ifPresent(this::initializeLazyCollections);
        return product;
    }
    
    @Transactional(readOnly = true)
    public List<Product> searchProductsByName(String name) {
        List<Product> products = productRepository.findByNameContaining(name);
        products.forEach(this::initializeLazyCollections);
        return products;
    }
    
    public Product createProduct(Product product) {
        // Vérifier que la catégorie existe
        Category category = categoryService.getCategoryEntityById(product.getCategory().getId())
                .orElseThrow(() -> new RuntimeException("Catégorie non trouvée"));
        
        product.setCategory(category);
        
        // Calculer le prix original si non fourni
        if (product.getOriginalPrice() == null) {
            product.setOriginalPrice(product.getPrice());
        }
        
        Product savedProduct = productRepository.save(product);
        initializeLazyCollections(savedProduct);
        
        // Update category product count if product is active
        if (savedProduct.getActive()) {
            categoryService.updateCategoryProductCount(category.getId());
        }
        
        return savedProduct;
    }
    
    public Product createProductFromDTO(ProductCreateUpdateDTO dto) {
        // Récupérer la catégorie par slug
        Category category = categoryService.getCategoryEntityBySlug(dto.getCategory())
                .orElseThrow(() -> new RuntimeException("Catégorie non trouvée avec le slug: " + dto.getCategory()));
        
        // Créer le produit
        Product product = new Product();
        product.setName(dto.getName());
        product.setDescription(dto.getDescription());
        product.setPrice(dto.getPrice());
        product.setDiscountPrice(dto.getDiscountPrice());
        product.setOriginalPrice(dto.getOriginalPrice() != null ? dto.getOriginalPrice() : dto.getPrice());
        product.setImage(dto.getImage());
        product.setInStock(dto.getInStock());
        product.setRating(dto.getRating() != null ? dto.getRating() : BigDecimal.ZERO);
        product.setReviewCount(dto.getReviewCount() != null ? dto.getReviewCount() : 0);
        product.setFeatured(dto.getFeatured());
        product.setSpecifications(dto.getSpecifications());
        product.setFeatures(dto.getFeatures() != null ? String.join(", ", dto.getFeatures()) : null);
        product.setDimensions(dto.getDimensions());
        product.setMaterial(dto.getMaterial());
        product.setDoorsDrawers(dto.getDoorsDrawers());
        product.setWardrobeType(dto.getWardrobeType());
        product.setAdditionalOptions(dto.getAdditionalOptions());
        product.setStyle(dto.getStyle());
        product.setStorage(dto.getStorage());
        product.setIdealUse(dto.getIdealUse());
        product.setConditionPaiement(dto.getConditionPaiement());
        product.setActive(dto.getActive() != null ? dto.getActive() : true);
        product.setCategory(category);
        
        // Gérer l'entreprise de livraison
        if (dto.getDeliveryCompanyId() != null) {
            DeliveryCompany deliveryCompany = deliveryCompanyRepository.findById(dto.getDeliveryCompanyId())
                    .orElseThrow(() -> new RuntimeException("Entreprise de livraison non trouvée avec l'ID: " + dto.getDeliveryCompanyId()));
            product.setDeliveryCompany(deliveryCompany);
        }
        
        Product savedProduct = productRepository.save(product);
        initializeLazyCollections(savedProduct);
        
        // Update category product count if product is active
        if (savedProduct.getActive()) {
            categoryService.updateCategoryProductCount(category.getId());
        }
        
        return savedProduct;
    }
    
    public Product updateProduct(Long id, Product productDetails) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Produit non trouvé avec l'ID: " + id));
        
        // Store old category and active status to check if they changed
        Long oldCategoryId = product.getCategory().getId();
        Boolean oldActiveStatus = product.getActive();
        
        // Vérifier que la catégorie existe
        Category category = categoryService.getCategoryEntityById(productDetails.getCategory().getId())
                .orElseThrow(() -> new RuntimeException("Catégorie non trouvée"));
        
        // Delete old main image file if it's being replaced or removed
        if (product.getImage() != null && !product.getImage().isEmpty()) {
            String newImage = productDetails.getImage();
            boolean imageChanged = (newImage == null || newImage.isEmpty() || !product.getImage().equals(newImage));
            
            if (imageChanged) {
                try {
                    fileStorageService.deleteFile(product.getImage());
                    System.out.println("Deleted old product main image: " + product.getImage());
                } catch (Exception e) {
                    System.err.println("Failed to delete old product main image: " + e.getMessage());
                }
            }
        }
        
        product.setName(productDetails.getName());
        product.setDescription(productDetails.getDescription());
        product.setPrice(productDetails.getPrice());
        product.setDiscountPrice(productDetails.getDiscountPrice());
        product.setOriginalPrice(productDetails.getOriginalPrice());
        product.setImage(productDetails.getImage());
        product.setInStock(productDetails.getInStock());
        product.setRating(productDetails.getRating());
        // Note: reviewCount should not be updated from input - it's calculated from actual reviews
        product.setFeatured(productDetails.getFeatured());
        product.setSpecifications(productDetails.getSpecifications());
        product.setFeatures(productDetails.getFeatures());
        product.setDimensions(productDetails.getDimensions());
        product.setMaterial(productDetails.getMaterial());
        product.setDoorsDrawers(productDetails.getDoorsDrawers());
        product.setWardrobeType(productDetails.getWardrobeType());
        product.setAdditionalOptions(productDetails.getAdditionalOptions());
        product.setStyle(productDetails.getStyle());
        product.setStorage(productDetails.getStorage());
        product.setIdealUse(productDetails.getIdealUse());
        product.setConditionPaiement(productDetails.getConditionPaiement());
        product.setActive(productDetails.getActive());
        product.setCategory(category);
        product.setDeliveryCompany(productDetails.getDeliveryCompany());
        
        Product savedProduct = productRepository.save(product);
        initializeLazyCollections(savedProduct);
        
        // Update category product counts if category changed or active status changed
        boolean categoryChanged = !oldCategoryId.equals(category.getId());
        boolean activeStatusChanged = !oldActiveStatus.equals(savedProduct.getActive());
        
        if (categoryChanged) {
            // Update both old and new categories
            categoryService.updateCategoryProductCount(oldCategoryId);
            categoryService.updateCategoryProductCount(category.getId());
        } else if (activeStatusChanged) {
            // Only update current category if active status changed
            categoryService.updateCategoryProductCount(category.getId());
        }
        
        return savedProduct;
    }
    
    public Product updateProductFromDTO(Long id, ProductCreateUpdateDTO dto) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Produit non trouvé avec l'ID: " + id));
        
        // Store old category and active status to check if they changed
        Long oldCategoryId = product.getCategory().getId();
        Boolean oldActiveStatus = product.getActive();
        
        // Récupérer la catégorie par slug
        Category category = categoryService.getCategoryEntityBySlug(dto.getCategory())
                .orElseThrow(() -> new RuntimeException("Catégorie non trouvée avec le slug: " + dto.getCategory()));
        
        // Delete old main image file if it's being replaced or removed
        if (product.getImage() != null && !product.getImage().isEmpty()) {
            String newImage = dto.getImage();
            boolean imageChanged = (newImage == null || newImage.isEmpty() || !product.getImage().equals(newImage));
            
            if (imageChanged) {
                try {
                    fileStorageService.deleteFile(product.getImage());
                    System.out.println("Deleted old product main image: " + product.getImage());
                } catch (Exception e) {
                    System.err.println("Failed to delete old product main image: " + e.getMessage());
                }
            }
        }
        
        // Mettre à jour les champs
        product.setName(dto.getName());
        product.setDescription(dto.getDescription());
        product.setPrice(dto.getPrice());
        product.setDiscountPrice(dto.getDiscountPrice());
        product.setOriginalPrice(dto.getOriginalPrice());
        product.setImage(dto.getImage());
        product.setInStock(dto.getInStock());
        product.setRating(dto.getRating());
        product.setReviewCount(dto.getReviewCount());
        product.setFeatured(dto.getFeatured());
        product.setSpecifications(dto.getSpecifications());
        product.setFeatures(dto.getFeatures() != null ? String.join(", ", dto.getFeatures()) : null);
        product.setDimensions(dto.getDimensions());
        product.setMaterial(dto.getMaterial());
        product.setDoorsDrawers(dto.getDoorsDrawers());
        product.setWardrobeType(dto.getWardrobeType());
        product.setAdditionalOptions(dto.getAdditionalOptions());
        product.setStyle(dto.getStyle());
        product.setStorage(dto.getStorage());
        product.setIdealUse(dto.getIdealUse());
        product.setConditionPaiement(dto.getConditionPaiement());
        product.setActive(dto.getActive());
        product.setCategory(category);
        
        // Gérer l'entreprise de livraison
        if (dto.getDeliveryCompanyId() != null) {
            DeliveryCompany deliveryCompany = deliveryCompanyRepository.findById(dto.getDeliveryCompanyId())
                    .orElseThrow(() -> new RuntimeException("Entreprise de livraison non trouvée avec l'ID: " + dto.getDeliveryCompanyId()));
            product.setDeliveryCompany(deliveryCompany);
        } else {
            product.setDeliveryCompany(null);
        }
        
        Product savedProduct = productRepository.save(product);
        initializeLazyCollections(savedProduct);
        
        // Update category product counts if category changed or active status changed
        boolean categoryChanged = !oldCategoryId.equals(category.getId());
        boolean activeStatusChanged = !oldActiveStatus.equals(savedProduct.getActive());
        
        if (categoryChanged) {
            // Update both old and new categories
            categoryService.updateCategoryProductCount(oldCategoryId);
            categoryService.updateCategoryProductCount(category.getId());
        } else if (activeStatusChanged) {
            // Only update current category if active status changed
            categoryService.updateCategoryProductCount(category.getId());
        }
        
        return savedProduct;
    }
    
    public void deleteProduct(Long id) {
        System.out.println("Attempting to delete product with ID: " + id);
        
        Product product = productRepository.findById(id)
                .orElseThrow(() -> {
                    System.err.println("Product not found with ID: " + id);
                    return new RuntimeException("Produit non trouvé avec l'ID: " + id);
                });
        
        System.out.println("Found product: " + product.getName() + " with ID: " + id);
        
        // Store category ID and active status before deletion
        Long categoryId = product.getCategory().getId();
        Boolean wasActive = product.getActive();
        
        // Delete all product images (including physical files) before deleting the product
        try {
            productImageService.deleteImagesByProductId(id);
            System.out.println("ProductService: Deleted all images for product " + id);
        } catch (Exception e) {
            System.err.println("ProductService: Error deleting product images: " + e.getMessage());
            e.printStackTrace();
            // Continue with product deletion even if image deletion fails
        }
        
        productRepository.delete(product);
        System.out.println("Product deleted successfully with ID: " + id);
        
        // Update category product count if product was active
        if (wasActive) {
            categoryService.updateCategoryProductCount(categoryId);
            System.out.println("Updated category product count for category ID: " + categoryId);
        }
    }
    
    public Product addImageToProduct(Long productId, ProductImage image) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Produit non trouvé avec l'ID: " + productId));
        
        // Initialize collections to avoid lazy loading issues
        initializeLazyCollections(product);
        
        image.setProduct(product);
        product.getImages().add(image);
        
        Product savedProduct = productRepository.save(product);
        initializeLazyCollections(savedProduct);
        return savedProduct;
    }
    
    public Product addColorToProduct(Long productId, ProductColor color) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Produit non trouvé avec l'ID: " + productId));
        
        // Initialize collections to avoid lazy loading issues
        initializeLazyCollections(product);
        
        color.setProduct(product);
        product.getAvailableColors().add(color);
        
        Product savedProduct = productRepository.save(product);
        initializeLazyCollections(savedProduct);
        return savedProduct;
    }
    
    public void removeImageFromProduct(Long productId, Long imageId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Produit non trouvé avec l'ID: " + productId));
        
        // Initialize collections to avoid lazy loading issues
        initializeLazyCollections(product);
        
        product.getImages().removeIf(image -> image.getId().equals(imageId));
        productRepository.save(product);
    }
    
    public void removeColorFromProduct(Long productId, Long colorId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Produit non trouvé avec l'ID: " + productId));
        
        // Initialize collections to avoid lazy loading issues
        initializeLazyCollections(product);
        
        product.getAvailableColors().removeIf(color -> color.getId().equals(colorId));
        productRepository.save(product);
    }
    
    /**
     * Helper method to initialize lazy collections within the transaction
     */
    private void initializeLazyCollections(Product product) {
        // Initialize lazy collections
        if (product.getImages() != null) {
            product.getImages().size(); // Force initialization
        }
        if (product.getAvailableColors() != null) {
            product.getAvailableColors().size(); // Force initialization
        }
        if (product.getOrderItems() != null) {
            product.getOrderItems().size(); // Force initialization
        }
        if (product.getPackProducts() != null) {
            product.getPackProducts().size(); // Force initialization
        }
        if (product.getReviews() != null) {
            product.getReviews().size(); // Force initialization
        }
        
        // Category and DeliveryCompany are eagerly loaded, so no need to initialize them
    }
    
    // Active/Inactive Product Methods
    @Transactional(readOnly = true)
    public Page<Product> getActiveProducts(Pageable pageable) {
        Page<Product> products = productRepository.findActiveProducts(pageable);
        // For list views, skip lazy collection initialization for performance
        // Only initialize when viewing individual products
        return products;
    }
    
    @Transactional(readOnly = true)
    public Page<Product> getInactiveProducts(Pageable pageable) {
        Page<Product> products = productRepository.findInactiveProducts(pageable);
        products.getContent().forEach(this::initializeLazyCollections);
        return products;
    }
    
    @Transactional(readOnly = true)
    public Page<Product> getActiveProductsByCategory(String categorySlug, Pageable pageable) {
        Page<Product> products = productRepository.findActiveProductsByCategorySlug(categorySlug, pageable);
        products.getContent().forEach(this::initializeLazyCollections);
        return products;
    }
    
    @Transactional(readOnly = true)
    public List<Product> getActiveFeaturedProducts() {
        List<Product> products = productRepository.findActiveFeaturedProducts();
        products.forEach(this::initializeLazyCollections);
        return products;
    }
    
    @Transactional(readOnly = true)
    public Page<Product> getActiveInStockProducts(Pageable pageable) {
        Page<Product> products = productRepository.findActiveInStockProducts(pageable);
        products.getContent().forEach(this::initializeLazyCollections);
        return products;
    }
    
    @Transactional(readOnly = true)
    public Page<Product> searchActiveProducts(String search, String categorySlug, 
                                            BigDecimal minPrice, BigDecimal maxPrice, 
                                            Boolean inStock, Pageable pageable) {
        Page<Product> products = productRepository.findActiveProductsWithFilters(search, categorySlug, minPrice, maxPrice, inStock, pageable);
        products.getContent().forEach(this::initializeLazyCollections);
        return products;
    }
    
    @Transactional(readOnly = true)
    public List<Product> getActiveProductsByCategoryId(Long categoryId) {
        List<Product> products = productRepository.findActiveProductsByCategoryId(categoryId);
        products.forEach(this::initializeLazyCollections);
        return products;
    }
    
    @Transactional(readOnly = true)
    public List<Product> getActiveTopRatedProducts(Pageable pageable) {
        List<Product> products = productRepository.findActiveTopRatedProducts(pageable).getContent();
        products.forEach(this::initializeLazyCollections);
        return products;
    }
    
    @Transactional(readOnly = true)
    public List<Product> getActiveDiscountedProducts() {
        List<Product> products = productRepository.findActiveDiscountedProducts();
        products.forEach(this::initializeLazyCollections);
        return products;
    }
    
    public Product toggleProductStatus(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Produit non trouvé avec l'ID: " + id));
        
        product.setActive(!product.getActive());
        Product savedProduct = productRepository.save(product);
        initializeLazyCollections(savedProduct);
        
        // Update category product count
        categoryService.updateCategoryProductCount(savedProduct.getCategory().getId());
        
        return savedProduct;
    }
    
    public Product activateProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Produit non trouvé avec l'ID: " + id));
        
        product.setActive(true);
        Product savedProduct = productRepository.save(product);
        initializeLazyCollections(savedProduct);
        
        // Update category product count
        categoryService.updateCategoryProductCount(savedProduct.getCategory().getId());
        
        return savedProduct;
    }
    
    public Product deactivateProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Produit non trouvé avec l'ID: " + id));
        
        product.setActive(false);
        Product savedProduct = productRepository.save(product);
        initializeLazyCollections(savedProduct);
        
        // Update category product count
        categoryService.updateCategoryProductCount(savedProduct.getCategory().getId());
        
        return savedProduct;
    }
    
    @Transactional(readOnly = true)
    public long getActiveProductsCount() {
        return productRepository.countActiveProducts();
    }
    
    @Transactional(readOnly = true)
    public long getInactiveProductsCount() {
        return productRepository.countInactiveProducts();
    }
    
    @Transactional(readOnly = true)
    public long getActiveProductsCountByCategory(Long categoryId) {
        return productRepository.countActiveProductsByCategoryId(categoryId);
    }
    
    @Transactional(readOnly = true)
    public Map<String, Object> getProductsStatistics() {
        Map<String, Object> stats = new HashMap<>();
        
        long totalProducts = productRepository.countAllProducts();
        long activeProducts = productRepository.countActiveProducts();
        
        stats.put("totalProducts", totalProducts);
        stats.put("activeProducts", activeProducts);
        
        // Calculate trend percentage
        // Since we don't have created_at field, we'll calculate trend based on
        // the ratio of active to total products, comparing to a baseline
        // For a simple trend, we can use: (activeProducts / totalProducts) * 100 as baseline
        // Then compare current ratio to previous period if we had historical data
        // For now, we'll return 0 as default - can be enhanced when historical tracking is added
        double trendPercentage = 0.0;
        boolean isPositive = true;
        
        // If you want to calculate a simple trend, you could:
        // - Store previous month's active count in a separate table
        // - Or calculate based on product status changes
        // For now, returning 0 as default
        
        stats.put("trendPercentage", Math.abs(trendPercentage));
        stats.put("isPositive", isPositive);
        
        return stats;
    }
    
    // Similar products methods
    @Transactional(readOnly = true)
    public List<Product> getActiveSimilarProductsByCategoryId(Long categoryId, Long productId) {
        List<Product> products = productRepository.findActiveSimilarProductsByCategoryId(categoryId, productId);
        products.forEach(this::initializeLazyCollections);
        return products;
    }
    
    @Transactional(readOnly = true)
    public List<Product> getActiveSimilarProductsByCategorySlug(String categorySlug, Long productId) {
        List<Product> products = productRepository.findActiveSimilarProductsByCategorySlug(categorySlug, productId);
        products.forEach(this::initializeLazyCollections);
        return products;
    }
    
    /**
     * Assign a delivery company to a product
     */
    public Product assignDeliveryCompany(Long productId, Long deliveryCompanyId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Produit non trouvé avec l'ID: " + productId));
        
        if (deliveryCompanyId != null) {
            DeliveryCompany deliveryCompany = deliveryCompanyRepository.findById(deliveryCompanyId)
                    .orElseThrow(() -> new RuntimeException("Compagnie de livraison non trouvée avec l'ID: " + deliveryCompanyId));
            product.setDeliveryCompany(deliveryCompany);
        } else {
            product.setDeliveryCompany(null);
        }
        
        Product savedProduct = productRepository.save(product);
        initializeLazyCollections(savedProduct);
        return savedProduct;
    }
    
    /**
     * Get products by delivery company
     */
    @Transactional(readOnly = true)
    public List<Product> getProductsByDeliveryCompany(Long deliveryCompanyId) {
        List<Product> products = productRepository.findAll();
        return products.stream()
                .filter(product -> product.getDeliveryCompany() != null && 
                        product.getDeliveryCompany().getId().equals(deliveryCompanyId))
                .collect(Collectors.toList());
    }
    
    /**
     * Get products without delivery company
     */
    @Transactional(readOnly = true)
    public List<Product> getProductsWithoutDeliveryCompany() {
        List<Product> products = productRepository.findAll();
        return products.stream()
                .filter(product -> product.getDeliveryCompany() == null)
                .collect(Collectors.toList());
    }
    
    /**
     * Get products by promotion ID
     * Returns all active products that are applicable to the given promotion
     */
    @Transactional(readOnly = true)
    public List<Product> getProductsByPromotionId(Long promotionId) {
        Optional<Promotion> promotionOpt = promotionService.getPromotionById(promotionId);
        if (promotionOpt.isEmpty()) {
            return new ArrayList<>();
        }
        
        Promotion promotion = promotionOpt.get();
        List<Product> products = new ArrayList<>();
        
        // Check if promotion is active and valid
        LocalDateTime now = LocalDateTime.now();
        if (!promotion.getIsActive() || 
            now.isBefore(promotion.getValidFrom()) || 
            now.isAfter(promotion.getValidUntil())) {
            return new ArrayList<>();
        }
        
        // Get products based on promotion scope
        if (promotion.getScope() == null || promotion.getScope() == Promotion.PromotionScope.ALL_PRODUCTS) {
            // Return all active products
            Pageable pageable = PageRequest.of(0, 10000); // Get all products
            products = getActiveProducts(pageable).getContent();
        } else if (promotion.getScope() == Promotion.PromotionScope.SPECIFIC_PRODUCTS) {
            // Return only the specific products in the promotion
            if (promotion.getApplicableProducts() != null && !promotion.getApplicableProducts().isEmpty()) {
                // Initialize lazy collection
                promotion.getApplicableProducts().size();
                products = promotion.getApplicableProducts().stream()
                    .filter(Product::getActive)
                    .collect(Collectors.toList());
                products.forEach(this::initializeLazyCollections);
            }
        } else if (promotion.getScope() == Promotion.PromotionScope.SPECIFIC_CATEGORIES) {
            // Return all active products in the specified categories
            if (promotion.getApplicableCategories() != null && !promotion.getApplicableCategories().isEmpty()) {
                // Initialize lazy collection
                promotion.getApplicableCategories().size();
                for (Category category : promotion.getApplicableCategories()) {
                    List<Product> categoryProducts = getActiveProductsByCategoryId(category.getId());
                    products.addAll(categoryProducts);
                }
            }
        }
        // Note: ALL_PACKS scope is not handled here as this is for products only
        
        return products;
    }
}
