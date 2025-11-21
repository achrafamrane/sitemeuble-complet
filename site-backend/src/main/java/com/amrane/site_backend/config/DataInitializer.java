package com.amrane.site_backend.config;

import com.amrane.site_backend.entity.*;
import com.amrane.site_backend.dto.*;
import com.amrane.site_backend.repository.AdminUserRepository;
import com.amrane.site_backend.service.*;
import com.amrane.site_backend.repository.DeliveryCompanyRepository;
import com.amrane.site_backend.repository.ProductColorRepository;
import com.amrane.site_backend.repository.WilayaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

@Component
@org.springframework.context.annotation.DependsOn({"productService", "categoryService", "mappingService", "clientServiceService"})
public class DataInitializer implements CommandLineRunner {
    
    @Autowired
    private CategoryService categoryService;
    
    @Autowired
    private ProductService productService;
    
    @Autowired
    private PromotionService promotionService;
    
    @Autowired
    private PackService packService;
    
    @Autowired
    private WilayaService wilayaService;
    
    @Autowired
    private ProductColorRepository productColorRepository;
    
    @Autowired
    private ReviewService reviewService;
    
    @Autowired
    private DeliveryCompanyService deliveryCompanyService;
    
    @Autowired
    private DeliveryCompanyRepository deliveryCompanyRepository;
    
    @Autowired
    private DeliveryPriceService deliveryPriceService;
    
    @Autowired
    private WilayaRepository wilayaRepository;
    
    @Autowired
    private ClientServiceService clientServiceService;
    
    @Autowired
    private AdminUserRepository adminUserRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Override
    public void run(String... args) throws Exception {
        System.out.println("DataInitializer: Starting initialization...");
        
        // Create default admin user if not exists
        if (adminUserRepository.findByUsername("admin").isEmpty()) {
            AdminUser adminUser = new AdminUser();
            adminUser.setUsername("admin");
            adminUser.setEmail("admin@example.com");
            adminUser.setPassword(passwordEncoder.encode("admin123"));
            adminUser.setFirstName("Admin");
            adminUser.setLastName("User");
            adminUser.setActive(true);
            adminUserRepository.save(adminUser);
            System.out.println("Default admin user created: admin/admin123");
        }
        
        try {
            // Initialiser les données seulement si la base est vide
            System.out.println("DataInitializer: Checking if categories are empty...");
            List<CategoryDTO> existingCategories = categoryService.getAllCategories();
            System.out.println("DataInitializer: Found " + existingCategories.size() + " existing categories");
            
            // Check if products exist
            long productCount = productService.getActiveProductsCount();
            System.out.println("DataInitializer: Found " + productCount + " existing products");
            
            if (existingCategories.isEmpty() || productCount == 0) {
                System.out.println("DataInitializer: No categories or products found, initializing data...");
                initializeData();
            } else {
                System.out.println("DataInitializer: Categories and products already exist, skipping initialization");
            }
        } catch (Exception e) {
            System.err.println("DataInitializer: Error checking categories/products: " + e.getMessage());
            e.printStackTrace();
        }
        
        try {
            // Check if products exist and create them if needed
            long productCount = productService.getActiveProductsCount();
            System.out.println("DataInitializer: Checking products - found " + productCount + " existing products");
            
            if (productCount == 0) {
                System.out.println("DataInitializer: No products found, creating products...");
                // Ensure categories exist before creating products
                List<CategoryDTO> existingCategories = categoryService.getAllCategories();
//                if (existingCategories.isEmpty()) {
//                    System.out.println("DataInitializer: No categories found, creating categories first...");
//                    createCategories();
//                }
//                // Ensure delivery companies exist before creating products
//                long deliveryCompanyCount = deliveryCompanyService.getDeliveryCompaniesCount();
//                if (deliveryCompanyCount == 0) {
//                    System.out.println("DataInitializer: No delivery companies found, creating delivery companies first...");
//                    initializeDeliveryCompanies();
//                }
//                createProducts();
//                createPacks();
            } else {
                System.out.println("DataInitializer: Products already exist, skipping product creation");
            }
            
        } catch (Exception e) {
            System.err.println("DataInitializer: Error checking/creating products: " + e.getMessage());
            e.printStackTrace();
        }
        
        try {
            // Initialiser les wilayas si la base est vide
            System.out.println("DataInitializer: Checking if wilayas are empty...");
            long wilayaCount = wilayaService.getWilayasCount();
            System.out.println("DataInitializer: Found " + wilayaCount + " existing wilayas");
            
            if (wilayaCount == 0) {
                System.out.println("DataInitializer: No wilayas found, initializing wilayas...");
                initializeWilayas();
            } else {
                System.out.println("DataInitializer: Wilayas already exist, skipping initialization");
            }
        } catch (Exception e) {
            System.err.println("DataInitializer: Error checking wilayas: " + e.getMessage());
            e.printStackTrace();
        }
        
        try {
            // Initialiser les compagnies de livraison si la base est vide
            System.out.println("DataInitializer: Checking if delivery companies are empty...");
            long deliveryCompanyCount = deliveryCompanyService.getDeliveryCompaniesCount();
            System.out.println("DataInitializer: Found " + deliveryCompanyCount + " existing delivery companies");
            
//            if (deliveryCompanyCount == 0) {
//                System.out.println("DataInitializer: No delivery companies found, initializing delivery companies...");
//                initializeDeliveryCompanies();
//            } else {
//                System.out.println("DataInitializer: Delivery companies already exist, skipping initialization");
//            }
        } catch (Exception e) {
            System.err.println("DataInitializer: Error checking delivery companies: " + e.getMessage());
            e.printStackTrace();
        }
        
        try {
            // Initialize delivery prices
            System.out.println("DataInitializer: Checking if delivery prices exist...");
            long deliveryPriceCount = deliveryPriceService.getActiveDeliveryPricesCount();
            System.out.println("DataInitializer: Found " + deliveryPriceCount + " existing delivery prices");
            
//            if (deliveryPriceCount == 0) {
//                System.out.println("DataInitializer: No delivery prices found, initializing delivery prices...");
//                initializeDeliveryPrices();
//            } else {
//                System.out.println("DataInitializer: Delivery prices already exist, skipping initialization");
//            }
        } catch (Exception e) {
            System.err.println("DataInitializer: Error checking/creating delivery prices: " + e.getMessage());
            e.printStackTrace();
        }
        
//        try {
//            // Create sample reviews
//            System.out.println("DataInitializer: Creating sample reviews...");
//            createSampleReviews();
//        } catch (Exception e) {
//            System.err.println("DataInitializer: Error creating sample reviews: " + e.getMessage());
//            e.printStackTrace();
//        }
//
//        try {
//            // Initialize client service data
//            System.out.println("DataInitializer: Initializing client service data...");
//            initializeClientServiceData();
//        } catch (Exception e) {
//            System.err.println("DataInitializer: Error initializing client service data: " + e.getMessage());
//            e.printStackTrace();
//        }
//
//        try {
//            // Recalculate category product counts
//            System.out.println("DataInitializer: Recalculating category product counts...");
//            categoryService.updateAllCategoryProductCounts();
//            System.out.println("DataInitializer: Category product counts updated successfully");
//        } catch (Exception e) {
//            System.err.println("DataInitializer: Error recalculating category product counts: " + e.getMessage());
//            e.printStackTrace();
//        }
//
//        System.out.println("DataInitializer: Initialization completed!");
    }
    
    private void initializeData() {
//        System.out.println("Initialisation des données de démonstration...");
//
//        // Créer les catégories
//        createCategories();
//
//        // Créer les produits
//        createProducts();
//
//        // Créer les promotions
//        createPromotions();
//
//        // Créer les packs
//        createPacks();
//
//        System.out.println("Données initialisées avec succès !");
    }
    
