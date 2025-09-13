package com.amrane.site_backend.service;

import com.amrane.site_backend.entity.Category;
import com.amrane.site_backend.entity.Product;
import com.amrane.site_backend.entity.ProductColor;
import com.amrane.site_backend.entity.ProductImage;
import com.amrane.site_backend.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class ProductService {
    
    @Autowired
    private ProductRepository productRepository;
    
    @Autowired
    private CategoryService categoryService;
    
    @Transactional(readOnly = true)
    public Page<Product> getAllProducts(Pageable pageable) {
        Page<Product> products = productRepository.findAll(pageable);
        // Force initialization of lazy collections
        products.getContent().forEach(this::initializeLazyCollections);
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
        
        return productRepository.save(product);
    }
    
    public Product updateProduct(Long id, Product productDetails) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Produit non trouvé avec l'ID: " + id));
        
        // Vérifier que la catégorie existe
        Category category = categoryService.getCategoryEntityById(productDetails.getCategory().getId())
                .orElseThrow(() -> new RuntimeException("Catégorie non trouvée"));
        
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
        product.setCategory(category);
        
        return productRepository.save(product);
    }
    
    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Produit non trouvé avec l'ID: " + id));
        
        productRepository.delete(product);
    }
    
    public Product addImageToProduct(Long productId, ProductImage image) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Produit non trouvé avec l'ID: " + productId));
        
        image.setProduct(product);
        product.getImages().add(image);
        
        return productRepository.save(product);
    }
    
    public Product addColorToProduct(Long productId, ProductColor color) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Produit non trouvé avec l'ID: " + productId));
        
        color.setProduct(product);
        product.getAvailableColors().add(color);
        
        return productRepository.save(product);
    }
    
    public void removeImageFromProduct(Long productId, Long imageId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Produit non trouvé avec l'ID: " + productId));
        
        product.getImages().removeIf(image -> image.getId().equals(imageId));
        productRepository.save(product);
    }
    
    public void removeColorFromProduct(Long productId, Long colorId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Produit non trouvé avec l'ID: " + productId));
        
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
        
        // Category is now eagerly loaded, so no need to initialize it
    }
}
