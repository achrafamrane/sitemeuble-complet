// Simple test to verify DataInitializer changes
import com.amrane.site_backend.entity.*;

public class TestDataInitializer {
    public static void main(String[] args) {
        // Test Product constructor with new ConditionPaiement parameter
        Product testProduct = new Product(
            null, // id
            "Test Product", // name
            "Test Description", // description
            new java.math.BigDecimal("10000"), // price
            null, // discountPrice
            new java.math.BigDecimal("10000"), // originalPrice
            "/test.jpg", // image
            true, // inStock
            new java.math.BigDecimal("4.0"), // rating
            10, // reviewCount
            true, // featured
            "Test specs", // specifications
            "Test features", // features
            "100x100x100", // dimensions
            "Wood", // material
            null, // doorsDrawers
            null, // wardrobeType
            null, // additionalOptions
            "Modern", // style
            null, // storage
            "Test use", // idealUse
            ConditionPaiement.APRES_LIVRAISON, // conditionPaiement (new field)
            null, // category
            null, // images
            null, // availableColors
            null, // orderItems
            null  // packProducts
        );
        
        System.out.println("Product created successfully with conditionPaiement: " + testProduct.getConditionPaiement());
    }
}
