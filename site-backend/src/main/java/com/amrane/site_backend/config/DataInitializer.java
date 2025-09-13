package com.amrane.site_backend.config;

import com.amrane.site_backend.entity.*;
import com.amrane.site_backend.dto.*;
import com.amrane.site_backend.service.*;
import com.amrane.site_backend.repository.ProductColorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@Component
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
    
    @Override
    public void run(String... args) throws Exception {
        System.out.println("DataInitializer: Starting initialization...");
        
        try {
            // Initialiser les données seulement si la base est vide
            System.out.println("DataInitializer: Checking if categories are empty...");
            List<CategoryDTO> existingCategories = categoryService.getAllCategories();
            System.out.println("DataInitializer: Found " + existingCategories.size() + " existing categories");
            
            if (existingCategories.isEmpty()) {
                System.out.println("DataInitializer: No categories found, initializing data...");
                initializeData();
            } else {
                System.out.println("DataInitializer: Categories already exist, skipping initialization");
            }
        } catch (Exception e) {
            System.err.println("DataInitializer: Error checking categories: " + e.getMessage());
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
            // Create sample reviews
            System.out.println("DataInitializer: Creating sample reviews...");
            createSampleReviews();
        } catch (Exception e) {
            System.err.println("DataInitializer: Error creating sample reviews: " + e.getMessage());
            e.printStackTrace();
        }
        
        System.out.println("DataInitializer: Initialization completed!");
    }
    
    private void initializeData() {
        System.out.println("Initialisation des données de démonstration...");
        
        // Créer les catégories
        createCategories();
        
        // Créer les produits
        createProducts();
        
        // Créer les promotions
        createPromotions();
        
        // Créer les packs
        createPacks();
        
        System.out.println("Données initialisées avec succès !");
    }
    
    /**
     * Helper method to convert CategoryDTO to Category entity
     */
    private Category convertCategoryDTOToEntity(CategoryDTO categoryDTO) {
        if (categoryDTO == null) {
            return null;
        }
        
        Category category = new Category();
        category.setId(categoryDTO.getId());
        category.setName(categoryDTO.getName());
        category.setDescription(categoryDTO.getDescription());
        category.setImage(categoryDTO.getImage());
        category.setIcon(categoryDTO.getIcon());
        category.setProductCount(categoryDTO.getProductCount());
        category.setSlug(categoryDTO.getSlug());
        return category;
    }
    
    private void createCategories() {
        System.out.println("Creating categories...");
        
        // Create CategoryDTOs with the same data as the frontend
        CategoryDTO[] categories = {
            new CategoryDTO(null, "Chambres à coucher", "Meubles pour chambres à coucher modernes et élégantes", 
                        "/placeholder.svg?height=300&width=300&text=Bedroom", "🛏️", 25, "chambres-a-coucher"),
            new CategoryDTO(null, "Canapés", "Canapés confortables pour votre salon", 
                        "/placeholder.svg?height=300&width=300&text=Sofas", "🛋️", 18, "canapes"),
            new CategoryDTO(null, "Portes chaussures", "Solutions de rangement pour vos chaussures", 
                        "/placeholder.svg?height=300&width=300&text=Shoe+Cabinet", "👠", 12, "portes-chaussures"),
            new CategoryDTO(null, "Éléments de cuisine", "Meubles et accessoires pour votre cuisine", 
                        "/placeholder.svg?height=300&width=300&text=Kitchen", "🍳", 30, "elements-cuisine"),
            new CategoryDTO(null, "Meubles TV", "Meubles TV modernes et fonctionnels", 
                        "/placeholder.svg?height=300&width=300&text=TV+Unit", "📺", 15, "meubles-tv"),
            new CategoryDTO(null, "Tables avec canapés", "Ensembles tables et canapés assortis", 
                        "/placeholder.svg?height=300&width=300&text=Table+Sofa", "🪑", 8, "tables-canapes"),
            new CategoryDTO(null, "Bureaux", "Meubles de bureau pour un espace de travail optimal", 
                        "/placeholder.svg?height=300&width=300&text=Office", "💼", 20, "bureaux"),
            new CategoryDTO(null, "Lits bébé", "Lits et meubles sécurisés pour bébés", 
                        "/placeholder.svg?height=300&width=300&text=Baby+Crib", "👶", 10, "lits-bebe"),
            new CategoryDTO(null, "Armoires", "Armoires spacieuses et élégantes", 
                        "/placeholder.svg?height=300&width=300&text=Wardrobe", "🚪", 22, "armoires"),
            new CategoryDTO(null, "Tables Basses", "Tables basses design pour votre salon", 
                        "/placeholder.svg?height=300&width=300&text=Coffee+Table", "☕", 16, "tables-basses"),
            new CategoryDTO(null, "Ensembles", "Ensembles de meubles coordonnés", 
                        "/placeholder.svg?height=300&width=300&text=Ensemble", "🏠", 14, "ensembles")
        };
        
        for (CategoryDTO categoryDTO : categories) {
            try {
                categoryService.createCategory(categoryDTO);
                System.out.println("Created category: " + categoryDTO.getName());
            } catch (Exception e) {
                System.err.println("Error creating category " + categoryDTO.getName() + ": " + e.getMessage());
            }
        }
        
        System.out.println("Categories creation completed!");
    }
    
    private void createProducts() {
        // Récupérer les catégories - convert DTOs to entities for Product creation
        CategoryDTO canapesDTO = categoryService.getCategoryBySlug("canapes").orElse(null);
        CategoryDTO tablesBassesDTO = categoryService.getCategoryBySlug("tables-basses").orElse(null);
        CategoryDTO armoiresDTO = categoryService.getCategoryBySlug("armoires").orElse(null);
        CategoryDTO bureauxDTO = categoryService.getCategoryBySlug("bureaux").orElse(null);
        CategoryDTO chambresDTO = categoryService.getCategoryBySlug("chambres-a-coucher").orElse(null);
        CategoryDTO ensemblesDTO = categoryService.getCategoryBySlug("ensembles").orElse(null);
        
        // Convert DTOs to entities
        Category canapes = convertCategoryDTOToEntity(canapesDTO);
        Category tablesBasses = convertCategoryDTOToEntity(tablesBassesDTO);
        Category armoires = convertCategoryDTOToEntity(armoiresDTO);
        Category bureaux = convertCategoryDTOToEntity(bureauxDTO);
        Category chambres = convertCategoryDTOToEntity(chambresDTO);
        Category ensembles = convertCategoryDTOToEntity(ensemblesDTO);
        
        Product[] products = {
            new Product(null, "Canapé d'angle moderne", 
                       "Canapé d'angle spacieux et confortable avec revêtement en tissu de haute qualité. Parfait pour les grands salons, il offre un excellent confort et un design contemporain.",
                       new BigDecimal("89000"), new BigDecimal("75000"), new BigDecimal("89000"),
                       "/placeholder.svg?height=400&width=400&text=Canapé+moderne", true, new BigDecimal("4.5"), 24, true,
                       "Dimensions: 220 x 160 x 85 cm\nMatériau: Tissu polyester\nPoids: 45 kg\nGarantie: 2 ans",
                       "Coussins déhoussables, Structure en bois massif, Mousse haute densité, Pieds antidérapants",
                       "220 x 160 x 85 cm", "Tissu polyester", null, null, null, "Moderne", null, "Salon, séjour",
                       ConditionPaiement.APRES_LIVRAISON, canapes, null, null, null, null, null),
            
            new Product(null, "Table basse en verre trempé",
                       "Table basse élégante avec plateau en verre trempé et pieds en métal chromé. Design moderne et minimaliste qui s'adapte à tous les intérieurs.",
                       new BigDecimal("25000"), null, new BigDecimal("25000"),
                       "/placeholder.svg?height=400&width=400&text=Table+basse", true, new BigDecimal("4.2"), 18, true,
                       "Dimensions: 120 x 60 x 45 cm\nMatériau: Verre trempé, métal chromé\nPoids: 25 kg\nGarantie: 1 an",
                       "Verre sécurit, Pieds antidérapants, Facile à nettoyer, Design moderne",
                       "120 x 60 x 45 cm", "Verre trempé, métal chromé", null, null, null, "Minimaliste", null, "Salon, bureau",
                       ConditionPaiement.SUR_COMMANDE, tablesBasses, null, null, null, null, null),
            
            new Product(null, "Armoire 3 portes avec miroir",
                       "Grande armoire avec 3 portes, étagères ajustables et barre de penderie. Une porte avec miroir intégré pour plus de praticité.",
                       new BigDecimal("65000"), new BigDecimal("55000"), new BigDecimal("65000"),
                       "/placeholder.svg?height=400&width=400&text=Armoire+3+portes", true, new BigDecimal("4.7"), 31, false,
                       "Dimensions: 180 x 200 x 60 cm\nMatériau: Panneau de particules mélaminé\nPoids: 85 kg\nGarantie: 3 ans",
                       "3 portes battantes, Étageres ajustables, Barre de penderie, Miroir intégré",
                       "180 x 200 x 60 cm", "Panneau de particules mélaminé", "3 portes", "Armoire penderie", null, "Classique", null, "Chambre, dressing",
                       ConditionPaiement.AVANT_LIVRAISON, armoires, null, null, null, null, null),
            
            new Product(null, "Bureau d'angle ergonomique",
                       "Bureau d'angle spacieux avec tiroirs et espace de rangement optimisé. Idéal pour le télétravail ou les étudiants.",
                       new BigDecimal("45000"), null, new BigDecimal("45000"),
                       "/placeholder.svg?height=400&width=400&text=Bureau+angle", false, new BigDecimal("4.3"), 12, true,
                       "Dimensions: 140 x 120 x 75 cm\nMatériau: MDF laqué\nPoids: 35 kg\nGarantie: 2 ans",
                       "Forme en L, 3 tiroirs, Passe-câbles, Surface anti-rayures",
                       "140 x 120 x 75 cm", "MDF laqué", "3 tiroirs", null, null, "Moderne", "Tiroirs et étagères", "Bureau, étude",
                       ConditionPaiement.SUR_COMMANDE, bureaux, null, null, null, null, null),
            
            new Product(null, "Ensemble chambre complète",
                       "Ensemble complet pour chambre : lit 160x200, 2 chevets, commode et armoire. Style moderne et élégant.",
                       new BigDecimal("120000"), new BigDecimal("95000"), new BigDecimal("120000"),
                       "/placeholder.svg?height=400&width=400&text=Chambre+complète", true, new BigDecimal("4.8"), 45, true,
                       "Lit: 160 x 200 cm\nArmoire: 180 x 200 x 60 cm\nCommode: 120 x 80 x 45 cm\nMatériau: Panneau de particules mélaminé\nGarantie: 5 ans",
                       "Lit avec tête de lit, 2 tables de chevet, Commode 6 tiroirs, Armoire 3 portes",
                       "Lit: 160 x 200 cm", "Panneau de particules mélaminé", "Commode 6 tiroirs, Armoire 3 portes", null, null, "Moderne", "Armoire et commode", "Chambre à coucher",
                       ConditionPaiement.APRES_LIVRAISON, chambres, null, null, null, null, null),
            
            new Product(null, "Ensemble salon complet",
                       "Ensemble salon : canapé 3 places, 2 fauteuils, table basse et meuble TV. Harmonie parfaite pour votre salon.",
                       new BigDecimal("150000"), new BigDecimal("125000"), new BigDecimal("150000"),
                       "/placeholder.svg?height=400&width=400&text=Salon+complet", true, new BigDecimal("4.6"), 38, true,
                       "Canapé: 200 x 90 x 85 cm\nFauteuils: 80 x 90 x 85 cm (x2)\nTable basse: 120 x 60 x 45 cm\nMeuble TV: 150 x 45 x 50 cm\nMatériau: Tissu et bois massif\nGarantie: 3 ans",
                       "Canapé 3 places, 2 fauteuils assortis, Table basse, Meuble TV avec rangements",
                       "Canapé: 200 x 90 x 85 cm", "Tissu et bois massif", null, null, null, "Moderne", "Meuble TV avec rangements", "Salon, séjour",
                       ConditionPaiement.APRES_LIVRAISON, ensembles, null, null, null, null, null)
        };
        
        for (Product product : products) {
            Product savedProduct = productService.createProduct(product);
            // Add colors to the product
            addColorsToProduct(savedProduct);
        }
    }
    
    private void createPromotions() {
        // Get category DTOs and convert to entities
        CategoryDTO canapesDTO = categoryService.getCategoryBySlug("canapes").orElse(null);
        CategoryDTO chambresDTO = categoryService.getCategoryBySlug("chambres-a-coucher").orElse(null);
        CategoryDTO armoiresDTO = categoryService.getCategoryBySlug("armoires").orElse(null);
        CategoryDTO cuisineDTO = categoryService.getCategoryBySlug("elements-cuisine").orElse(null);
        
        Category canapes = convertCategoryDTOToEntity(canapesDTO);
        Category chambres = convertCategoryDTOToEntity(chambresDTO);
        Category armoires = convertCategoryDTOToEntity(armoiresDTO);
        Category cuisine = convertCategoryDTOToEntity(cuisineDTO);
        
        Promotion[] promotions = {
            new Promotion(null, "Soldes d'été - 30% de réduction",
                         "Profitez de 30% de réduction sur tous les canapés et fauteuils",
                         "/placeholder.svg?height=300&width=400&text=Soldes+été",
                         Promotion.PromotionType.PERCENTAGE, new BigDecimal("30"), "SUMMER30",
                         LocalDateTime.now().minusDays(30), LocalDateTime.now().plusDays(30), true,
                         new BigDecimal("50000"), Arrays.asList(canapes)),
            
            new Promotion(null, "Livraison gratuite",
                         "Livraison gratuite pour toute commande supérieure à 100 000 DA",
                         "/placeholder.svg?height=300&width=400&text=Livraison+gratuite",
                         Promotion.PromotionType.SHIPPING, new BigDecimal("0"), null,
                         LocalDateTime.now().minusDays(365), LocalDateTime.now().plusDays(365), true,
                         new BigDecimal("100000"), Arrays.asList()),
            
            new Promotion(null, "Offre spéciale chambres",
                         "15% de réduction sur tous les meubles de chambre à coucher",
                         "/placeholder.svg?height=300&width=400&text=Offre+chambre",
                         Promotion.PromotionType.PERCENTAGE, new BigDecimal("15"), "BEDROOM15",
                         LocalDateTime.now().minusDays(15), LocalDateTime.now().plusDays(15), true,
                         new BigDecimal("30000"), Arrays.asList(chambres, armoires)),
            
            new Promotion(null, "Pack cuisine -20%",
                         "20% de réduction sur tous les éléments de cuisine",
                         "/placeholder.svg?height=300&width=400&text=Pack+cuisine",
                         Promotion.PromotionType.PERCENTAGE, new BigDecimal("20"), "KITCHEN20",
                         LocalDateTime.now().minusDays(60), LocalDateTime.now().minusDays(30), false,
                         new BigDecimal("40000"), Arrays.asList(cuisine))
        };
        
        for (Promotion promotion : promotions) {
            promotionService.createPromotion(promotion);
        }
    }
    
    private void createPacks() {
        Pack[] packs = {
            new Pack(null, "Pack Salon Complet",
                    "Ensemble complet pour votre salon : canapé 3 places, table basse et meuble TV",
                    "/placeholder.svg?height=300&width=600&text=Pack+Salon",
                    new BigDecimal("199000"), new BigDecimal("159000"), new BigDecimal("40000"),
                    "Canapé 3 places en tissu, Table basse en verre trempé, Meuble TV avec rangements, Livraison et montage inclus",
                    "salon", true, LocalDateTime.now().plusDays(60), null),
            
            new Pack(null, "Pack Chambre Parentale",
                    "Tout le nécessaire pour une chambre moderne : lit, armoire et tables de chevet",
                    "/placeholder.svg?height=300&width=600&text=Pack+Chambre",
                    new BigDecimal("145000"), new BigDecimal("115000"), new BigDecimal("30000"),
                    "Lit 160x200 avec tête de lit, Armoire 3 portes, 2 tables de chevet assorties, Matelas inclus",
                    "bedroom", true, null, null),
            
            new Pack(null, "Pack Bureau Professionnel",
                    "Espace de travail complet avec bureau, chaise et rangements",
                    "/placeholder.svg?height=300&width=600&text=Pack+Bureau",
                    new BigDecimal("89000"), new BigDecimal("69000"), new BigDecimal("20000"),
                    "Bureau d'angle avec tiroirs, Chaise ergonomique, Étageres murale, Lampe de bureau LED",
                    "office", true, LocalDateTime.now().plusDays(30), null),
            
            new Pack(null, "Pack Cuisine Moderne",
                    "Éléments essentiels pour une cuisine fonctionnelle et moderne",
                    "/placeholder.svg?height=300&width=600&text=Pack+Cuisine",
                    new BigDecimal("250000"), new BigDecimal("199000"), new BigDecimal("51000"),
                    "Éléments hauts et bas, Plan de travail en quartz, Électroménager intégré, Installation comprise",
                    "kitchen", false, null, null)
        };
        
        for (Pack pack : packs) {
            packService.createPack(pack);
        }
    }
    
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
            )),
            new Wilaya("02", "الشلف", Arrays.asList(
                "الشلف", "تنس", "بنايرية", "الكريمية", "تاجنة", "تاوقريت", "بني حواء", "صبحة", "حرشون", 
                "أولاد فارس", "سيدي عكاشة", "بوقادير", "بني راشد", "تلعصة", "هرنفة", "وادي قوسين", 
                "الظهرة", "أولاد عباس", "سنجاس", "زبوجة", "وادي سلي", "أبو الحسن", "المرسى", "الشطية", 
                "سيدي عبد الرحمان", "موسادك", "الحجاج", "لبيض مجاجة", "وادي رهيو", "أولاد بن عبد القادر", 
                "بوزغاية", "عين مران", "أم الدروع", "بريرة", "بني بوعتاب"
            )),
            new Wilaya("03", "الأغواط", Arrays.asList(
                "الأغواط", "قصر الحيران", "بن ناصر بن شهرة", "سيدي مخلوف", "حاسي الدلاعة", "حاسي الرمل", 
                "عين ماضي", "تاجموت", "الخنق", "قلتة سيدي سعد", "عين سيدي علي", "البيضاء", "بريدة", 
                "الغيشة", "الحويطة", "سبقاق", "تاويالة", "تاجرونة", "أفلو", "العسافية", "وادي مرة", 
                "وادي مزي", "سيدي بوزيد", "البيضاء"
            )),
            new Wilaya("04", "أم البواقي", Arrays.asList(
                "أم البواقي", "عين البيضاء", "عين مليلة", "بحير الشرقي", "العامرية", "سيقوس", "البلخي", 
                "عين بابوش", "بريش", "أولاد حملة", "ضلعة", "عين كرشة", "هنشير تومغاني", "الجازية", 
                "عين الديس", "فكيرينة", "سوق نعمان", "زورق", "الفجوج بوغرارة السعودي", "أولاد زواي", 
                "بير الشهداء", "قصر صباحي", "وادي نيني", "مسكيانة", "عين فكرون", "رحبات", "عين الزيتون", 
                "أولاد قاسم", "الحرملية"
            )),
            new Wilaya("05", "باتنة", Arrays.asList(
                "باتنة", "غسيرة", "معافة", "مروانة", "سريانة", "منعة", "المعذر", "تازولت", "نقاوس", 
                "قيقبة", "إينوغيسن", "عيون العصافير", "جرمة", "بيطام", "عبد القادر", "أريس", "كيمل", 
                "تيلاطو", "عين جاسر", "أولاد سلام", "تيغرغار", "عين ياقوت", "فسديس", "سفيان", "رحبات", 
                "تيغانمين", "لمسان", "قصر بلزمة", "سقانة", "إشمول", "فم الطوب", "بني فضالة الحقانية", 
                "وادي الماء", "تالخمت", "بوزينة", "شمورة", "وادي الشعبة", "تاكسلنت", "قصبات", "أولاد عوف", 
                "بومقر", "بريكة", "جزار", "تكوت", "عين التوتة", "هيدوسة", "ثنية العابد", "وادي تاقة", 
                "أولاد فاضل", "تيمقاد", "رأس العيون", "شير", "أولاد سي سليمان", "زانة البيضاء", "مدوكال", 
                "أولاد عمار", "الحاسي", "لازرو", "بومية", "بولهيلات", "لمسن"
            )),
            new Wilaya("06", "بجاية", Arrays.asList(
                "بجاية", "أميزور", "فرعون", "تاوريرت إيغيل", "شلاطة", "تاموقرة", "تيمزريت", "سوق الثنين", 
                "مسيسنة", "تينبدار", "تيشي", "سمعون", "كنديرة", "تيفرة", "إغرام", "أمالو", "إغيل علي", 
                "فنايا", "تودجة", "درقينة", "سيدي عياد", "أوكاس", "بني جليل", "أدكار", "أكبو", "صدوق", 
                "تازمالت", "آيت رزين", "شميني", "سوق أوفلة", "تاسكريوت", "تيبان", "تالة حمزة", "برباشة", 
                "بني كسيلة", "أوزلاقن", "بوحمزة", "بني مليكش"
            )),
            new Wilaya("07", "بسكرة", Arrays.asList(
                "بسكرة", "سيدي عقبة", "شتمة", "مشونش", "الكنتارة", "عين ناقة", "زريبة الوادي", "الفيض", 
                "تولقة", "ليوة", "ليشانة", "أولاد جلال", "سيدي خالد", "مليلي", "مزيرعة", "بوشقرون", 
                "الغروس", "الوطاية", "جمورة", "عين زعطوط", "الحجيرة", "خنقة سيدي ناجي", "أورلال", 
                "مخادمة", "الحوش", "برانيس", "برج بن عزوز", "مكونة", "دوسن", "الشعيبة", "أولاد حداد", 
                "خنقة سيدي ناجي"
            )),
            new Wilaya("08", "بشار", Arrays.asList(
                "بشار", "كنادسة", "لحمر", "بني عونيف", "تينودي", "أولاد خودير", "بوكايس", "مغويل", 
                "تابلبالة", "إغلي", "تاغيت", "الواتة", "بني إخليف", "كرزاز", "كسابي", "تامترت", 
                "بني عباس", "تينودي", "البيوض", "أولاد خودير", "أبادلة"
            )),
            new Wilaya("09", "البليدة", Arrays.asList(
                "البليدة", "الشريعة", "بوفاريك", "الأربعاء", "وادي العليق", "بوقرة", "غوراية", "عين رومانة", 
                "الصومعة", "بوينان", "أولاد يعيش", "الشفة", "حمام ملوان", "بن خليل", "سوحان", "أولاد سلامة", 
                "بني تامو", "بوعرفة", "مفتاح", "الريضان", "جبل الوحش", "العفرون", "الشبلي", "موزاية", 
                "وادي العليق", "بني مراد"
            )),
            new Wilaya("10", "البويرة", Arrays.asList(
                "البويرة", "عين بسام", "بير غبالو", "برج أخريص", "الهاشمية", "سوق الخميس", "قادرية", "هنيف", 
                "ديرة", "عين الحجل", "جعبة", "عين لالوي", "عين تركي", "غبالو", "بشلول", "الشريفة", "بويش", 
                "العجيبة", "حجوط", "لكحل", "معالة", "مشدالة", "أولاد راشد", "راوراوة", "الريضان", "سحريج", 
                "سور الغزلان", "تاغزوت", "تاقديت", "عين بسام", "المقراني", "برج أروما", "حيزر", "معمورة", 
                "وادي البردي", "أولاد راشد", "زبربر", "عين الحجل", "دشمية", "الخبوزية", "عين تركي", 
                "آث منصور", "بودربالة", "بوقرام", "الأسنام", "حجيرة زرقة", "مزدور", "أولاد راشد", "تاغزوت"
            )),
            new Wilaya("11", "تمنراست", Arrays.asList(
                "تمنراست", "أباليسة", "إن قزام", "تين زواتين", "تينجروك", "إن أمناس", "إن صالح"
            )),
            new Wilaya("12", "تبسة", Arrays.asList(
                "تبسة", "بير العاتر", "الشريعة", "ستة", "الحويجبات", "صفصاف الوسرى", "حمامات", "نقرين", 
                "بير مقدم", "الكويف", "مرسوط", "الوجلة", "بير دهب", "المريج", "بولحاف الدير", "بكارية", 
                "بوخضرة", "الونزة", "العربي بن مهيدي", "الزوابي", "تليجان", "عين زرقة", "الما لبيود", 
                "أم علي", "فركان", "قوريقر"
            )),
            new Wilaya("13", "تلمسان", Arrays.asList(
                "تلمسان", "منصورة", "شتوان", "ندرومة", "غزاوت", "رمشي", "بني صاف", "أولاد ميمون", "عمير", 
                "عين طلوت", "صبرة", "هنايا", "مغنية", "حمام بوغرارة", "سبرة", "بوهلو", "سيدي عبد الله", 
                "سبدو", "بني وارسوس", "سيدي مجاهد", "عين غرابة", "أولاد ريحة", "عين نحالة", "بن سكران", 
                "تيانت", "باب العسة", "دار يغمراسن", "فلاوسن", "أزايل", "سبعة شيوخ", "ترني بني هديل", 
                "بني سميل", "عين فتاح", "الغور", "وادي لخضر", "عين يوسف", "زناتة", "سيدي جيلالي", 
                "بني بحدل", "الفحول", "حونين", "تيانت", "أولاد ميمون", "عمير", "عين طلوت", "صبرة", 
                "هنايا", "مغنية", "حمام بوغرارة", "سبرة"
            )),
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
            )),
            new Wilaya("15", "تيزي وزو", Arrays.asList(
                "تيزي وزو", "عين الحمام", "أقبيل", "فريحة", "سوامة", "مغتراس", "أردجن", "تيزي جنات", 
                "بونوح", "دراع الميزان", "تيزي راشد", "زكري", "واغنون", "عين زاوية", "مكيرة", "آيت يحيى", 
                "آيت محمد", "بني دوالة", "إيليلتن", "بوزيقان", "آيت أغوجانة"
            )),
            new Wilaya("16", "الجزائر", Arrays.asList(
                "الجزائر الوسط", "سيدي امحمد", "المدنية", "حامة الأنصار", "باب الوادي", "بولوغين", "القصبة", 
                "وادي قريش", "بير مراد رايس", "البيار", "بوزريعة", "بئر خادم", "الحراش", "براقي", "وادي السمار", 
                "بوروبة", "حسين داي", "القبة", "باش جراح", "دار البيضاء", "باب الزوار", "بن عكنون", 
                "دالي إبراهيم", "الحميز", "رايس حميدو", "جسر قسنطينة", "المرادية", "حيدرة", "برج الكيفان", 
                "المقرية", "بني مسوس", "الأوكاليبتوس", "بيرتوتة", "تسالة المرجة", "أولاد شبل", "سيدي موسى", 
                "عين طاية", "برج البحري", "المرسى", "هراوة", "الرويبة", "الرغاية", "عين بنيان", "سطاوالي", 
                "زرالدة", "مهلمة", "الرحمانية", "سويدانية", "الشراقة", "أولاد فايت", "العاشور", "دراريا", 
                "الدويرة", "بابا حسن", "خرايسية", "سولة"
            )),
            new Wilaya("17", "الجلفة", Arrays.asList(
                "الجلفة", "مسعد", "الغويديد", "حاسي بحبح", "عين معبد", "سد رحال", "فيض البطمة", "بيرين", 
                "بويرة الأحداب", "زكار", "عين الخميس", "سيدي بايزيد", "مليليحة", "الإدريسية", "دويس", 
                "حاسي الفحل", "مسياف", "قطارة", "عين الإبل", "عين أوسرة", "بن هار", "بن يعقوب", "الشارف", 
                "دلدول", "دار الشيوخ", "عين الشهداء", "التاجين", "قويدر", "حاسي فدول", "سلمانة", "زعفران", 
                "عمورة", "عين فكة", "تادميت", "الغيشة"
            )),
            new Wilaya("18", "جيجل", Arrays.asList(
                "جيجل", "إراقن", "الطاهير", "زيامة منصورية", "الطاهير", "الأمير عبد القادر", "شقفة", 
                "شحنة", "الميلية", "سيدي معروف", "سطارة", "الأنصر", "سيدي عبد العزيز", "قاوس", "غبالة", 
                "بوراوي بلهادف", "جيملة", "سلمى بن زيادة", "بودرية بني ياجيس", "قمار وادي أجدول", "تاسينة", 
                "جيملة بني هبيبي", "برج الطاهر", "أولاد يحيى خدروش", "بوسيف أولاد عسكر", "أولاد رابح", "واجانة"
            )),
            new Wilaya("19", "سطيف", Arrays.asList(
                "سطيف", "عين الكبيرة", "دحماشة", "بابور", "قجال", "عين لحجر", "بوسلام", "بير العاتر", 
                "بني عزيز", "أولاد عدوان", "روسفة", "أولاد صابور", "قنزت", "مزلوق", "بازر سخرة", "حمام السخنة", 
                "عين روا", "بيضاء برج", "الولمة", "جميلة", "بني وارتيلان", "سرج الغول", "حمام قرقور", 
                "آيت نوال مزادة", "بوقاعة", "سطيف", "تاخودة", "بني شبانة", "أولاد تيبان", "هامة", "معمورة", 
                "عين أبيسة", "دراع قبيلة", "بير حداد", "الوريسية", "تايا", "صالة", "تيلة", "بني موحلي", 
                "حربيل", "الولجة", "تيزي نبشار", "أولاد سي سليمان", "بني فودة", "تاخودة", "آيت تيزي", 
                "مكلة", "قيطة زرقة", "عين السبت", "حمام السخنة", "صالح باي", "عين أرنات", "عين أزال", 
                "بني حجين", "بني وسين", "الحاسي", "أولاد براهم", "قصر الأبطال", "عمونة"
            )),
            new Wilaya("20", "سعيدة", Arrays.asList(
                "سعيدة", "دويس ثابت", "أولاد خالد", "مولاي العربي", "يوب", "هونت", "سيدي عمر", "سعيدة", 
                "أولاد براهم", "تيرسين", "عين الحجل", "أولاد خالد", "سيدي بوبكر", "الحساسنة", "معمورة", 
                "سيدي عمر", "عين سلطان"
            )),
            new Wilaya("21", "سكيكدة", Arrays.asList(
                "سكيكدة", "عين زويت", "الحدائق", "أزابة", "جندل سعيد محمد", "عين شرشار", "بكوش لخضر", 
                "بن عزوز", "الس سبت", "قولو", "الشرايع", "كركرة", "أولاد عطية", "وادي الزهور", "الزيتونة", 
                "العروش", "صالح بوشعور", "تمالوس", "عين بوزيان", "رمضان جمال", "بني ولبان", "فل فلة", 
                "حمادي كرومة", "سيدي مزغيش", "بني بشير", "كنواع", "الغدير", "بوشتاتة", "أم الطوب", 
                "عين كرشة", "حمادي كرومة", "ولجة بولبلوط", "مسيسين", "أولاد هبة", "خناق مايون", "الس سبت"
            )),
            new Wilaya("22", "سيدي بلعباس", Arrays.asList(
                "سيدي بلعباس", "تسالة", "سيدي براهيم", "مصطفى بن براهيم", "سيدي لحسن", "عين ثريد", 
                "حاسي زهانة", "تينموني", "سيدي يعقوب", "لمطار", "تابية", "مرين", "رأس العين", "عين تندامين", 
                "أمرناس", "تلاغ", "عين الإبل", "مولاي سليسة", "برج البحري", "مرحوم", "تفسور", "بيلعربي", 
                "سهالة ثورة", "عين أدن", "سيدي خالد", "عين ثريد", "بناخيبة شلية", "وادي سفيون", "تينيرة", 
                "مولاي سليسة", "برج البحري", "مرحوم"
            )),
            new Wilaya("23", "عنابة", Arrays.asList(
                "عنابة", "برحال", "عين الباردة", "الحدجار", "سرايدي", "عزابة", "بوحدجار", "الحجار", 
                "الطارف", "بوثلجة", "عين عصفور", "الشط"
            )),
            new Wilaya("24", "قالمة", Arrays.asList(
                "قالمة", "بوحمدان", "نشماية", "بوحشانة", "بني مزلين", "حمام دباغ", "بوعاتي محمود", "خميسة", 
                "عين حساينية", "روكنية", "دايرة", "بوحشانة", "عين العربي", "فجوج", "عين مخلوف", "حمام النبايل", 
                "عين الصفراء", "عين بن بيضاء", "أولاد علي", "عين رقادة", "بلخير", "سلاوة عنونة", "عين صندل", 
                "هليوبوليس", "عين لاروي", "مجاز الصفاء", "خزارة", "حمام مسخوطين", "بوعاتي محمود", "عين بوزيان", 
                "عين الصفراء", "عين بن بيضاء", "أولاد علي", "عين رقادة", "بلخير"
            )),
            new Wilaya("25", "قسنطينة", Arrays.asList(
                "قسنطينة", "حامة بوزيان", "الخروب", "عين عبيد", "زيغود يوسف", "الحامة", "مسعود بوجريو", 
                "بن بادس", "ديدوش مراد", "عين السمارة", "بني حميدان", "أولاد رحمون", "عزابة", "جبل الوحش", 
                "عين عبيد", "الخروب", "حامة بوزيان"
            )),
            new Wilaya("26", "المدية", Arrays.asList(
                "المدية", "أولاد أنتار", "سوقر", "سغوان", "البرواقية", "بوغار", "عين بوسيف", "عزيز", 
                "الشلالة", "بن شكاو", "جواب", "سي المحجوب", "قصر البخاري", "أولاد دايد", "الحوضة", "تابلاط", 
                "سنجاس", "الغيشة", "بوعيش", "مفتاح", "شنيقل", "عين القصير", "الدرعية", "تيزي المهدي", 
                "بوغزول", "خمس جوامع", "بوعيش", "مفتاح", "شنيقل", "عين القصير", "الدرعية", "تيزي المهدي", 
                "بوغزول", "خمس جوامع", "بوعيش", "مفتاح", "شنيقل", "عين القصير", "الدرعية", "تيزي المهدي", 
                "بوغزول", "خمس جوامع", "بوعيش", "مفتاح", "شنيقل", "عين القصير", "الدرعية", "تيزي المهدي", 
                "بوغزول", "خمس جوامع", "بوعيش", "مفتاح", "شنيقل", "عين القصير", "الدرعية", "تيزي المهدي", 
                "بوغزول", "خمس جوامع"
            )),
            new Wilaya("27", "مستغانم", Arrays.asList(
                "مستغانم", "فرناكة", "سيدي علي", "عين تادلس", "حاسي مماش", "سيرات", "عين نويسي", "مزغران", 
                "صيادة", "وادي الخير", "عشعاشة", "حجاج", "طواهرية", "سيدي لخضر", "ستيدية", "أولاد مع الله", 
                "صور الغزلان", "وادي الخير", "بوقيرات", "خير الدين", "عين بودينار", "مسرى", "بن عبد المالك رمضان", 
                "عبد المالك رمضان", "حاسي مماش", "سيرات", "عين نويسي", "مزغران", "صيادة", "وادي الخير", 
                "عشعاشة", "حجاج", "طواهرية", "سيدي لخضر"
            )),
            new Wilaya("28", "المسيلة", Arrays.asList(
                "المسيلة", "بوسعادة", "أولاد دراج", "الحوامد", "حمام الضلعة", "أولاد عدي الكراكدة", "بن سرور", 
                "وادي الخير", "تارمونت", "المطارفة", "خبانة", "محمد بوضياف", "عين الحجل", "عين فارس", 
                "عين الريش", "بئر فضة", "أولاد سيدي براهيم", "بربار", "سيدي عامر", "تامسة", "بن سرور", 
                "وادي الخير", "تارمونت", "المطارفة", "خبانة", "محمد بوضياف", "عين الحجل", "عين فارس", 
                "عين الريش", "بئر فضة", "أولاد سيدي براهيم", "بربار", "سيدي عامر", "تامسة"
            )),
            new Wilaya("29", "معسكر", Arrays.asList(
                "معسكر", "سيق", "تيزي", "عين فراس", "الحشم", "الحلوي", "الغروس", "سيدي قادة", "عين فكان", 
                "الماموني", "فروحة", "الكرط", "سيدي عبد الجبار", "عوف", "بوحنيفية", "حاسي الغلة", "سيدي بوجنان", 
                "مقطع الدوز", "الحشم", "الحلوي", "الغروس", "سيدي قادة", "عين فكان", "الماموني", "فروحة", 
                "الكرط", "سيدي عبد الجبار", "عوف", "بوحنيفية", "حاسي الغلة", "سيدي بوجنان", "مقطع الدوز"
            )),
            new Wilaya("30", "ورقلة", Arrays.asList(
                "ورقلة", "عين البيضاء", "الحجيرة", "الرويسات", "انقوسة", "تيماسين", "تقرت", "تماسين", 
                "المقارين", "الطيبات", "سيدي خويلد", "حاسي مسعود", "الحجيرة", "الرويسات", "انقوسة", 
                "تيماسين", "تقرت", "تماسين", "المقارين", "الطيبات", "سيدي خويلد", "حاسي مسعود"
            )),
            new Wilaya("31", "وهران", Arrays.asList(
                "وهران", "السانيا", "عين الترك", "الكرمة", "بئر الجير", "حاسي بونيف", "حاسي مفسوخ", 
                "مرسى الحجاج", "بوتليليس", "عين الكرمة", "الطاهير", "عين الترك", "الكرمة", "بئر الجير", 
                "حاسي بونيف", "حاسي مفسوخ", "مرسى الحجاج", "بوتليليس", "عين الكرمة", "الطاهير"
            )),
            new Wilaya("32", "البيض", Arrays.asList(
                "البيض", "روقيبة", "الشقيق", "عين الصفراء", "مغرار", "الأبيض سيدي الشيخ", "بوقطب", 
                "الكاف الأحمر", "مكمن بن عمار", "تيوت", "بريزينة", "الغاسول", "الشقيق", "عين الصفراء", 
                "مغرار", "الأبيض سيدي الشيخ", "بوقطب", "الكاف الأحمر", "مكمن بن عمار", "تيوت", "بريزينة", "الغاسول"
            )),
            new Wilaya("33", "إليزي", Arrays.asList(
                "إليزي", "جانت", "برج عمر إدريس", "ديبديب", "إن أميناس", "جانت", "برج عمر إدريس", "ديبديب", "إن أميناس"
            )),
            new Wilaya("34", "برج بوعريريج", Arrays.asList(
                "برج بوعريريج", "رأس الوادي", "برج زمورة", "منصورة", "الحمادية", "عين تسرة", "برج الغدير", 
                "بلعيمور", "الرابطة", "تقلعيت", "الحسناوة", "الماين", "تسامرت", "عين تاغروت", "غيلاسة", 
                "الأشعاشنة", "الحمادية", "عين تسرة", "برج الغدير", "بلعيمور", "الرابطة", "تقلعيت", 
                "الحسناوة", "الماين", "تسامرت", "عين تاغروت", "غيلاسة", "الأشعاشنة"
            )),
            new Wilaya("35", "بومرداس", Arrays.asList(
                "بومرداس", "الناصرية", "برج منايل", "الثنية", "تيجلابين", "شعبة العامر", "بودواو", "أفير", 
                "سي مصطفى", "سوق الحد", "بني عمران", "الكورسو", "أولاد موسى", "لقاطة", "دلس", "زموري", 
                "إيسر", "الناصرية", "برج منايل", "الثنية", "تيجلابين", "شعبة العامر", "بودواو", "أفير", 
                "سي مصطفى", "سوق الحد", "بني عمران", "الكورسو", "أولاد موسى", "لقاطة", "دلس", "زموري", "إيسر"
            )),
            new Wilaya("36", "الطارف", Arrays.asList(
                "الطارف", "بوثلجة", "عين العسل", "القالة", "عين الكرمة", "بوحجار", "الشط", "زريزر", 
                "شحاني", "بسباس", "بوقوس", "الدرعان", "عين العسل", "القالة", "عين الكرمة", "بوحجار", 
                "الشط", "زريزر", "شحاني", "بسباس", "بوقوس", "الدرعان"
            )),
            new Wilaya("37", "تندوف", Arrays.asList(
                "تندوف", "أم العسل", "أم العسل"
            )),
            new Wilaya("38", "تيسمسيلت", Arrays.asList(
                "تيسمسيلت", "الأربعاء", "تحنة", "بوقايد", "لرجام", "سيدي العنتري", "أولاد بسام", "تينركوك", 
                "لايون", "يوسفية", "سيدي بوتوشنت", "مليانة", "الأربعاء", "تحنة", "بوقايد", "لرجام", 
                "سيدي العنتري", "أولاد بسام", "تينركوك", "لايون", "يوسفية", "سيدي بوتوشنت", "مليانة"
            )),
            new Wilaya("39", "الوادي", Arrays.asList(
                "الوادي", "قمار", "الرباح", "المقرن", "كوينين", "الطالب العربي", "حاسي خليفة", "تريفاوي", 
                "المغير", "جامعة", "الدبيلة", "سيدي عون", "الرباح", "المقرن", "كوينين", "الطالب العربي", 
                "حاسي خليفة", "تريفاوي", "المغير", "جامعة", "الدبيلة", "سيدي عون"
            )),
            new Wilaya("40", "خنشلة", Arrays.asList(
                "خنشلة", "متوسة", "كايس", "باغاي", "الحامة", "بوحمامة", "العوينات", "تاملوكة", "انسيغة", 
                "أولاد رشاش", "الطوق", "يابوس", "خيران", "شليا", "متوسة", "كايس", "باغاي", "الحامة", 
                "بوحمامة", "العوينات", "تاملوكة", "انسيغة", "أولاد رشاش", "الطوق", "يابوس", "خيران", "شليا"
            )),
            new Wilaya("41", "سوق أهراس", Arrays.asList(
                "سوق أهراس", "سدراتة", "الحدادة", "أولاد إدريس", "تيفاش", "زعروريا", "تاورة", "ماكن", 
                "قسنطينة", "أم العظام", "بئر بوحوش", "مداوروش", "أولاد مؤمن", "سدراتة", "الحدادة", 
                "أولاد إدريس", "تيفاش", "زعروريا", "تاورة", "ماكن", "قسنطينة", "أم العظام", "بئر بوحوش", 
                "مداوروش", "أولاد مؤمن"
            )),
            new Wilaya("42", "تيبازة", Arrays.asList(
                "تيبازة", "الشفة", "منصورية", "بوركيكة", "دويرة", "سيدي راشد", "أحمد راشدي", "الناصرية", 
                "بوهارون", "حجوط", "سيدي غيلاس", "بوعينان", "الشفة", "منصورية", "بوركيكة", "دويرة", 
                "سيدي راشد", "أحمد راشدي", "الناصرية", "بوهارون", "حجوط", "سيدي غيلاس", "بوعينان"
            )),
            new Wilaya("43", "ميلة", Arrays.asList(
                "ميلة", "فرجيوة", "شلغوم العيد", "أولاد خلوف", "عين مليلة", "تاجنانت", "قرارم قوقة", 
                "بوحاتم", "حمالة", "عين البيضاء", "تيبرقنت", "دراحي بوصلاح", "فرجيوة", "شلغوم العيد", 
                "أولاد خلوف", "عين مليلة", "تاجنانت", "قرارم قوقة", "بوحاتم", "حمالة", "عين البيضاء", 
                "تيبرقنت", "دراحي بوصلاح"
            )),
            new Wilaya("44", "عين الدفلى", Arrays.asList(
                "عين الدفلى", "خميس مليانة", "رويبة", "العطاف", "العبادية", "الصبحة", "بوركة", "الحجاج", 
                "عين السلطان", "تاشتة زقاغة", "سيدي لخضر", "بوقيرة", "خميس مليانة", "رويبة", "العطاف", 
                "العبادية", "الصبحة", "بوركة", "الحجاج", "عين السلطان", "تاشتة زقاغة", "سيدي لخضر", "بوقيرة"
            )),
            new Wilaya("45", "النعامة", Arrays.asList(
                "النعامة", "عين الصفراء", "مشرية", "القصدير", "أسلة", "تيوت", "صفيصيفة", "مكمن بن عمار", 
                "عين الصفراء", "مشرية", "القصدير", "أسلة", "تيوت", "صفيصيفة", "مكمن بن عمار"
            )),
            new Wilaya("46", "عين تموشنت", Arrays.asList(
                "عين تموشنت", "الحمادنة", "حاسي الغلة", "حاسي الخمري", "سيدي بن عدة", "عين الكيحل", 
                "السواني", "أولاد كيحل", "الأمير عبد القادر", "الحمادنة", "حاسي الغلة", "حاسي الخمري", 
                "سيدي بن عدة", "عين الكيحل", "السواني", "أولاد كيحل", "الأمير عبد القادر"
            )),
            new Wilaya("47", "غرداية", Arrays.asList(
                "غرداية", "العطف", "بنورة", "بريان", "المنيعة", "ضاية بن ضحوة", "زلفانة", "سبسب", 
                "العطف", "بنورة", "بريان", "المنيعة", "ضاية بن ضحوة", "زلفانة", "سبسب"
            )),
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
                
                wilayaService.createWilaya(wilayaDTO);
                successCount++;
                System.out.println("Wilaya créée: " + wilaya.getCode() + " - " + wilaya.getName());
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
    private void addColorsToProduct(Product product) {
        if (product == null) return;
        
        try {
            // Define colors based on product category or name
            List<ProductColor> colors = new ArrayList<>();
            
            // Common furniture colors
            if (product.getName().toLowerCase().contains("canapé") || 
                product.getName().toLowerCase().contains("fauteuil")) {
                // Sofa colors
                colors.add(new ProductColor(null, "Gris", "#808080", product));
                colors.add(new ProductColor(null, "Beige", "#F5F5DC", product));
                colors.add(new ProductColor(null, "Bleu", "#4169E1", product));
                colors.add(new ProductColor(null, "Marron", "#8B4513", product));
                colors.add(new ProductColor(null, "Noir", "#000000", product));
            } else if (product.getName().toLowerCase().contains("table")) {
                // Table colors
                colors.add(new ProductColor(null, "Chêne", "#D2B48C", product));
                colors.add(new ProductColor(null, "Chêne foncé", "#8B4513", product));
                colors.add(new ProductColor(null, "Blanc", "#FFFFFF", product));
                colors.add(new ProductColor(null, "Noir", "#000000", product));
                colors.add(new ProductColor(null, "Verre", "#E6F3FF", product));
            } else if (product.getName().toLowerCase().contains("armoire") || 
                       product.getName().toLowerCase().contains("commode")) {
                // Wardrobe colors
                colors.add(new ProductColor(null, "Chêne clair", "#D2B48C", product));
                colors.add(new ProductColor(null, "Chêne foncé", "#8B4513", product));
                colors.add(new ProductColor(null, "Blanc", "#FFFFFF", product));
                colors.add(new ProductColor(null, "Noir", "#000000", product));
                colors.add(new ProductColor(null, "Gris", "#808080", product));
            } else if (product.getName().toLowerCase().contains("bureau")) {
                // Desk colors
                colors.add(new ProductColor(null, "Chêne", "#D2B48C", product));
                colors.add(new ProductColor(null, "Blanc", "#FFFFFF", product));
                colors.add(new ProductColor(null, "Noir", "#000000", product));
                colors.add(new ProductColor(null, "Gris", "#808080", product));
            } else if (product.getName().toLowerCase().contains("lit") || 
                       product.getName().toLowerCase().contains("chambre")) {
                // Bedroom colors
                colors.add(new ProductColor(null, "Chêne clair", "#D2B48C", product));
                colors.add(new ProductColor(null, "Chêne foncé", "#8B4513", product));
                colors.add(new ProductColor(null, "Blanc", "#FFFFFF", product));
                colors.add(new ProductColor(null, "Gris", "#808080", product));
                colors.add(new ProductColor(null, "Beige", "#F5F5DC", product));
            } else {
                // Default colors for other products
                colors.add(new ProductColor(null, "Chêne", "#D2B48C", product));
                colors.add(new ProductColor(null, "Blanc", "#FFFFFF", product));
                colors.add(new ProductColor(null, "Noir", "#000000", product));
                colors.add(new ProductColor(null, "Gris", "#808080", product));
            }
            
            // Save colors directly to the database
            for (ProductColor color : colors) {
                ProductColor savedColor = productColorRepository.save(color);
                System.out.println("Saved color: " + savedColor.getName() + " (" + savedColor.getHex() + ") for product: " + product.getName());
            }
            
            System.out.println("Added " + colors.size() + " colors to product: " + product.getName());
            
        } catch (Exception e) {
            System.err.println("Error adding colors to product " + product.getName() + ": " + e.getMessage());
            e.printStackTrace();
        }
    }
    
    private void createSampleReviews() {
        try {
            // Get some products to add reviews to
            List<Product> products = productService.getAllProducts(org.springframework.data.domain.PageRequest.of(0, 5)).getContent();
            
            if (products.isEmpty()) {
                System.out.println("No products found to add reviews to");
                return;
            }
            
            // Sample review data
            String[][] reviewData = {
                {"Ahmed Benali", "ahmed.benali@email.com", "5", "Excellent produit, très satisfait de mon achat. Qualité parfaite et livraison rapide."},
                {"Fatima Zohra", "fatima.zohra@email.com", "4", "Très bon rapport qualité-prix. Le produit correspond exactement à la description."},
                {"Mohamed Amine", "mohamed.amine@email.com", "5", "Service client excellent, produit de très bonne qualité. Je recommande vivement."},
                {"Aicha Boudjemaa", "aicha.boudjemaa@email.com", "4", "Bon produit, livraison dans les temps. Petit bémol sur l'emballage mais le produit est intact."},
                {"Karim Bouzid", "karim.bouzid@email.com", "5", "Parfait ! Exactement ce que je cherchais. Qualité exceptionnelle et prix raisonnable."},
                {"Nour El Houda", "nour.elhouda@email.com", "4", "Très satisfaite de mon achat. Le produit est robuste et bien fini."},
                {"Omar Cherif", "omar.cherif@email.com", "5", "Excellent service et produit de qualité. Je vais certainement recommander à mes amis."},
                {"Samira Khelil", "samira.khelil@email.com", "3", "Produit correct mais pourrait être amélioré. Dans l'ensemble satisfaite."},
                {"Youssef Ben", "youssef.ben@email.com", "5", "Parfait ! Livraison rapide et produit conforme à mes attentes. Merci beaucoup."},
                {"Leila Mansouri", "leila.mansouri@email.com", "4", "Bon produit, bon service client. Je recommande cette boutique."}
            };
            
            int reviewCount = 0;
            
            for (Product product : products) {
                // Add 2-3 reviews per product
                int reviewsPerProduct = 2 + (int)(Math.random() * 2); // 2-3 reviews
                
                for (int i = 0; i < reviewsPerProduct && reviewCount < reviewData.length; i++) {
                    String[] reviewInfo = reviewData[reviewCount % reviewData.length];
                    
                    try {
                        // Create ReviewDTO
                        com.amrane.site_backend.dto.ReviewDTO reviewDTO = new com.amrane.site_backend.dto.ReviewDTO();
                        reviewDTO.setProductId(product.getId());
                        reviewDTO.setCustomerName(reviewInfo[0]);
                        reviewDTO.setCustomerEmail(reviewInfo[1]);
                        reviewDTO.setRating(Integer.parseInt(reviewInfo[2]));
                        reviewDTO.setComment(reviewInfo[3]);
                        
                        // Create the review
                        com.amrane.site_backend.dto.ReviewDTO createdReview = reviewService.createReview(reviewDTO);
                        
                        // Approve the review immediately for testing
                        reviewService.approveReview(createdReview.getId());
                        
                        reviewCount++;
                        System.out.println("Created and approved review " + reviewCount + " for product: " + product.getName());
                        
                    } catch (Exception e) {
                        System.err.println("Error creating review for product " + product.getName() + ": " + e.getMessage());
                    }
                }
            }
            
            System.out.println("Created " + reviewCount + " sample reviews");
            
        } catch (Exception e) {
            System.err.println("Error in createSampleReviews: " + e.getMessage());
            e.printStackTrace();
        }
    }
}
