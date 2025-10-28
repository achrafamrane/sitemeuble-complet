# Product Image Upload - Complete Flow Diagram

## 🔄 Upload Process Flow

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         DASHBOARD (Frontend)                             │
│                      http://localhost:3001                               │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ 1. User clicks "Ajouter un produit"
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  📝 Product Form (Details Tab)                                          │
│  - Name: "Canapé Moderne"                                               │
│  - Description: "..."                                                    │
│  - Category: "canapes"                                                   │
│  - Price: 75000                                                          │
│                                                                          │
│  [Créer et continuer] ← User clicks                                     │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ 2. handleSubmit() called
                                    │
                                    ▼
                      POST http://localhost:8089/api/products
                      {
                        "name": "Canapé Moderne",
                        "description": "...",
                        "category": "canapes",
                        "price": 75000,
                        "image": "/placeholder.svg",
                        "images": ["/placeholder.svg"],
                        ...
                      }
                                    │
                                    │ 3. Backend creates product
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                        BACKEND (Spring Boot)                             │
│                     http://localhost:8089                                │
│                                                                          │
│  ProductController.createProduct()                                       │
│  → ProductService.createProduct()                                        │
│  → Save to database (products table)                                     │
│  → Returns: { id: 123, name: "Canapé Moderne", ... }                   │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ 4. Response: Product created with ID=123
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  ✅ Product Created!                                                     │
│  ID: 123                                                                 │
│  setCreatedProductId(123)                                               │
│  setActiveTab("images") ← Switch to Images tab                          │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ 5. User selects images
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  📷 Images Tab                                                           │
│                                                                          │
│  [Select files...] ← User selects 3 images                              │
│                                                                          │
│  Preview:                                                                │
│  ┌─────┐ ┌─────┐ ┌─────┐                                               │
│  │IMG1 │ │IMG2 │ │IMG3 │                                               │
│  └─────┘ └─────┘ └─────┘                                               │
│                                                                          │
│  [Upload (3)] ← User clicks                                             │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ 6. handleUploadImages() called
                                    │    uploadProductImages(123, [file1, file2, file3], true)
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  📤 Upload Request                                                       │
│                                                                          │
│  POST /api/product-images/product/123/upload?setFirstAsPrimary=true     │
│                                                                          │
│  Content-Type: multipart/form-data                                      │
│  FormData:                                                               │
│    files: [File, File, File]                                            │
│    setFirstAsPrimary: "true"                                            │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                        BACKEND PROCESSING                                │
│  http://localhost:8089                                                   │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
        ┌───────────────────────────────────────────────────┐
        │ ProductImageController.uploadAndAssociateImages() │
        └───────────────────────────────────────────────────┘
                                    │
                                    │ 7. Validate files
                                    │    - Check not empty
                                    │    - Check file type (JPG, PNG, GIF, WebP, SVG)
                                    │    - Check size <= 5MB
                                    ▼
        ┌───────────────────────────────────────────────────┐
        │ FileStorageService.storeFiles(files, "products")  │
        └───────────────────────────────────────────────────┘
                                    │
                                    │ 8. For each file:
                                    │    - Generate UUID filename
                                    │    - Create D:/uploads/products/ if needed
                                    │    - Save file to disk
                                    │    - Return relative path
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  💾 Files Saved to Disk                                                 │
│                                                                          │
│  D:/uploads/products/a1b2c3d4-e5f6-7890-abcd-ef1234567890.jpg           │
│  D:/uploads/products/b2c3d4e5-f6g7-8901-bcde-f12345678901.jpg           │
│  D:/uploads/products/c3d4e5f6-g7h8-9012-cdef-123456789012.jpg           │
│                                                                          │
│  Returns: [                                                              │
│    "/products/a1b2c3d4-e5f6-7890-abcd-ef1234567890.jpg",                │
│    "/products/b2c3d4e5-f6g7-8901-bcde-f12345678901.jpg",                │
│    "/products/c3d4e5f6-g7h8-9012-cdef-123456789012.jpg"                 │
│  ]                                                                       │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ 9. Convert paths to full URLs
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  🔗 Generate URLs                                                        │
│                                                                          │
│  imageUrls = [                                                           │
│    "http://localhost:8089/uploads/products/a1b2c3d4...jpg",             │
│    "http://localhost:8089/uploads/products/b2c3d4e5...jpg",             │
│    "http://localhost:8089/uploads/products/c3d4e5f6...jpg"              │
│  ]                                                                       │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
        ┌───────────────────────────────────────────────────────────┐
        │ ProductImageService.createProductImages(123, imageUrls)   │
        └───────────────────────────────────────────────────────────┘
                                    │
                                    │ 10. For each URL:
                                    │     - Create ProductImage entity
                                    │     - Set product_id = 123
                                    │     - Set sort_order
                                    │     - Set first as is_primary=true
                                    │     - Save to database
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  💾 Database Records Created                                            │
│                                                                          │
│  product_images table:                                                   │
│  ┌────┬──────────────┬───────────────┬──────────────┬────────────┐     │
│  │ id │ product_id   │ image_url     │ is_primary   │ sort_order │     │
│  ├────┼──────────────┼───────────────┼──────────────┼────────────┤     │
│  │ 1  │ 123          │ http://...jpg │ true         │ 1          │     │
│  │ 2  │ 123          │ http://...jpg │ false        │ 2          │     │
│  │ 3  │ 123          │ http://...jpg │ false        │ 3          │     │
│  └────┴──────────────┴───────────────┴──────────────┴────────────┘     │
│                                                                          │
│  products table (updated):                                               │
│  UPDATE products                                                         │
│  SET image = 'http://localhost:8089/uploads/products/a1b2c3d4...jpg'    │
│  WHERE id = 123                                                          │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ 11. Return response
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  📨 Response to Frontend                                                │
│                                                                          │
│  {                                                                       │
│    "message": "Successfully uploaded and associated 3 images",          │
│    "productId": 123,                                                     │
│    "imageCount": 3,                                                      │
│    "images": [                                                           │
│      {                                                                   │
│        "id": 1,                                                          │
│        "imageUrl": "http://localhost:8089/uploads/products/a1b2...jpg", │
│        "isPrimary": true,                                                │
│        "sortOrder": 1,                                                   │
│        "product": { "id": 123 }                                          │
│      },                                                                  │
│      { ... },                                                            │
│      { ... }                                                             │
│    ]                                                                     │
│  }                                                                       │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ 12. Frontend receives response
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  ✅ Upload Success!                                                      │
│                                                                          │
│  const imageUrls = result.images.map(img => img.imageUrl)               │
│  setUploadedImages([...imageUrls])                                      │
│                                                                          │
│  Display uploaded images:                                                │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐                       │
│  │   IMAGE 1   │ │   IMAGE 2   │ │   IMAGE 3   │                       │
│  │ (Principale)│ │             │ │             │                       │
│  └─────────────┘ └─────────────┘ └─────────────┘                       │
│                                                                          │
│  [Terminer] ← User clicks                                               │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ 13. handleSaveAndClose()
                                    │     dispatch(fetchProducts())
                                    ▼
        ┌───────────────────────────────────────────────────┐
        │ Refresh products list from backend                │
        │ Product 123 now has real images!                  │
        └───────────────────────────────────────────────────┘
