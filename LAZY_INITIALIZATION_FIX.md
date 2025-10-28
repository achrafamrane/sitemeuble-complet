# Fix: LazyInitializationException on Product Image Upload

## Error
```
org.hibernate.LazyInitializationException: failed to lazily initialize a collection of role: com.amrane.site_backend.entity.Product.images: could not initialize proxy - no Session

org.springframework.http.converter.HttpMessageNotWritableException: Could not write JSON
```

## Root Cause

When uploading product images, the backend was trying to serialize the `ProductImage` entity as JSON. The `ProductImage` entity has a reference to its parent `Product`, which has several lazy-loaded collections:

```java
@OneToMany(mappedBy = "product", fetch = FetchType.LAZY)
private List<ProductImage> images;

@OneToMany(mappedBy = "product", fetch = FetchType.LAZY)
private List<ProductColor> availableColors;
```

When Jackson (JSON serializer) tried to serialize the `ProductImage`, it also tried to serialize the `Product`, which then tried to access the lazy-loaded collections. But the Hibernate session was already closed, causing the `LazyInitializationException`.

## Solution

Added `@JsonIgnoreProperties` annotation to break the circular reference and prevent serialization of lazy-loaded collections.

### Files Changed

#### 1. ProductImage.java
```java
@ManyToOne(fetch = FetchType.LAZY)
@JoinColumn(name = "product_id", nullable = false)
@JsonIgnoreProperties({"images", "availableColors", "orderItems", "packProducts", "reviews", "category", "deliveryCompany"})
private Product product;
```

#### 2. ProductColor.java
```java
@ManyToOne(fetch = FetchType.LAZY)
@JoinColumn(name = "product_id", nullable = false)
@JsonIgnoreProperties({"images", "availableColors", "orderItems", "packProducts", "reviews", "category", "deliveryCompany"})
private Product product;
```

## What This Does

The `@JsonIgnoreProperties` annotation tells Jackson to **ignore** these fields when serializing the `Product` object that's referenced by `ProductImage`. This prevents:

1. **Circular references**: Product → images → Product → images (infinite loop)
2. **Lazy loading errors**: Accessing lazy collections after session is closed
3. **Performance issues**: Loading unnecessary data

## To Apply the Fix

### Method 1: Restart Backend (Recommended)

Since this is a Java class change, you need to restart the backend:

1. Stop the backend server (Ctrl+C in the terminal running it)
2. Rebuild and restart:
   ```bash
   cd site-backend
   mvnw clean package
   java -jar target/site-backend-0.0.1-SNAPSHOT.jar
   ```

### Method 2: If using IDE auto-reload

If your IDE (IntelliJ/Eclipse) has auto-reload enabled:
1. Just rebuild the project
2. The changes should be picked up automatically

## Testing the Fix

1. Start the backend server
2. Go to dashboard → Products → "Ajouter Produit"
3. Create a new product
4. Add images
5. Click "Uploader et Terminer" or "Upload"
6. Images should now upload successfully! ✅

## Expected Behavior After Fix

### Before:
```
POST http://localhost:8089/api/product-images/product/13/upload
Response: 500 Internal Server Error
Error: LazyInitializationException
```

### After:
```
POST http://localhost:8089/api/product-images/product/13/upload
Response: 201 Created
{
  "message": "Successfully uploaded and associated 3 images",
  "productId": 13,
  "imageCount": 3,
  "images": [
    {
      "id": 45,
      "imageUrl": "http://localhost:8089/uploads/products/xxx.jpg",
      "isPrimary": true,
      "sortOrder": 1
    },
    ...
  ]
}
```

## Additional Notes

### Why @JsonIgnoreProperties instead of @JsonIgnore?

- `@JsonIgnore` would completely ignore the product field
- `@JsonIgnoreProperties` allows us to serialize the Product but selectively ignore specific fields (the lazy collections)
- This gives us more control and prevents circular references without losing all Product data

### Alternative Solutions (Not Used)

1. **Eager Fetching**: Change `FetchType.LAZY` to `FetchType.EAGER`
   - ❌ Bad for performance (loads unnecessary data)
   
2. **DTOs**: Create separate DTO classes for responses
   - ✅ Best practice but requires more code
   - We may implement this later for better separation

3. **@JsonManagedReference/@JsonBackReference**
   - ✅ Good for bidirectional relationships
   - Our solution is simpler for this case

## Verification

After restarting the backend, check the logs. You should see:
```
ProductImageController: Files stored SUCCESSFULLY
ProductImageService: Created 3 product images
```

No more LazyInitializationException! 🎉

## Summary

**Problem**: Circular reference and lazy loading causing 500 error
**Solution**: Added `@JsonIgnoreProperties` to break circular reference
**Action Required**: **Restart the backend server**
**Result**: Product images upload successfully