    /**
     * Helper method to convert CategoryDTO to Category entity
     */
//    private Category convertCategoryDTOToEntity(CategoryDTO categoryDTO) {
//        if (categoryDTO == null) {
//            return null;
//        }
//
//        Category category = new Category();
//        category.setId(categoryDTO.getId());
//        category.setName(categoryDTO.getName());
//        category.setDescription(categoryDTO.getDescription());
//        category.setImage(categoryDTO.getImage());
//        category.setIcon(categoryDTO.getIcon());
//        category.setProductCount(categoryDTO.getProductCount());
//        category.setSlug(categoryDTO.getSlug());
//        category.setActive(categoryDTO.getActive());
//        return category;
//    }
//
//    private void createCategories() {
//        System.out.println("Creating categories...");
//
//        // Create CategoryDTOs with the same data as the frontend
//        CategoryDTO[] categories = {
//            new CategoryDTO(null, "Chambres à coucher", "Meubles pour chambres à coucher modernes et élégantes",
//                        "/placeholder.svg?height=300&width=300&text=Bedroom", "🛏️", 25, "chambres-a-coucher"),
//            new CategoryDTO(null, "Canapés", "Canapés confortables pour votre salon",
//                        "/placeholder.svg?height=300&width=300&text=Sofas", "🛋️", 18, "canapes"),
//            new CategoryDTO(null, "Portes chaussures", "Solutions de rangement pour vos chaussures",
//                        "/placeholder.svg?height=300&width=300&text=Shoe+Cabinet", "👠", 12, "portes-chaussures"),
//            new CategoryDTO(null, "Éléments de cuisine", "Meubles et accessoires pour votre cuisine",
//                        "/placeholder.svg?height=300&width=300&text=Kitchen", "🍳", 30, "elements-cuisine"),
//            new CategoryDTO(null, "Meubles TV", "Meubles TV modernes et fonctionnels",
//                        "/placeholder.svg?height=300&width=300&text=TV+Unit", "📺", 15, "meubles-tv"),
//            new CategoryDTO(null, "Tables avec canapés", "Ensembles tables et canapés assortis",
//                        "/placeholder.svg?height=300&width=300&text=Table+Sofa", "🪑", 8, "tables-canapes"),
//            new CategoryDTO(null, "Bureaux", "Meubles de bureau pour un espace de travail optimal",
//                        "/placeholder.svg?height=300&width=300&text=Office", "💼", 20, "bureaux"),
//            new CategoryDTO(null, "Lits bébé", "Lits et meubles sécurisés pour bébés",
//                        "/placeholder.svg?height=300&width=300&text=Baby+Crib", "👶", 10, "lits-bebe"),
//            new CategoryDTO(null, "Armoires", "Armoires spacieuses et élégantes",
//                        "/placeholder.svg?height=300&width=300&text=Wardrobe", "🚪", 22, "armoires"),
//            new CategoryDTO(null, "Tables Basses", "Tables basses design pour votre salon",
//                        "/placeholder.svg?height=300&width=300&text=Coffee+Table", "☕", 16, "tables-basses"),
//            new CategoryDTO(null, "Ensembles", "Ensembles de meubles coordonnés",
//                        "/placeholder.svg?height=300&width=300&text=Ensemble", "🏠", 14, "ensembles")
//        };
//
//        for (CategoryDTO categoryDTO : categories) {
//            try {
//                categoryService.createCategory(categoryDTO);
//                System.out.println("Created category: " + categoryDTO.getName());
//            } catch (Exception e) {
//                System.err.println("Error creating category " + categoryDTO.getName() + ": " + e.getMessage());
//            }
//        }
//
//        System.out.println("Categories creation completed!");
//    }
    
//    private void createProducts() {
//        System.out.println("DataInitializer: Starting product creation...");
//
//        // Récupérer les catégories - convert DTOs to entities for Product creation
//        CategoryDTO canapesDTO = categoryService.getCategoryBySlug("canapes").orElse(null);
//        CategoryDTO tablesBassesDTO = categoryService.getCategoryBySlug("tables-basses").orElse(null);
//        CategoryDTO armoiresDTO = categoryService.getCategoryBySlug("armoires").orElse(null);
//        CategoryDTO bureauxDTO = categoryService.getCategoryBySlug("bureaux").orElse(null);
//        CategoryDTO chambresDTO = categoryService.getCategoryBySlug("chambres-a-coucher").orElse(null);
//        CategoryDTO ensemblesDTO = categoryService.getCategoryBySlug("ensembles").orElse(null);
//
//        // Check if all required categories exist
//        if (canapesDTO == null || tablesBassesDTO == null || armoiresDTO == null ||
//            bureauxDTO == null || chambresDTO == null || ensemblesDTO == null) {
//            System.err.println("DataInitializer: Error - Some categories are missing!");
//            System.err.println("Canapes: " + (canapesDTO != null ? "OK" : "MISSING"));
//            System.err.println("Tables basses: " + (tablesBassesDTO != null ? "OK" : "MISSING"));
//            System.err.println("Armoires: " + (armoiresDTO != null ? "OK" : "MISSING"));
//            System.err.println("Bureaux: " + (bureauxDTO != null ? "OK" : "MISSING"));
//            System.err.println("Chambres: " + (chambresDTO != null ? "OK" : "MISSING"));
//            System.err.println("Ensembles: " + (ensemblesDTO != null ? "OK" : "MISSING"));
//            return;
//        }
//
//        // Convert DTOs to entities
//        Category canapes = convertCategoryDTOToEntity(canapesDTO);
//        Category tablesBasses = convertCategoryDTOToEntity(tablesBassesDTO);
//        Category armoires = convertCategoryDTOToEntity(armoiresDTO);
//        Category bureaux = convertCategoryDTOToEntity(bureauxDTO);
//        Category chambres = convertCategoryDTOToEntity(chambresDTO);
//        Category ensembles = convertCategoryDTOToEntity(ensemblesDTO);
//
//        // Get delivery companies for assignment
//        List<DeliveryCompanyDTO> deliveryCompanies = deliveryCompanyService.getAllDeliveryCompanies();
//        System.out.println("DataInitializer: Found " + deliveryCompanies.size() + " delivery companies for assignment");
//
//        Product[] products = {
//            new Product(null, "Canapé d'angle moderne",
//                       "Canapé d'angle spacieux et confortable avec revêtement en tissu de haute qualité. Parfait pour les grands salons, il offre un excellent confort et un design contemporain.",
//                       new BigDecimal("89000"), new BigDecimal("75000"), new BigDecimal("89000"),
//                       "/placeholder.svg?height=400&width=400&text=Canapé+moderne", true, new BigDecimal("4.5"), 24, true,
//                       "Dimensions: 220 x 160 x 85 cm\nMatériau: Tissu polyester\nPoids: 45 kg\nGarantie: 2 ans",
//                       "Coussins déhoussables, Structure en bois massif, Mousse haute densité, Pieds antidérapants",
//                       "220 x 160 x 85 cm", "Tissu polyester", null, null, null, "Moderne", null, "Salon, séjour",
//                       ConditionPaiement.APRES_LIVRAISON, true, canapes, null, null, null, null, null, null),
//
//            new Product(null, "Canapé 3 places en cuir",
//                       "Canapé 3 places élégant en cuir véritable. Design classique et intemporel qui apporte du raffinement à votre salon.",
//                       new BigDecimal("95000"), new BigDecimal("85000"), new BigDecimal("95000"),
//                       "/placeholder.svg?height=400&width=400&text=Canapé+cuir", true, new BigDecimal("4.7"), 32, true,
//                       "Dimensions: 200 x 90 x 85 cm\nMatériau: Cuir véritable\nPoids: 55 kg\nGarantie: 3 ans",
//                       "Cuir véritable, Structure en bois massif, Mousse haute densité, Pieds en métal",
//                       "200 x 90 x 85 cm", "Cuir véritable", null, null, null, "Classique", null, "Salon, séjour",
//                       ConditionPaiement.APRES_LIVRAISON, true, canapes, null, null, null, null, null, null),
//
//            new Product(null, "Canapé convertible 2 places",
//                       "Canapé convertible 2 places qui se transforme en lit d'appoint. Idéal pour les petits espaces et les invités.",
//                       new BigDecimal("65000"), new BigDecimal("55000"), new BigDecimal("65000"),
//                       "/placeholder.svg?height=400&width=400&text=Canapé+convertible", true, new BigDecimal("4.3"), 19, true,
//                       "Dimensions: 160 x 90 x 85 cm (lit: 160 x 200 cm)\nMatériau: Tissu résistant\nPoids: 40 kg\nGarantie: 2 ans",
//                       "Mécanisme convertible, Tissu résistant, Mousse haute densité, Pieds antidérapants",
//                       "160 x 90 x 85 cm", "Tissu résistant", null, null, null, "Moderne", null, "Salon, chambre d'amis",
//                       ConditionPaiement.SUR_COMMANDE, true, canapes, null, null, null, null, null, null),
//
//            new Product(null, "Canapé en L design",
//                       "Canapé en L moderne avec design épuré. Parfait pour les espaces contemporains, il allie confort et esthétique.",
//                       new BigDecimal("78000"), new BigDecimal("68000"), new BigDecimal("78000"),
//                       "/placeholder.svg?height=400&width=400&text=Canapé+L", true, new BigDecimal("4.4"), 26, true,
//                       "Dimensions: 240 x 180 x 85 cm\nMatériau: Tissu microfibre\nPoids: 50 kg\nGarantie: 2 ans",
//                       "Forme en L, Tissu microfibre, Structure en bois massif, Mousse haute densité",
//                       "240 x 180 x 85 cm", "Tissu microfibre", null, null, null, "Moderne", null, "Salon, séjour",
//                       ConditionPaiement.APRES_LIVRAISON, true, canapes, null, null, null, null, null, null),
//
//            new Product(null, "Table basse en verre trempé",
//                       "Table basse élégante avec plateau en verre trempé et pieds en métal chromé. Design moderne et minimaliste qui s'adapte à tous les intérieurs.",
//                       new BigDecimal("25000"), null, new BigDecimal("25000"),
//                       "/placeholder.svg?height=400&width=400&text=Table+basse", true, new BigDecimal("4.2"), 18, true,
//                       "Dimensions: 120 x 60 x 45 cm\nMatériau: Verre trempé, métal chromé\nPoids: 25 kg\nGarantie: 1 an",
//                       "Verre sécurit, Pieds antidérapants, Facile à nettoyer, Design moderne",
//                       "120 x 60 x 45 cm", "Verre trempé, métal chromé", null, null, null, "Minimaliste", null, "Salon, bureau",
//                       ConditionPaiement.SUR_COMMANDE, true, tablesBasses, null, null, null, null, null, null),
//
//            new Product(null, "Table basse en bois massif",
//                       "Table basse en bois massif de chêne avec finition naturelle. Apporte chaleur et authenticité à votre salon.",
//                       new BigDecimal("35000"), new BigDecimal("30000"), new BigDecimal("35000"),
//                       "/placeholder.svg?height=400&width=400&text=Table+bois", true, new BigDecimal("4.6"), 22, true,
//                       "Dimensions: 130 x 70 x 45 cm\nMatériau: Bois de chêne massif\nPoids: 35 kg\nGarantie: 2 ans",
//                       "Bois massif, Finition naturelle, Pieds en bois, Surface traitée",
//                       "130 x 70 x 45 cm", "Bois de chêne massif", null, null, null, "Rustique", null, "Salon, séjour",
//                       ConditionPaiement.APRES_LIVRAISON, true, tablesBasses, null, null, null, null, null, null),
//
//            new Product(null, "Table basse avec rangement",
//                       "Table basse moderne avec compartiments de rangement intégrés. Idéale pour organiser vos magazines et objets du quotidien.",
//                       new BigDecimal("28000"), null, new BigDecimal("28000"),
//                       "/placeholder.svg?height=400&width=400&text=Table+rangement", true, new BigDecimal("4.1"), 15, true,
//                       "Dimensions: 110 x 55 x 40 cm\nMatériau: MDF laqué\nPoids: 20 kg\nGarantie: 1 an",
//                       "Compartiments de rangement, MDF laqué, Pieds en métal, Design fonctionnel",
//                       "110 x 55 x 40 cm", "MDF laqué", null, null, null, "Moderne", "Compartiments de rangement", "Salon, bureau",
//                       ConditionPaiement.SUR_COMMANDE, true, tablesBasses, null, null, null, null, null, null),
//
//            new Product(null, "Armoire 3 portes avec miroir",
//                       "Grande armoire avec 3 portes, étagères ajustables et barre de penderie. Une porte avec miroir intégré pour plus de praticité.",
//                       new BigDecimal("65000"), new BigDecimal("55000"), new BigDecimal("65000"),
//                       "/placeholder.svg?height=400&width=400&text=Armoire+3+portes", true, new BigDecimal("4.7"), 31, false,
//                       "Dimensions: 180 x 200 x 60 cm\nMatériau: Panneau de particules mélaminé\nPoids: 85 kg\nGarantie: 3 ans",
//                       "3 portes battantes, Étageres ajustables, Barre de penderie, Miroir intégré",
//                       "180 x 200 x 60 cm", "Panneau de particules mélaminé", "3 portes", "Armoire penderie", null, "Classique", null, "Chambre, dressing",
//                       ConditionPaiement.AVANT_LIVRAISON, true, armoires, null, null, null, null, null, null),
//
//            new Product(null, "Bureau d'angle ergonomique",
//                       "Bureau d'angle spacieux avec tiroirs et espace de rangement optimisé. Idéal pour le télétravail ou les étudiants.",
//                       new BigDecimal("45000"), null, new BigDecimal("45000"),
//                       "/placeholder.svg?height=400&width=400&text=Bureau+angle", false, new BigDecimal("4.3"), 12, true,
//                       "Dimensions: 140 x 120 x 75 cm\nMatériau: MDF laqué\nPoids: 35 kg\nGarantie: 2 ans",
//                       "Forme en L, 3 tiroirs, Passe-câbles, Surface anti-rayures",
//                       "140 x 120 x 75 cm", "MDF laqué", "3 tiroirs", null, null, "Moderne", "Tiroirs et étagères", "Bureau, étude",
//                       ConditionPaiement.SUR_COMMANDE, true, bureaux, null, null, null, null, null, null),
//
//            new Product(null, "Ensemble chambre complète",
//                       "Ensemble complet pour chambre : lit 160x200, 2 chevets, commode et armoire. Style moderne et élégant.",
//                       new BigDecimal("120000"), new BigDecimal("95000"), new BigDecimal("120000"),
//                       "/placeholder.svg?height=400&width=400&text=Chambre+complète", true, new BigDecimal("4.8"), 45, true,
//                       "Lit: 160 x 200 cm\nArmoire: 180 x 200 x 60 cm\nCommode: 120 x 80 x 45 cm\nMatériau: Panneau de particules mélaminé\nGarantie: 5 ans",
//                       "Lit avec tête de lit, 2 tables de chevet, Commode 6 tiroirs, Armoire 3 portes",
//                       "Lit: 160 x 200 cm", "Panneau de particules mélaminé", "Commode 6 tiroirs, Armoire 3 portes", null, null, "Moderne", "Armoire et commode", "Chambre à coucher",
//                       ConditionPaiement.APRES_LIVRAISON, true, chambres, null, null, null, null, null, null),
//
//            new Product(null, "Ensemble salon complet",
//                       "Ensemble salon : canapé 3 places, 2 fauteuils, table basse et meuble TV. Harmonie parfaite pour votre salon.",
//                       new BigDecimal("150000"), new BigDecimal("125000"), new BigDecimal("150000"),
//                       "/placeholder.svg?height=400&width=400&text=Salon+complet", true, new BigDecimal("4.6"), 38, true,
//                       "Canapé: 200 x 90 x 85 cm\nFauteuils: 80 x 90 x 85 cm (x2)\nTable basse: 120 x 60 x 45 cm\nMeuble TV: 150 x 45 x 50 cm\nMatériau: Tissu et bois massif\nGarantie: 3 ans",
//                       "Canapé 3 places, 2 fauteuils assortis, Table basse, Meuble TV avec rangements",
//                       "Canapé: 200 x 90 x 85 cm", "Tissu et bois massif", null, null, null, "Moderne", "Meuble TV avec rangements", "Salon, séjour",
//                       ConditionPaiement.APRES_LIVRAISON, true, ensembles, null, null, null, null, null, null)
//        };
//
//        for (Product product : products) {
//            try {
//                // Assign delivery company before creating the product
//                DeliveryCompanyDTO selectedCompany = selectDeliveryCompanyForProduct(product, deliveryCompanies);
//                if (selectedCompany != null) {
//                    Optional<DeliveryCompany> deliveryCompanyEntity = deliveryCompanyRepository.findByNameIgnoreCase(selectedCompany.getName());
//                    if (deliveryCompanyEntity.isPresent()) {
//                        product.setDeliveryCompany(deliveryCompanyEntity.get());
//                        System.out.println("DataInitializer: Pre-assigning delivery company '" + selectedCompany.getName() + "' to product: " + product.getName());
//                    }
//                }
//
//                Product savedProduct = productService.createProduct(product);
//                System.out.println("DataInitializer: Successfully created product: " + savedProduct.getName());
//
//                // Add colors to the product
////                addColorsToProduct(savedProduct);
//            } catch (Exception e) {
//                System.err.println("DataInitializer: Error creating product '" + product.getName() + "': " + e.getMessage());
//                e.printStackTrace();
//            }
//        }
//
//        System.out.println("DataInitializer: Product creation completed!");
//    }
//
//    private void createPromotions() {
//        // Get category DTOs and convert to entities
//        CategoryDTO canapesDTO = categoryService.getCategoryBySlug("canapes").orElse(null);
//        CategoryDTO chambresDTO = categoryService.getCategoryBySlug("chambres-a-coucher").orElse(null);
//        CategoryDTO armoiresDTO = categoryService.getCategoryBySlug("armoires").orElse(null);
//        CategoryDTO cuisineDTO = categoryService.getCategoryBySlug("elements-cuisine").orElse(null);
//
//        Category canapes = convertCategoryDTOToEntity(canapesDTO);
//        Category chambres = convertCategoryDTOToEntity(chambresDTO);
//        Category armoires = convertCategoryDTOToEntity(armoiresDTO);
//        Category cuisine = convertCategoryDTOToEntity(cuisineDTO);
//
//        Promotion[] promotions = {
//            new Promotion(null, "Soldes d'été - 30% de réduction",
//                         "Profitez de 30% de réduction sur tous les canapés et fauteuils",
//                         "/placeholder.svg?height=300&width=400&text=Soldes+été",
//                         Promotion.PromotionType.PERCENTAGE, new BigDecimal("30"), "SUMMER30",
//                         LocalDateTime.now().minusDays(30), LocalDateTime.now().plusDays(30), true,
//                         new BigDecimal("50000"), Promotion.PromotionScope.SPECIFIC_CATEGORIES, Arrays.asList(canapes), Arrays.asList()),
//
//            new Promotion(null, "Livraison gratuite",
//                         "Livraison gratuite pour toute commande supérieure à 100 000 DA",
//                         "/placeholder.svg?height=300&width=400&text=Livraison+gratuite",
//                         Promotion.PromotionType.SHIPPING, new BigDecimal("0"), null,
//                         LocalDateTime.now().minusDays(365), LocalDateTime.now().plusDays(365), true,
//                         new BigDecimal("100000"), Promotion.PromotionScope.ALL_PRODUCTS, Arrays.asList(), Arrays.asList()),
//
//            new Promotion(null, "Offre spéciale chambres",
//                         "15% de réduction sur tous les meubles de chambre à coucher",
//                         "/placeholder.svg?height=300&width=400&text=Offre+chambre",
//                         Promotion.PromotionType.PERCENTAGE, new BigDecimal("15"), "BEDROOM15",
//                         LocalDateTime.now().minusDays(15), LocalDateTime.now().plusDays(15), true,
//                         new BigDecimal("30000"), Promotion.PromotionScope.SPECIFIC_CATEGORIES, Arrays.asList(chambres, armoires), Arrays.asList()),
//
//            new Promotion(null, "Pack cuisine -20%",
//                         "20% de réduction sur tous les éléments de cuisine",
//                         "/placeholder.svg?height=300&width=400&text=Pack+cuisine",
//                         Promotion.PromotionType.PERCENTAGE, new BigDecimal("20"), "KITCHEN20",
//                         LocalDateTime.now().minusDays(60), LocalDateTime.now().minusDays(30), false,
//                         new BigDecimal("40000"), Promotion.PromotionScope.SPECIFIC_CATEGORIES, Arrays.asList(cuisine), Arrays.asList())
//        };
//
//        for (Promotion promotion : promotions) {
//            promotionService.createPromotion(promotion);
//        }
//    }
//
//    private void createPacks() {
//        // Get delivery companies for assignment
//        List<DeliveryCompanyDTO> deliveryCompanies = deliveryCompanyService.getAllDeliveryCompanies();
//        System.out.println("DataInitializer: Found " + deliveryCompanies.size() + " delivery companies for pack assignment");
//
//        Pack[] packs = {
//            new Pack(null, "Pack Salon Complet",
//                    "Ensemble complet pour votre salon : canapé 3 places, table basse et meuble TV",
//                    "/placeholder.svg?height=300&width=600&text=Pack+Salon",
//                    new BigDecimal("199000"), new BigDecimal("159000"), new BigDecimal("40000"),
//                    "Canapé 3 places en tissu, Table basse en verre trempé, Meuble TV avec rangements, Livraison et montage inclus",
//                    "salon", true, LocalDateTime.now().plusDays(60), null, null),
//
//            new Pack(null, "Pack Chambre Parentale",
//                    "Tout le nécessaire pour une chambre moderne : lit, armoire et tables de chevet",
//                    "/placeholder.svg?height=300&width=600&text=Pack+Chambre",
//                    new BigDecimal("145000"), new BigDecimal("115000"), new BigDecimal("30000"),
//                    "Lit 160x200 avec tête de lit, Armoire 3 portes, 2 tables de chevet assorties, Matelas inclus",
//                    "bedroom", true, null, null, null),
//
//            new Pack(null, "Pack Bureau Professionnel",
//                    "Espace de travail complet avec bureau, chaise et rangements",
//                    "/placeholder.svg?height=300&width=600&text=Pack+Bureau",
//                    new BigDecimal("89000"), new BigDecimal("69000"), new BigDecimal("20000"),
//                    "Bureau d'angle avec tiroirs, Chaise ergonomique, Étageres murale, Lampe de bureau LED",
//                    "office", true, LocalDateTime.now().plusDays(30), null, null),
//
//            new Pack(null, "Pack Cuisine Moderne",
//                    "Éléments essentiels pour une cuisine fonctionnelle et moderne",
//                    "/placeholder.svg?height=300&width=600&text=Pack+Cuisine",
//                    new BigDecimal("250000"), new BigDecimal("199000"), new BigDecimal("51000"),
//                    "Éléments hauts et bas, Plan de travail en quartz, Électroménager intégré, Installation comprise",
//                    "kitchen", false, null, null, null)
//        };
//
//        for (Pack pack : packs) {
//            // Assign delivery company before creating the pack
//            DeliveryCompanyDTO selectedCompany = selectDeliveryCompanyForPack(pack, deliveryCompanies);
//            if (selectedCompany != null) {
//                Optional<DeliveryCompany> deliveryCompanyEntity = deliveryCompanyRepository.findByNameIgnoreCase(selectedCompany.getName());
//                if (deliveryCompanyEntity.isPresent()) {
//                    pack.setDeliveryCompany(deliveryCompanyEntity.get());
//                    System.out.println("DataInitializer: Pre-assigning delivery company '" + selectedCompany.getName() + "' to pack: " + pack.getName());
//                }
//            }
//
//            Pack savedPack = packService.createPack(pack);
//            System.out.println("DataInitializer: Created pack: " + savedPack.getName());
//        }
//    }
    