```

## 📊 Key Endpoints

### 1. Create Product
```
POST http://localhost:8089/api/products
Content-Type: application/json

Request Body: ProductDTO
Response: ProductDTO with generated ID
```

### 2. Upload Product Images
```
POST http://localhost:8089/api/product-images/product/{productId}/upload
Content-Type: multipart/form-data
Query Params: ?setFirstAsPrimary=true

Request Body:
  files: File[]
  
Response: {
  message: string,
  productId: number,
  imageCount: number,
  images: ProductImageDTO[]
}
```

### 3. Get Product Images
```
GET http://localhost:8089/api/product-images/product/{productId}/ordered
Response: ProductImageDTO[]
```

### 4. Serve Uploaded Image
```
GET http://localhost:8089/uploads/products/{filename}
Response: Image file (JPEG, PNG, etc.)
```

### 5. Get Products (with images)
```
GET http://localhost:8089/api/products?page=0&size=100
Response: Page<ProductDTO> (includes images array)
```

## 🗄️ Data Flow

### Product Entity → ProductDTO Mapping
```java
// MappingService.java
dto.setImage(product.getImage());  // Main image URL
dto.setImages(
  product.getImages().stream()
    .map(ProductImage::getImageUrl)
    .collect(Collectors.toList())
);  // Array of all image URLs
```

### Frontend Product Interface
```typescript
interface Product {
  id: number;
  name: string;
  image?: string;              // Main image URL
  images: string[];            // All image URLs
  // ... other fields
}
```

## 🔍 Verification Points

✅ **Backend Running:** http://localhost:8089/api/products
✅ **Directory Exists:** D:/uploads/products/
✅ **CORS Configured:** Allows localhost:3001
✅ **Upload Endpoint:** /api/product-images/product/{id}/upload
✅ **Static Serving:** /uploads/** → D:/uploads/
✅ **Database:** product_images table exists
✅ **Relationship:** Product ↔ ProductImage (OneToMany)
✅ **Frontend API:** uploadProductImages() function
✅ **Dashboard Page:** /dashboard/products
✅ **Logging:** Console shows upload progress

## 🐛 Debug Checklist

If images don't appear:

1. ✅ Check browser console (F12) for errors
2. ✅ Check Network tab for failed requests
3. ✅ Check backend console for upload logs
4. ✅ Verify files in D:/uploads/products/
5. ✅ Test image URL directly in browser
6. ✅ Verify database records in product_images
7. ✅ Check Product.image field updated
8. ✅ Verify fetchProducts() called after upload