    private void initializeWilayas() {
        System.out.println("Initialisation des wilayas algériennes...");
        
        try {
            long count = wilayaService.getWilayasCount();
            System.out.println("Nombre de wilayas existantes: " + count);
            
            if (count > 0) {
                System.out.println("Les wilayas sont déjà initialisées, arrêt de l'initialisation.");
                return;
            }
        } catch (Exception e) {
            System.out.println("Erreur lors de la vérification des wilayas: " + e.getMessage());
        }
        
        // Créer les wilayas avec leurs communes
        Wilaya[] wilayas = {
            new Wilaya("01", "أدرار", Arrays.asList(
                "أدرار", "تاست", "شارويين", "رقان", "إن زغمير", "تيط", "قصر قدور", "تسابيت", "تيميمون", 
                "أولاد سعيد", "زاوية كنتة", "أولف", "تيمياوين", "تينركوك", "دلدول", "سالي", "أقبلي", 
                "متارفة", "أولاد عيسى", "بودة", "أوقروت", "تالمين", "برج باجي مختار", "سبع", 
                "أولاد أحمد تيمي", "فنوغيل", "تامنطيط", "تندوف"
            ), Region.SUD),
            new Wilaya("02", "الشلف", Arrays.asList(
                "الشلف", "تنس", "بنايرية", "الكريمية", "تاجنة", "تاوقريت", "بني حواء", "صبحة", "حرشون", 
                "أولاد فارس", "سيدي عكاشة", "بوقادير", "بني راشد", "تلعصة", "هرنفة", "وادي قوسين", 
                "الظهرة", "أولاد عباس", "سنجاس", "زبوجة", "وادي سلي", "أبو الحسن", "المرسى", "الشطية", 
                "سيدي عبد الرحمان", "موسادك", "الحجاج", "لبيض مجاجة", "وادي رهيو", "أولاد بن عبد القادر", 
                "بوزغاية", "عين مران", "أم الدروع", "بريرة", "بني بوعتاب"
            ), Region.OUEST),
            new Wilaya("03", "الأغواط", Arrays.asList(
                "الأغواط", "قصر الحيران", "بن ناصر بن شهرة", "سيدي مخلوف", "حاسي الدلاعة", "حاسي الرمل", 
                "عين ماضي", "تاجموت", "الخنق", "قلتة سيدي سعد", "عين سيدي علي", "البيضاء", "بريدة", 
                "الغيشة", "الحويطة", "سبقاق", "تاويالة", "تاجرونة", "أفلو", "العسافية", "وادي مرة", 
                "وادي مزي", "سيدي بوزيد", "البيضاء"
            ), Region.SUD),
            new Wilaya("04", "أم البواقي", Arrays.asList(
                "أم البواقي", "عين البيضاء", "عين مليلة", "بحير الشرقي", "العامرية", "سيقوس", "البلخي", 
                "عين بابوش", "بريش", "أولاد حملة", "ضلعة", "عين كرشة", "هنشير تومغاني", "الجازية", 
                "عين الديس", "فكيرينة", "سوق نعمان", "زورق", "الفجوج بوغرارة السعودي", "أولاد زواي", 
                "بير الشهداء", "قصر صباحي", "وادي نيني", "مسكيانة", "عين فكرون", "رحبات", "عين الزيتون", 
                "أولاد قاسم", "الحرملية"
            ), Region.EST),
            new Wilaya("05", "باتنة", Arrays.asList(
                "باتنة", "غسيرة", "معافة", "مروانة", "سريانة", "منعة", "المعذر", "تازولت", "نقاوس", 
                "قيقبة", "إينوغيسن", "عيون العصافير", "جرمة", "بيطام", "عبد القادر", "أريس", "كيمل", 
                "تيلاطو", "عين جاسر", "أولاد سلام", "تيغرغار", "عين ياقوت", "فسديس", "سفيان", "رحبات", 
                "تيغانمين", "لمسان", "قصر بلزمة", "سقانة", "إشمول", "فم الطوب", "بني فضالة الحقانية", 
                "وادي الماء", "تالخمت", "بوزينة", "شمورة", "وادي الشعبة", "تاكسلنت", "قصبات", "أولاد عوف", 
                "بومقر", "بريكة", "جزار", "تكوت", "عين التوتة", "هيدوسة", "ثنية العابد", "وادي تاقة", 
                "أولاد فاضل", "تيمقاد", "رأس العيون", "شير", "أولاد سي سليمان", "زانة البيضاء", "مدوكال", 
                "أولاد عمار", "الحاسي", "لازرو", "بومية", "بولهيلات", "لمسن"
            ), Region.NORD),
            new Wilaya("06", "بجاية", Arrays.asList(
                "بجاية", "أميزور", "فرعون", "تاوريرت إيغيل", "شلاطة", "تاموقرة", "تيمزريت", "سوق الثنين", 
                "مسيسنة", "تينبدار", "تيشي", "سمعون", "كنديرة", "تيفرة", "إغرام", "أمالو", "إغيل علي", 
                "فنايا", "تودجة", "درقينة", "سيدي عياد", "أوكاس", "بني جليل", "أدكار", "أكبو", "صدوق", 
                "تازمالت", "آيت رزين", "شميني", "سوق أوفلة", "تاسكريوت", "تيبان", "تالة حمزة", "برباشة", 
                "بني كسيلة", "أوزلاقن", "بوحمزة", "بني مليكش"
            ), Region.NORD),
            new Wilaya("07", "بسكرة", Arrays.asList(
                "بسكرة", "سيدي عقبة", "شتمة", "مشونش", "الكنتارة", "عين ناقة", "زريبة الوادي", "الفيض", 
                "تولقة", "ليوة", "ليشانة", "أولاد جلال", "سيدي خالد", "مليلي", "مزيرعة", "بوشقرون", 
                "الغروس", "الوطاية", "جمورة", "عين زعطوط", "الحجيرة", "خنقة سيدي ناجي", "أورلال", 
                "مخادمة", "الحوش", "برانيس", "برج بن عزوز", "مكونة", "دوسن", "الشعيبة", "أولاد حداد"

            ), Region.NORD),
            new Wilaya("08", "بشار", Arrays.asList(
                "بشار", "كنادسة", "لحمر", "بني عونيف", "تينودي", "أولاد خودير", "بوكايس", "مغويل", 
                "تابلبالة", "إغلي", "تاغيت", "الواتة", "بني إخليف", "كرزاز", "كسابي", "تامترت", 
                "بني عباس", "تينودي", "البيوض", "أولاد خودير", "أبادلة"
            ), Region.SUD),
            new Wilaya("09", "البليدة", Arrays.asList(
                "البليدة", "الشريعة", "بوفاريك", "الأربعاء", "وادي العليق", "بوقرة", "غوراية", "عين رومانة", 
                "الصومعة", "بوينان", "أولاد يعيش", "الشفة", "حمام ملوان", "بن خليل", "سوحان", "أولاد سلامة", 
                "بني تامو", "بوعرفة", "مفتاح", "الريضان", "جبل الوحش", "العفرون", "الشبلي", "موزاية", 
                "وادي العليق", "بني مراد"
            ), Region.NORD),
            new Wilaya("10", "البويرة", Arrays.asList(
                "البويرة", "عين بسام", "بير غبالو", "برج أخريص", "الهاشمية", "سوق الخميس", "قادرية", "هنيف", 
                "ديرة", "عين الحجل", "جعبة", "عين لالوي", "عين تركي", "غبالو", "بشلول", "الشريفة", "بويش", 
                "العجيبة", "حجوط", "لكحل", "معالة", "مشدالة", "أولاد راشد", "راوراوة", "الريضان", "سحريج", 
                "سور الغزلان", "تاغزوت", "تاقديت", "عين بسام", "المقراني", "برج أروما", "حيزر", "معمورة", 
                "وادي البردي", "أولاد راشد", "زبربر", "عين الحجل", "دشمية", "الخبوزية", "عين تركي", 
                "آث منصور", "بودربالة", "بوقرام", "الأسنام", "حجيرة زرقة", "مزدور", "أولاد راشد", "تاغزوت"
            ), Region.NORD),
            new Wilaya("11", "تمنراست", Arrays.asList(
                "تمنراست", "أباليسة", "إن قزام", "تين زواتين", "تينجروك", "إن أمناس", "إن صالح"
            ), Region.SUD),
            new Wilaya("12", "تبسة", Arrays.asList(
                "تبسة", "بير العاتر", "الشريعة", "ستة", "الحويجبات", "صفصاف الوسرى", "حمامات", "نقرين", 
                "بير مقدم", "الكويف", "مرسوط", "الوجلة", "بير دهب", "المريج", "بولحاف الدير", "بكارية", 
                "بوخضرة", "الونزة", "العربي بن مهيدي", "الزوابي", "تليجان", "عين زرقة", "الما لبيود", 
                "أم علي", "فركان", "قوريقر"
            ), Region.NORD),
            new Wilaya("13", "تلمسان", Arrays.asList(
                "تلمسان", "منصورة", "شتوان", "ندرومة", "غزاوت", "رمشي", "بني صاف", "أولاد ميمون", "عمير", 
                "عين طلوت", "صبرة", "هنايا", "مغنية", "حمام بوغرارة", "سبرة", "بوهلو", "سيدي عبد الله", 
                "سبدو", "بني وارسوس", "سيدي مجاهد", "عين غرابة", "أولاد ريحة", "عين نحالة", "بن سكران", 
                "تيانت", "باب العسة", "دار يغمراسن", "فلاوسن", "أزايل", "سبعة شيوخ", "ترني بني هديل", 
                "بني سميل", "عين فتاح", "الغور", "وادي لخضر", "عين يوسف", "زناتة", "سيدي جيلالي", 
                "بني بحدل", "الفحول", "حونين", "تيانت", "أولاد ميمون", "عمير", "عين طلوت", "صبرة", 
                "هنايا", "مغنية", "حمام بوغرارة", "سبرة"
            ), Region.OUEST),
            new Wilaya("14", "تيارت", Arrays.asList(
                "تيارت", "مدروسة", "عين بوشقيف", "سيدي علي ملال", "عين زاريت", "عين دهب", "سيدي باختي", 
                "مدروسة", "زمالة الأمير عبد القادر", "مادنة", "السبت", "ملاكو", "دحموني", "رحوية", "مهدية", 
                "سوقر", "سيدي عبد الغني", "عين الحديد", "أولاد جراد", "نعيمة", "مغيلة", "قرطوفة", 
                "سيدي حسني", "جيلالي بن عمار", "سبيان", "توسنينة", "فرندة", "عين كرمس", "قصر الشلالة", 
                "رشايقة", "ناظورة", "تاجدمت", "وادي ليلي", "مغراوة", "حمادية", "تخمارت", "سيدي عبد الرحمان", 
                "سرجين", "بوغرة", "فايجة", "تيديت", "زناتة", "سيدي جيلالي", "بني بحدل", "الفحول", 
                "أغريبس", "إفليسن", "بونجيمة", "آيت يحيى موسى", "سوق الخميس", "آيت خليلي", "سيدي نعمان", 
                "يبودرارن", "أغني غغران", "مزرانة", "إمسوهل", "تادميت", "آيت بومهدي", "أبي يوسف", 
                "بني زكي", "آيت تودرت", "آيت واوتشوس", "أرباوات", "إيليلتن", "بوزيقان", "آيت أغوجانة"
            ), Region.NORD),
            new Wilaya("15", "تيزي وزو", Arrays.asList(
                "تيزي وزو", "عين الحمام", "أقبيل", "فريحة", "سوامة", "مغتراس", "أردجن", "تيزي جنات", 
                "بونوح", "دراع الميزان", "تيزي راشد", "زكري", "واغنون", "عين زاوية", "مكيرة", "آيت يحيى", 
                "آيت محمد", "بني دوالة", "إيليلتن", "بوزيقان", "آيت أغوجانة"
            ), Region.NORD),
            new Wilaya("16", "الجزائر", Arrays.asList(
                "الجزائر الوسط", "سيدي امحمد", "المدنية", "حامة الأنصار", "باب الوادي", "بولوغين", "القصبة", 
                "وادي قريش", "بير مراد رايس", "البيار", "بوزريعة", "بئر خادم", "الحراش", "براقي", "وادي السمار", 
                "بوروبة", "حسين داي", "القبة", "باش جراح", "دار البيضاء", "باب الزوار", "بن عكنون", 
                "دالي إبراهيم", "الحميز", "رايس حميدو", "جسر قسنطينة", "المرادية", "حيدرة", "برج الكيفان", 
                "المقرية", "بني مسوس", "الأوكاليبتوس", "بيرتوتة", "تسالة المرجة", "أولاد شبل", "سيدي موسى", 
                "عين طاية", "برج البحري", "المرسى", "هراوة", "الرويبة", "الرغاية", "عين بنيان", "سطاوالي", 
                "زرالدة", "مهلمة", "الرحمانية", "سويدانية", "الشراقة", "أولاد فايت", "العاشور", "دراريا", 
                "الدويرة", "بابا حسن", "خرايسية", "سولة"
            ), Region.NORD),
            new Wilaya("17", "الجلفة", Arrays.asList(
                "الجلفة", "مسعد", "الغويديد", "حاسي بحبح", "عين معبد", "سد رحال", "فيض البطمة", "بيرين", 
                "بويرة الأحداب", "زكار", "عين الخميس", "سيدي بايزيد", "مليليحة", "الإدريسية", "دويس", 
                "حاسي الفحل", "مسياف", "قطارة", "عين الإبل", "عين أوسرة", "بن هار", "بن يعقوب", "الشارف", 
                "دلدول", "دار الشيوخ", "عين الشهداء", "التاجين", "قويدر", "حاسي فدول", "سلمانة", "زعفران", 
                "عمورة", "عين فكة", "تادميت", "الغيشة"
            ), Region.NORD),
            new Wilaya("18", "جيجل", Arrays.asList(
                "جيجل", "إراقن", "الطاهير", "زيامة منصورية", "الطاهير", "الأمير عبد القادر", "شقفة", 
                "شحنة", "الميلية", "سيدي معروف", "سطارة", "الأنصر", "سيدي عبد العزيز", "قاوس", "غبالة", 
                "بوراوي بلهادف", "جيملة", "سلمى بن زيادة", "بودرية بني ياجيس", "قمار وادي أجدول", "تاسينة", 
                "جيملة بني هبيبي", "برج الطاهر", "أولاد يحيى خدروش", "بوسيف أولاد عسكر", "أولاد رابح", "واجانة"
            ), Region.NORD),
            new Wilaya("19", "سطيف", Arrays.asList(
                "سطيف", "عين الكبيرة", "دحماشة", "بابور", "قجال", "عين لحجر", "بوسلام", "بير العاتر", 
                "بني عزيز", "أولاد عدوان", "روسفة", "أولاد صابور", "قنزت", "مزلوق", "بازر سخرة", "حمام السخنة", 
                "عين روا", "بيضاء برج", "الولمة", "جميلة", "بني وارتيلان", "سرج الغول", "حمام قرقور", 
                "آيت نوال مزادة", "بوقاعة", "سطيف", "تاخودة", "بني شبانة", "أولاد تيبان", "هامة", "معمورة", 
                "عين أبيسة", "دراع قبيلة", "بير حداد", "الوريسية", "تايا", "صالة", "تيلة", "بني موحلي", 
                "حربيل", "الولجة", "تيزي نبشار", "أولاد سي سليمان", "بني فودة", "تاخودة", "آيت تيزي", 
                "مكلة", "قيطة زرقة", "عين السبت", "حمام السخنة", "صالح باي", "عين أرنات", "عين أزال", 
                "بني حجين", "بني وسين", "الحاسي", "أولاد براهم", "قصر الأبطال", "عمونة"
            ), Region.NORD),
            new Wilaya("20", "سعيدة", Arrays.asList(
                "سعيدة", "دويس ثابت", "أولاد خالد", "مولاي العربي", "يوب", "هونت", "سيدي عمر", "سعيدة", 
                "أولاد براهم", "تيرسين", "عين الحجل", "أولاد خالد", "سيدي بوبكر", "الحساسنة", "معمورة", 
                "سيدي عمر", "عين سلطان"
            ), Region.NORD),
            new Wilaya("21", "سكيكدة", Arrays.asList(
                "سكيكدة", "عين زويت", "الحدائق", "أزابة", "جندل سعيد محمد", "عين شرشار", "بكوش لخضر", 
                "بن عزوز", "الس سبت", "قولو", "الشرايع", "كركرة", "أولاد عطية", "وادي الزهور", "الزيتونة", 
                "العروش", "صالح بوشعور", "تمالوس", "عين بوزيان", "رمضان جمال", "بني ولبان", "فل فلة", 
                "حمادي كرومة", "سيدي مزغيش", "بني بشير", "كنواع", "الغدير", "بوشتاتة", "أم الطوب", 
                "عين كرشة", "حمادي كرومة", "ولجة بولبلوط", "مسيسين", "أولاد هبة", "خناق مايون", "الس سبت"
            ), Region.NORD),
            new Wilaya("22", "سيدي بلعباس", Arrays.asList(
                "سيدي بلعباس", "تسالة", "سيدي براهيم", "مصطفى بن براهيم", "سيدي لحسن", "عين ثريد", 
                "حاسي زهانة", "تينموني", "سيدي يعقوب", "لمطار", "تابية", "مرين", "رأس العين", "عين تندامين", 
                "أمرناس", "تلاغ", "عين الإبل", "مولاي سليسة", "برج البحري", "مرحوم", "تفسور", "بيلعربي", 
                "سهالة ثورة", "عين أدن", "سيدي خالد", "عين ثريد", "بناخيبة شلية", "وادي سفيون", "تينيرة", 
                "مولاي سليسة", "برج البحري", "مرحوم"
            ), Region.NORD),
            new Wilaya("23", "عنابة", Arrays.asList(
                "عنابة", "برحال", "عين الباردة", "الحدجار", "سرايدي", "عزابة", "بوحدجار", "الحجار", 
                "الطارف", "بوثلجة", "عين عصفور", "الشط"
            ), Region.NORD),
            new Wilaya("24", "قالمة", Arrays.asList(
                "قالمة", "بوحمدان", "نشماية", "بوحشانة", "بني مزلين", "حمام دباغ", "بوعاتي محمود", "خميسة", 
                "عين حساينية", "روكنية", "دايرة", "بوحشانة", "عين العربي", "فجوج", "عين مخلوف", "حمام النبايل", 
                "عين الصفراء", "عين بن بيضاء", "أولاد علي", "عين رقادة", "بلخير", "سلاوة عنونة", "عين صندل", 
                "هليوبوليس", "عين لاروي", "مجاز الصفاء", "خزارة", "حمام مسخوطين", "بوعاتي محمود", "عين بوزيان", 
                "عين الصفراء", "عين بن بيضاء", "أولاد علي", "عين رقادة", "بلخير"
            ), Region.NORD),
            new Wilaya("25", "قسنطينة", Arrays.asList(
                "قسنطينة", "حامة بوزيان", "الخروب", "عين عبيد", "زيغود يوسف", "الحامة", "مسعود بوجريو", 
                "بن بادس", "ديدوش مراد", "عين السمارة", "بني حميدان", "أولاد رحمون", "عزابة", "جبل الوحش", 
                "عين عبيد", "الخروب", "حامة بوزيان"
            ), Region.EST),
            new Wilaya("26", "المدية", Arrays.asList(
                "المدية", "أولاد أنتار", "سوقر", "سغوان", "البرواقية", "بوغار", "عين بوسيف", "عزيز", 
                "الشلالة", "بن شكاو", "جواب", "سي المحجوب", "قصر البخاري", "أولاد دايد", "الحوضة", "تابلاط", 
                "سنجاس", "الغيشة", "بوعيش", "مفتاح", "شنيقل", "عين القصير", "الدرعية", "تيزي المهدي", 
                "بوغزول", "خمس جوامع", "بوعيش", "مفتاح", "شنيقل", "عين القصير", "الدرعية", "تيزي المهدي", 
                "بوغزول", "خمس جوامع", "بوعيش", "مفتاح", "شنيقل", "عين القصير", "الدرعية", "تيزي المهدي", 
                "بوغزول", "خمس جوامع", "بوعيش", "مفتاح", "شنيقل", "عين القصير", "الدرعية", "تيزي المهدي", 
                "بوغزول", "خمس جوامع", "بوعيش", "مفتاح", "شنيقل", "عين القصير", "الدرعية", "تيزي المهدي", 
                "بوغزول", "خمس جوامع"
            ), Region.NORD),
            new Wilaya("27", "مستغانم", Arrays.asList(
                "مستغانم", "فرناكة", "سيدي علي", "عين تادلس", "حاسي مماش", "سيرات", "عين نويسي", "مزغران", 
                "صيادة", "وادي الخير", "عشعاشة", "حجاج", "طواهرية", "سيدي لخضر", "ستيدية", "أولاد مع الله", 
                "صور الغزلان", "وادي الخير", "بوقيرات", "خير الدين", "عين بودينار", "مسرى", "بن عبد المالك رمضان", 
                "عبد المالك رمضان", "حاسي مماش", "سيرات", "عين نويسي", "مزغران", "صيادة", "وادي الخير", 
                "عشعاشة", "حجاج", "طواهرية", "سيدي لخضر"
            ), Region.NORD),
            new Wilaya("28", "المسيلة", Arrays.asList(
                "المسيلة", "بوسعادة", "أولاد دراج", "الحوامد", "حمام الضلعة", "أولاد عدي الكراكدة", "بن سرور", 
                "وادي الخير", "تارمونت", "المطارفة", "خبانة", "محمد بوضياف", "عين الحجل", "عين فارس", 
                "عين الريش", "بئر فضة", "أولاد سيدي براهيم", "بربار", "سيدي عامر", "تامسة", "بن سرور", 
                "وادي الخير", "تارمونت", "المطارفة", "خبانة", "محمد بوضياف", "عين الحجل", "عين فارس", 
                "عين الريش", "بئر فضة", "أولاد سيدي براهيم", "بربار", "سيدي عامر", "تامسة"
            ), Region.NORD),
            new Wilaya("29", "معسكر", Arrays.asList(
                "معسكر", "سيق", "تيزي", "عين فراس", "الحشم", "الحلوي", "الغروس", "سيدي قادة", "عين فكان", 
                "الماموني", "فروحة", "الكرط", "سيدي عبد الجبار", "عوف", "بوحنيفية", "حاسي الغلة", "سيدي بوجنان", 
                "مقطع الدوز", "الحشم", "الحلوي", "الغروس", "سيدي قادة", "عين فكان", "الماموني", "فروحة", 
                "الكرط", "سيدي عبد الجبار", "عوف", "بوحنيفية", "حاسي الغلة", "سيدي بوجنان", "مقطع الدوز"
            ), Region.NORD),
            new Wilaya("30", "ورقلة", Arrays.asList(
                "ورقلة", "عين البيضاء", "الحجيرة", "الرويسات", "انقوسة", "تيماسين", "تقرت", "تماسين", 
                "المقارين", "الطيبات", "سيدي خويلد", "حاسي مسعود", "الحجيرة", "الرويسات", "انقوسة", 
                "تيماسين", "تقرت", "تماسين", "المقارين", "الطيبات", "سيدي خويلد", "حاسي مسعود"
            ), Region.NORD),
            new Wilaya("31", "وهران", Arrays.asList(
                "وهران", "السانيا", "عين الترك", "الكرمة", "بئر الجير", "حاسي بونيف", "حاسي مفسوخ", 
                "مرسى الحجاج", "بوتليليس", "عين الكرمة", "الطاهير", "عين الترك", "الكرمة", "بئر الجير", 
                "حاسي بونيف", "حاسي مفسوخ", "مرسى الحجاج", "بوتليليس", "عين الكرمة", "الطاهير"
            ), Region.NORD),
            new Wilaya("32", "البيض", Arrays.asList(
                "البيض", "روقيبة", "الشقيق", "عين الصفراء", "مغرار", "الأبيض سيدي الشيخ", "بوقطب", 
                "الكاف الأحمر", "مكمن بن عمار", "تيوت", "بريزينة", "الغاسول", "الشقيق", "عين الصفراء", 
                "مغرار", "الأبيض سيدي الشيخ", "بوقطب", "الكاف الأحمر", "مكمن بن عمار", "تيوت", "بريزينة", "الغاسول"
            ), Region.NORD),
            new Wilaya("33", "إليزي", Arrays.asList(
                "إليزي", "جانت", "برج عمر إدريس", "ديبديب", "إن أميناس", "جانت", "برج عمر إدريس", "ديبديب", "إن أميناس"
            ), Region.NORD),
            new Wilaya("34", "برج بوعريريج", Arrays.asList(
                "برج بوعريريج", "رأس الوادي", "برج زمورة", "منصورة", "الحمادية", "عين تسرة", "برج الغدير", 
                "بلعيمور", "الرابطة", "تقلعيت", "الحسناوة", "الماين", "تسامرت", "عين تاغروت", "غيلاسة", 
                "الأشعاشنة", "الحمادية", "عين تسرة", "برج الغدير", "بلعيمور", "الرابطة", "تقلعيت", 
                "الحسناوة", "الماين", "تسامرت", "عين تاغروت", "غيلاسة", "الأشعاشنة"
            ), Region.NORD),
            new Wilaya("35", "بومرداس", Arrays.asList(
                "بومرداس", "الناصرية", "برج منايل", "الثنية", "تيجلابين", "شعبة العامر", "بودواو", "أفير", 
                "سي مصطفى", "سوق الحد", "بني عمران", "الكورسو", "أولاد موسى", "لقاطة", "دلس", "زموري", 
                "إيسر", "الناصرية", "برج منايل", "الثنية", "تيجلابين", "شعبة العامر", "بودواو", "أفير", 
                "سي مصطفى", "سوق الحد", "بني عمران", "الكورسو", "أولاد موسى", "لقاطة", "دلس", "زموري", "إيسر"
            ), Region.NORD),
            new Wilaya("36", "الطارف", Arrays.asList(
                "الطارف", "بوثلجة", "عين العسل", "القالة", "عين الكرمة", "بوحجار", "الشط", "زريزر", 
                "شحاني", "بسباس", "بوقوس", "الدرعان", "عين العسل", "القالة", "عين الكرمة", "بوحجار", 
                "الشط", "زريزر", "شحاني", "بسباس", "بوقوس", "الدرعان"
            ), Region.NORD),
            new Wilaya("37", "تندوف", Arrays.asList(
                "تندوف", "أم العسل", "أم العسل"
            ), Region.NORD),
            new Wilaya("38", "تيسمسيلت", Arrays.asList(
                "تيسمسيلت", "الأربعاء", "تحنة", "بوقايد", "لرجام", "سيدي العنتري", "أولاد بسام", "تينركوك", 
                "لايون", "يوسفية", "سيدي بوتوشنت", "مليانة", "الأربعاء", "تحنة", "بوقايد", "لرجام", 
                "سيدي العنتري", "أولاد بسام", "تينركوك", "لايون", "يوسفية", "سيدي بوتوشنت", "مليانة"
            ), Region.NORD),
            new Wilaya("39", "الوادي", Arrays.asList(
                "الوادي", "قمار", "الرباح", "المقرن", "كوينين", "الطالب العربي", "حاسي خليفة", "تريفاوي", 
                "المغير", "جامعة", "الدبيلة", "سيدي عون", "الرباح", "المقرن", "كوينين", "الطالب العربي", 
                "حاسي خليفة", "تريفاوي", "المغير", "جامعة", "الدبيلة", "سيدي عون"
            ), Region.NORD),
            new Wilaya("40", "خنشلة", Arrays.asList(
                "خنشلة", "متوسة", "كايس", "باغاي", "الحامة", "بوحمامة", "العوينات", "تاملوكة", "انسيغة", 
                "أولاد رشاش", "الطوق", "يابوس", "خيران", "شليا", "متوسة", "كايس", "باغاي", "الحامة", 
                "بوحمامة", "العوينات", "تاملوكة", "انسيغة", "أولاد رشاش", "الطوق", "يابوس", "خيران", "شليا"
            ), Region.NORD),
            new Wilaya("41", "سوق أهراس", Arrays.asList(
                "سوق أهراس", "سدراتة", "الحدادة", "أولاد إدريس", "تيفاش", "زعروريا", "تاورة", "ماكن", 
                "قسنطينة", "أم العظام", "بئر بوحوش", "مداوروش", "أولاد مؤمن", "سدراتة", "الحدادة", 
                "أولاد إدريس", "تيفاش", "زعروريا", "تاورة", "ماكن", "قسنطينة", "أم العظام", "بئر بوحوش", 
                "مداوروش", "أولاد مؤمن"
            ), Region.NORD),
            new Wilaya("42", "تيبازة", Arrays.asList(
                "تيبازة", "الشفة", "منصورية", "بوركيكة", "دويرة", "سيدي راشد", "أحمد راشدي", "الناصرية", 
                "بوهارون", "حجوط", "سيدي غيلاس", "بوعينان", "الشفة", "منصورية", "بوركيكة", "دويرة", 
                "سيدي راشد", "أحمد راشدي", "الناصرية", "بوهارون", "حجوط", "سيدي غيلاس", "بوعينان"
            ), Region.NORD),
            new Wilaya("43", "ميلة", Arrays.asList(
                "ميلة", "فرجيوة", "شلغوم العيد", "أولاد خلوف", "عين مليلة", "تاجنانت", "قرارم قوقة", 
                "بوحاتم", "حمالة", "عين البيضاء", "تيبرقنت", "دراحي بوصلاح", "فرجيوة", "شلغوم العيد", 
                "أولاد خلوف", "عين مليلة", "تاجنانت", "قرارم قوقة", "بوحاتم", "حمالة", "عين البيضاء", 
                "تيبرقنت", "دراحي بوصلاح"
            ), Region.NORD),
            new Wilaya("44", "عين الدفلى", Arrays.asList(
                "عين الدفلى", "خميس مليانة", "رويبة", "العطاف", "العبادية", "الصبحة", "بوركة", "الحجاج", 
                "عين السلطان", "تاشتة زقاغة", "سيدي لخضر", "بوقيرة", "خميس مليانة", "رويبة", "العطاف", 
                "العبادية", "الصبحة", "بوركة", "الحجاج", "عين السلطان", "تاشتة زقاغة", "سيدي لخضر", "بوقيرة"
            ), Region.NORD),
            new Wilaya("45", "النعامة", Arrays.asList(
                "النعامة", "عين الصفراء", "مشرية", "القصدير", "أسلة", "تيوت", "صفيصيفة", "مكمن بن عمار", 
                "عين الصفراء", "مشرية", "القصدير", "أسلة", "تيوت", "صفيصيفة", "مكمن بن عمار"
            ), Region.NORD),
            new Wilaya("46", "عين تموشنت", Arrays.asList(
                "عين تموشنت", "الحمادنة", "حاسي الغلة", "حاسي الخمري", "سيدي بن عدة", "عين الكيحل", 
                "السواني", "أولاد كيحل", "الأمير عبد القادر", "الحمادنة", "حاسي الغلة", "حاسي الخمري", 
                "سيدي بن عدة", "عين الكيحل", "السواني", "أولاد كيحل", "الأمير عبد القادر"
            ), Region.NORD),
            new Wilaya("47", "غرداية", Arrays.asList(
                "غرداية", "العطف", "بنورة", "بريان", "المنيعة", "ضاية بن ضحوة", "زلفانة", "سبسب", 
                "العطف", "بنورة", "بريان", "المنيعة", "ضاية بن ضحوة", "زلفانة", "سبسب"
            ), Region.NORD),
            new Wilaya("48", "غليزان", Arrays.asList(
                "غليزان", "وادي رهيو", "بلعسل بوزقزة", "سوق الحد", "الرمكة", "مندس", "سيدي محمد بن علي", 
                "سيدي سعدة", "العامرة", "بوقادير", "وادي رهيو", "بلعسل بوزقزة", "سوق الحد", "الرمكة", 
                "مندس", "سيدي محمد بن علي", "سيدي سعدة", "العامرة", "بوقادير"
            ))
        };
        
        int successCount = 0;
        int errorCount = 0;
        
        for (Wilaya wilaya : wilayas) {
            try {
                com.amrane.site_backend.dto.WilayaDTO wilayaDTO = new com.amrane.site_backend.dto.WilayaDTO();
                wilayaDTO.setCode(wilaya.getCode());
                wilayaDTO.setName(wilaya.getName());
                wilayaDTO.setCommunes(wilaya.getCommunes());
                wilayaDTO.setRegion(wilaya.getRegion() != null ? wilaya.getRegion().getDisplayName() : "NORD");
                
                wilayaService.createWilaya(wilayaDTO);
                successCount++;
                System.out.println("Wilaya créée: " + wilaya.getCode() + " - " + wilaya.getName() + " - " + wilayaDTO.getRegion());
            } catch (Exception e) {
                errorCount++;
                System.err.println("Erreur lors de la création de la wilaya " + wilaya.getCode() + ": " + e.getMessage());
                e.printStackTrace();
            }
        }
        
        System.out.println("Wilayas initialisées: " + successCount + " succès, " + errorCount + " erreurs");
    }
    
    /**
     * Add colors to a product based on its category
     */
//    private void addColorsToProduct(Product product) {
//        if (product == null) return;
//
//        try {
//            // Define colors based on product category or name
//            List<ProductColor> colors = new ArrayList<>();
//
//            // Common furniture colors
//            if (product.getName().toLowerCase().contains("canapé") ||
//                product.getName().toLowerCase().contains("fauteuil")) {
//                // Sofa colors
//                colors.add(new ProductColor(null, "Gris", "#808080", product));
//                colors.add(new ProductColor(null, "Beige", "#F5F5DC", product));
//                colors.add(new ProductColor(null, "Bleu", "#4169E1", product));
//                colors.add(new ProductColor(null, "Marron", "#8B4513", product));
//                colors.add(new ProductColor(null, "Noir", "#000000", product));
//            } else if (product.getName().toLowerCase().contains("table")) {
//                // Table colors
//                colors.add(new ProductColor(null, "Chêne", "#D2B48C", product));
//                colors.add(new ProductColor(null, "Chêne foncé", "#8B4513", product));
//                colors.add(new ProductColor(null, "Blanc", "#FFFFFF", product));
//                colors.add(new ProductColor(null, "Noir", "#000000", product));
//                colors.add(new ProductColor(null, "Verre", "#E6F3FF", product));
//            } else if (product.getName().toLowerCase().contains("armoire") ||
//                       product.getName().toLowerCase().contains("commode")) {
//                // Wardrobe colors
//                colors.add(new ProductColor(null, "Chêne clair", "#D2B48C", product));
//                colors.add(new ProductColor(null, "Chêne foncé", "#8B4513", product));
//                colors.add(new ProductColor(null, "Blanc", "#FFFFFF", product));
//                colors.add(new ProductColor(null, "Noir", "#000000", product));
//                colors.add(new ProductColor(null, "Gris", "#808080", product));
//            } else if (product.getName().toLowerCase().contains("bureau")) {
//                // Desk colors
//                colors.add(new ProductColor(null, "Chêne", "#D2B48C", product));
//                colors.add(new ProductColor(null, "Blanc", "#FFFFFF", product));
//                colors.add(new ProductColor(null, "Noir", "#000000", product));
//                colors.add(new ProductColor(null, "Gris", "#808080", product));
//            } else if (product.getName().toLowerCase().contains("lit") ||
//                       product.getName().toLowerCase().contains("chambre")) {
//                // Bedroom colors
//                colors.add(new ProductColor(null, "Chêne clair", "#D2B48C", product));
//                colors.add(new ProductColor(null, "Chêne foncé", "#8B4513", product));
//                colors.add(new ProductColor(null, "Blanc", "#FFFFFF", product));
//                colors.add(new ProductColor(null, "Gris", "#808080", product));
//                colors.add(new ProductColor(null, "Beige", "#F5F5DC", product));
//            } else {
//                // Default colors for other products
//                colors.add(new ProductColor(null, "Chêne", "#D2B48C", product));
//                colors.add(new ProductColor(null, "Blanc", "#FFFFFF", product));
//                colors.add(new ProductColor(null, "Noir", "#000000", product));
//                colors.add(new ProductColor(null, "Gris", "#808080", product));
//            }
//
//            // Save colors directly to the database
//            for (ProductColor color : colors) {
//                ProductColor savedColor = productColorRepository.save(color);
//                System.out.println("Saved color: " + savedColor.getName() + " (" + savedColor.getHex() + ") for product: " + product.getName());
//            }
//
//            System.out.println("Added " + colors.size() + " colors to product: " + product.getName());
//
//        } catch (Exception e) {
//            System.err.println("Error adding colors to product " + product.getName() + ": " + e.getMessage());
//            e.printStackTrace();
//        }
//    }
//
//    private void createSampleReviews() {
//        try {
//            // Get some products to add reviews to
//            List<Product> products = productService.getAllProducts(org.springframework.data.domain.PageRequest.of(0, 5)).getContent();
//
//            if (products.isEmpty()) {
//                System.out.println("No products found to add reviews to");
//                return;
//            }
//
//            // Sample review data
//            String[][] reviewData = {
//                {"Ahmed Benali", "ahmed.benali@email.com", "5", "Excellent produit, très satisfait de mon achat. Qualité parfaite et livraison rapide."},
//                {"Fatima Zohra", "fatima.zohra@email.com", "4", "Très bon rapport qualité-prix. Le produit correspond exactement à la description."},
//                {"Mohamed Amine", "mohamed.amine@email.com", "5", "Service client excellent, produit de très bonne qualité. Je recommande vivement."},
//                {"Aicha Boudjemaa", "aicha.boudjemaa@email.com", "4", "Bon produit, livraison dans les temps. Petit bémol sur l'emballage mais le produit est intact."},
//                {"Karim Bouzid", "karim.bouzid@email.com", "5", "Parfait ! Exactement ce que je cherchais. Qualité exceptionnelle et prix raisonnable."},
//                {"Nour El Houda", "nour.elhouda@email.com", "4", "Très satisfaite de mon achat. Le produit est robuste et bien fini."},
//                {"Omar Cherif", "omar.cherif@email.com", "5", "Excellent service et produit de qualité. Je vais certainement recommander à mes amis."},
//                {"Samira Khelil", "samira.khelil@email.com", "3", "Produit correct mais pourrait être amélioré. Dans l'ensemble satisfaite."},
//                {"Youssef Ben", "youssef.ben@email.com", "5", "Parfait ! Livraison rapide et produit conforme à mes attentes. Merci beaucoup."},
//                {"Leila Mansouri", "leila.mansouri@email.com", "4", "Bon produit, bon service client. Je recommande cette boutique."}
//            };
//
//            int reviewCount = 0;
//
//            for (Product product : products) {
//                // Add 2-3 reviews per product
//                int reviewsPerProduct = 2 + (int)(Math.random() * 2); // 2-3 reviews
//
//                for (int i = 0; i < reviewsPerProduct && reviewCount < reviewData.length; i++) {
//                    String[] reviewInfo = reviewData[reviewCount % reviewData.length];
//
//                    try {
//                        // Create ReviewDTO
//                        com.amrane.site_backend.dto.ReviewDTO reviewDTO = new com.amrane.site_backend.dto.ReviewDTO();
//                        reviewDTO.setProductId(product.getId());
//                        reviewDTO.setCustomerName(reviewInfo[0]);
//                        reviewDTO.setCustomerEmail(reviewInfo[1]);
//                        reviewDTO.setRating(Integer.parseInt(reviewInfo[2]));
//                        reviewDTO.setComment(reviewInfo[3]);
//
//                        // Create the review
//                        com.amrane.site_backend.dto.ReviewDTO createdReview = reviewService.createReview(reviewDTO);
//
//                        // Approve the review immediately for testing
//                        reviewService.approveReview(createdReview.getId());
//
//                        reviewCount++;
//                        System.out.println("Created and approved review " + reviewCount + " for product: " + product.getName());
//
//                    } catch (Exception e) {
//                        System.err.println("Error creating review for product " + product.getName() + ": " + e.getMessage());
//                    }
//                }
//            }
//
//            System.out.println("Created " + reviewCount + " sample reviews");
//
//        } catch (Exception e) {
//            System.err.println("Error in createSampleReviews: " + e.getMessage());
//            e.printStackTrace();
//        }
//    }
//
//    private void initializeDeliveryCompanies() {
//        System.out.println("Initialisation des compagnies de livraison...");
//
//        try {
//            long count = deliveryCompanyService.getDeliveryCompaniesCount();
//            System.out.println("Nombre de compagnies de livraison existantes: " + count);
//
//            if (count > 0) {
//                System.out.println("Les compagnies de livraison sont déjà initialisées, arrêt de l'initialisation.");
//                return;
//            }
//        } catch (Exception e) {
//            System.out.println("Erreur lors de la vérification des compagnies de livraison: " + e.getMessage());
//        }
//
//        // Créer les compagnies de livraison
//        DeliveryCompanyDTO[] deliveryCompanies = {
//            new DeliveryCompanyDTO(null, "Yalidin", "Service de livraison rapide et fiable", "YALIDIN", true, 2, 500.0, 10000.0, "+213 123 456 789", "contact@yalidin.dz", "https://www.yalidin.dz"),
//            new DeliveryCompanyDTO(null, "Aramex", "Service de livraison express international", "ARAMEX", true, 3, 800.0, 15000.0, "+213 987 654 321", "contact@aramex.dz", "https://www.aramex.dz"),
//            new DeliveryCompanyDTO(null, "DHL", "Service de livraison express mondial", "DHL", true, 1, 1200.0, 20000.0, "+213 555 123 456", "contact@dhl.dz", "https://www.dhl.dz"),
//            new DeliveryCompanyDTO(null, "Colissimo", "Service de livraison postal", "COLISSIMO", true, 5, 300.0, 8000.0, "+213 444 789 012", "contact@colissimo.dz", "https://www.colissimo.dz"),
//            new DeliveryCompanyDTO(null, "Chronopost", "Service de livraison express", "CHRONOPOST", true, 2, 600.0, 12000.0, "+213 333 456 789", "contact@chronopost.dz", "https://www.chronopost.dz"),
//            new DeliveryCompanyDTO(null, "Livraison Express", "Service de livraison local express", "EXPRESS", true, 1, 400.0, 5000.0, "+213 222 345 678", "contact@express.dz", "https://www.express.dz")
//        };
//
//        int successCount = 0;
//        int errorCount = 0;
//
//        for (DeliveryCompanyDTO companyDTO : deliveryCompanies) {
//            try {
//                deliveryCompanyService.createDeliveryCompany(companyDTO);
//                successCount++;
//                System.out.println("Compagnie de livraison créée: " + companyDTO.getName());
//            } catch (Exception e) {
//                errorCount++;
//                System.err.println("Erreur lors de la création de la compagnie " + companyDTO.getName() + ": " + e.getMessage());
//                e.printStackTrace();
//            }
//        }
//
//        System.out.println("Compagnies de livraison initialisées: " + successCount + " succès, " + errorCount + " erreurs");
//    }
//
    
    /**
     * Select appropriate delivery company for a product based on its characteristics
     */
//    private DeliveryCompanyDTO selectDeliveryCompanyForProduct(Product product, List<DeliveryCompanyDTO> companies) {
//        // Assign delivery companies based on product characteristics
//        String productName = product.getName().toLowerCase();
//        BigDecimal price = product.getPrice();
//
//        // High-end products (over 100,000 DA) get premium delivery
//        if (price.compareTo(new BigDecimal("100000")) > 0) {
//            return companies.stream()
//                    .filter(company -> "DHL".equals(company.getName()))
//                    .findFirst()
//                    .orElse(companies.get(0));
//        }
//
//        // Furniture products get standard delivery
//        if (productName.contains("canapé") || productName.contains("table") || productName.contains("armoire")) {
//            return companies.stream()
//                    .filter(company -> "Yalidin".equals(company.getName()))
//                    .findFirst()
//                    .orElse(companies.get(0));
//        }
//
//        // Office furniture gets express delivery
//        if (productName.contains("bureau") || productName.contains("chaise")) {
//            return companies.stream()
//                    .filter(company -> "Chronopost".equals(company.getName()))
//                    .findFirst()
//                    .orElse(companies.get(0));
//        }
//
//        // Default to Yalidin for other products
//        return companies.stream()
//                .filter(company -> "Yalidin".equals(company.getName()))
//                .findFirst()
//                .orElse(companies.get(0));
//    }
//
//    /**
//     * Select appropriate delivery company for a pack based on its characteristics
//     */
//    private DeliveryCompanyDTO selectDeliveryCompanyForPack(Pack pack, List<DeliveryCompanyDTO> companies) {
//        // Assign delivery companies based on pack characteristics
//        String packName = pack.getName().toLowerCase();
//        BigDecimal price = pack.getPackPrice();
//
//        // High-value packs (over 150,000 DA) get premium delivery
//        if (price.compareTo(new BigDecimal("150000")) > 0) {
//            return companies.stream()
//                    .filter(company -> "DHL".equals(company.getName()))
//                    .findFirst()
//                    .orElse(companies.get(0));
//        }
//
//        // Salon packs get standard delivery
//        if (packName.contains("salon")) {
//            return companies.stream()
//                    .filter(company -> "Yalidin".equals(company.getName()))
//                    .findFirst()
//                    .orElse(companies.get(0));
//        }
//
//        // Kitchen packs get express delivery
//        if (packName.contains("cuisine")) {
//            return companies.stream()
//                    .filter(company -> "Aramex".equals(company.getName()))
//                    .findFirst()
//                    .orElse(companies.get(0));
//        }
//
//        // Default to Yalidin for other packs
//        return companies.stream()
//                .filter(company -> "Yalidin".equals(company.getName()))
//                .findFirst()
//                .orElse(companies.get(0));
//    }
    
    /**
     * Initialize delivery prices for products and packs
     */


    
    /**
     * Calculate delivery price for a pack based on its price and wilaya
     */

    
    /**
     * Create region-based delivery prices as fallback
     */

    
    /**
     * Calculate delivery estimation based on region
     */
//    private int[] calculateDeliveryEstimation(Region region) {
//        switch (region) {
//            case NORD:
//                return new int[]{1, 2}; // 1-2 days for North (Algiers, Oran, etc.)
//            case SUD:
//                return new int[]{3, 5}; // 3-5 days for South (remote areas)
//            case EST:
//                return new int[]{2, 4}; // 2-4 days for East
//            case OUEST:
//                return new int[]{2, 3}; // 2-3 days for West
//            default:
//                return new int[]{1, 3}; // Default 1-3 days
//        }
//    }
    
    /**
     * Calculate region-based delivery price
     */
    private BigDecimal calculateRegionBasedDeliveryPrice(BigDecimal itemPrice, Region region, boolean isPack) {
        BigDecimal basePrice = isPack ? new BigDecimal("1000") : new BigDecimal("600");
        
        // Adjust base price based on item value
        if (itemPrice.compareTo(new BigDecimal("50000")) < 0) {
            basePrice = isPack ? new BigDecimal("800") : new BigDecimal("500");
        } else if (itemPrice.compareTo(new BigDecimal("100000")) < 0) {
            basePrice = isPack ? new BigDecimal("1000") : new BigDecimal("600");
        } else if (itemPrice.compareTo(new BigDecimal("200000")) < 0) {
            basePrice = isPack ? new BigDecimal("1500") : new BigDecimal("800");
        } else {
            basePrice = isPack ? new BigDecimal("2000") : new BigDecimal("1000");
        }
        
        // Adjust based on region
        switch (region) {
            case NORD:
                return basePrice;
            case SUD:
                return basePrice.multiply(new BigDecimal("1.4"));
            case EST:
                return basePrice.multiply(new BigDecimal("1.2"));
            case OUEST:
                return basePrice.multiply(new BigDecimal("1.1"));
            default:
                return basePrice;
        }
    }
    
    /**
     * Initialize delivery prices for products and packs
     */
//    private void initializeDeliveryPrices() {
//        System.out.println("DataInitializer: Starting delivery prices initialization...");
//
//        try {
//            // Get all products and packs
//            var productsPage = productService.getAllProducts(PageRequest.of(0, 100));
//            var products = productsPage.getContent(); // Get List<Product>
//            var packs = packService.getAllPacks();
//
//            // Get all wilayas
//            List<WilayaDTO> wilayas = wilayaService.getAllWilayas();
//
//            if (products.isEmpty()) {
//                System.out.println("DataInitializer: No products found, skipping delivery price initialization");
//                return;
//            }
//
//            if (wilayas.isEmpty()) {
//                System.out.println("DataInitializer: No wilayas found, skipping delivery price initialization");
//                return;
//            }
//
//            int createdCount = 0;
//
//            // Create delivery prices for first 3 products with first 5 wilayas
//            int productCount = Math.min(3, products.size());
//            int wilayaCount = Math.min(5, wilayas.size());
//
//            for (int i = 0; i < productCount; i++) {
//                Product product = products.get(i);
//
//                for (int j = 0; j < wilayaCount; j++) {
//                    WilayaDTO wilaya = wilayas.get(j);
//
//                    try {
//                        // Calculate delivery price based on product price and wilaya
//                        BigDecimal productPrice = product.getPrice();
//                        BigDecimal deliveryPrice = calculateDeliveryPriceForWilaya(productPrice, wilaya.getCode());
//
//                        // Get estimation days based on wilaya code
//                        int[] estimationDays = getEstimationDaysForWilaya(wilaya.getCode());
//
//                        deliveryPriceService.createDeliveryPriceForProductAndWilaya(
//                            product.getId(),
//                            wilaya.getId(),
//                            deliveryPrice,
//                            estimationDays[0],
//                            estimationDays[1]
//                        );
//
//                        createdCount++;
//                    } catch (Exception e) {
//                        System.err.println("DataInitializer: Error creating delivery price for product " +
//                            product.getId() + " and wilaya " + wilaya.getId() + ": " + e.getMessage());
//                    }
//                }
//
//                // Create region-based prices for the product
//                for (Region region : Region.values()) {
//                    try {
//                        BigDecimal productPrice = product.getPrice();
//                        BigDecimal deliveryPrice = calculateRegionBasedDeliveryPrice(productPrice, region, false);
//                        int[] estimationDays = calculateDeliveryEstimation(region);
//
//                        deliveryPriceService.createDeliveryPriceForProductAndRegion(
//                            product.getId(),
//                            region,
//                            deliveryPrice,
//                            estimationDays[0],
//                            estimationDays[1]
//                        );
//
//                        createdCount++;
//                    } catch (Exception e) {
//                        System.err.println("DataInitializer: Error creating delivery price for product " +
//                            product.getId() + " and region " + region + ": " + e.getMessage());
//                    }
//                }
//            }
//
//            // Create delivery prices for first 2 packs with first 3 wilayas
//            int packCount = Math.min(2, packs.size());
//            int packWilayaCount = Math.min(3, wilayas.size());
//
//            for (int i = 0; i < packCount; i++) {
//                Pack pack = packs.get(i);
//
//                for (int j = 0; j < packWilayaCount; j++) {
//                    WilayaDTO wilaya = wilayas.get(j);
//
//                    try {
//                        // Calculate delivery price based on pack price and wilaya
//                        BigDecimal packPrice = pack.getPackPrice();
//                        BigDecimal deliveryPrice = calculateDeliveryPriceForWilaya(packPrice, wilaya.getCode());
//                        deliveryPrice = deliveryPrice.multiply(new BigDecimal("1.2")); // 20% more for packs
//
//                        int[] estimationDays = getEstimationDaysForWilaya(wilaya.getCode());
//
//                        deliveryPriceService.createDeliveryPriceForPackAndWilaya(
//                            pack.getId(),
//                            wilaya.getId(),
//                            deliveryPrice,
//                            estimationDays[0],
//                            estimationDays[1]
//                        );
//
//                        createdCount++;
//                    } catch (Exception e) {
//                        System.err.println("DataInitializer: Error creating delivery price for pack " +
//                            pack.getId() + " and wilaya " + wilaya.getId() + ": " + e.getMessage());
//                    }
//                }
//
//                // Create region-based prices for the pack
//                for (Region region : Region.values()) {
//                    try {
//                        BigDecimal packPrice = pack.getPackPrice();
//                        BigDecimal deliveryPrice = calculateRegionBasedDeliveryPrice(packPrice, region, true);
//                        int[] estimationDays = calculateDeliveryEstimation(region);
//
//                        deliveryPriceService.createDeliveryPriceForPackAndRegion(
//                            pack.getId(),
//                            region,
//                            deliveryPrice,
//                            estimationDays[0],
//                            estimationDays[1]
//                        );
//
//                        createdCount++;
//                    } catch (Exception e) {
//                        System.err.println("DataInitializer: Error creating delivery price for pack " +
//                            pack.getId() + " and region " + region + ": " + e.getMessage());
//                    }
//                }
//            }
//
//            System.out.println("DataInitializer: Created " + createdCount + " delivery prices");
//
//        } catch (Exception e) {
//            System.err.println("DataInitializer: Error initializing delivery prices: " + e.getMessage());
//            e.printStackTrace();
//        }
//    }
    
    /**
     * Calculate delivery price based on wilaya code
     */
//    private BigDecimal calculateDeliveryPriceForWilaya(BigDecimal itemPrice, String wilayaCode) {
//        // Base delivery price
//        BigDecimal basePrice = new BigDecimal("500");
//
//        // Adjust based on item value
//        if (itemPrice.compareTo(new BigDecimal("50000")) < 0) {
//            basePrice = new BigDecimal("400");
//        } else if (itemPrice.compareTo(new BigDecimal("100000")) < 0) {
//            basePrice = new BigDecimal("600");
//        } else if (itemPrice.compareTo(new BigDecimal("200000")) < 0) {
//            basePrice = new BigDecimal("800");
//        } else {
//            basePrice = new BigDecimal("1000");
//        }
//
//        // Adjust based on wilaya (some are more expensive due to distance)
//        int wilayaNum = Integer.parseInt(wilayaCode);
//        if (wilayaNum > 40) {
//            // South wilayas (more expensive)
//            basePrice = basePrice.multiply(new BigDecimal("1.5"));
//        } else if (wilayaNum > 30) {
//            // Some mid/far wilayas
//            basePrice = basePrice.multiply(new BigDecimal("1.3"));
//        } else if (wilayaNum > 20) {
//            // Mid-distance wilayas
//            basePrice = basePrice.multiply(new BigDecimal("1.1"));
//        }
//
//        return basePrice;
//    }
//
//    /**
//     * Get estimation days for wilaya
//     */
//    private int[] getEstimationDaysForWilaya(String wilayaCode) {
//        int wilayaNum = Integer.parseInt(wilayaCode);
//
//        if (wilayaNum <= 16) {
//            // Northern wilayas - faster delivery
//            return new int[]{1, 2};
//        } else if (wilayaNum <= 30) {
//            // Mid-distance wilayas
//            return new int[]{2, 3};
//        } else if (wilayaNum <= 40) {
//            // Far wilayas
//            return new int[]{3, 5};
//        } else {
//            // Southern wilayas - slowest delivery
//            return new int[]{4, 7};
//        }
//    }
//
//    /**
//     * Initialize client service data
//     */
//    private void initializeClientServiceData() {
//        System.out.println("DataInitializer: Starting client service initialization...");
//
//        try {
//            // Check if client service already exists
//            Optional<ClientServiceDTO> existingClientService = clientServiceService.getActiveClientService();
//            if (existingClientService.isPresent()) {
//                System.out.println("DataInitializer: Client service already exists, skipping initialization");
//                return;
//            }
//
//            // Create sample client service data
//            ClientServiceDTO clientServiceDTO = new ClientServiceDTO();
//            clientServiceDTO.setCompanyName("Meuble Amrane");
//            clientServiceDTO.setAddress("123 Rue de la Paix, Alger, Algérie");
//            clientServiceDTO.setPhone("+213 21 123 456");
//            clientServiceDTO.setEmail("contact@meubleamrane.com");
//            clientServiceDTO.setWorkingDays("Lundi-Vendredi");
//            clientServiceDTO.setWorkingHours("08:00-17:00");
//            clientServiceDTO.setLogoUrl("/placeholder-logo.svg");
//            clientServiceDTO.setLogoAltText("Logo Meuble Amrane");
//            clientServiceDTO.setExperienceYears(15);
//            clientServiceDTO.setExperienceDescription("Spécialisé dans la fabrication de meubles sur mesure depuis 2008. Plus de 1000 projets réalisés avec satisfaction client garantie.");
//            clientServiceDTO.setFacebookUrl("https://facebook.com/meubleamrane");
//            clientServiceDTO.setInstagramUrl("https://instagram.com/meubleamrane");
//            clientServiceDTO.setLinkedinUrl("https://linkedin.com/company/meubleamrane");
//            clientServiceDTO.setWebsiteUrl("https://meubleamrane.com");
//            clientServiceDTO.setActive(true);
//
//            // Create the client service
//            ClientServiceDTO createdClientService = clientServiceService.createClientService(clientServiceDTO);
//            System.out.println("DataInitializer: Client service created successfully with ID: " + createdClientService.getId());
//
//        } catch (Exception e) {
//            System.err.println("DataInitializer: Error creating client service: " + e.getMessage());
//            e.printStackTrace();
//        }
//
//        System.out.println("DataInitializer: Client service initialization completed!");
//    }

}
