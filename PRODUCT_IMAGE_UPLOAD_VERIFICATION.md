# Product Image Upload Flow Verification

## Frontend (Dashboard)

### API Configuration
**File:** `dashboard-meuble/lib/api/config.ts`
```typescript
BASE_URL: 'http://localhost:8089'
```

### Upload Function
**File:** `dashboard-meuble/lib/api/product-images.ts`
```typescript
uploadProductImages(productId, files, setFirstAsPrimary)
```

**Endpoint Called:**
```
POST http://localhost:8089/api/product-images/product/{productId}/upload?setFirstAsPrimary={true/false}
```

**Request:**
- Method: POST
- Content-Type: multipart/form-data
- Body: FormData with files array

**Expected Response:**
```json
{
  "message": "Successfully uploaded and associated X images",
  "productId": 123,
  "imageCount": 3,
  "images": [
    {
      "id": 1,
      "imageUrl": "http://localhost:8089/uploads/products/uuid.jpg",
      "isPrimary": true,
      "sortOrder": 1,
      "product": { "id": 123 }
    }
  ]
}
```

### Usage in Dashboard
**File:** `dashboard-meuble/app/dashboard/products/page.tsx`

**Flow:**
1. User creates product → `handleSubmit()` → Product created with placeholder image
2. User switches to "Images" tab
3. User selects files → `handleFileSelect()`
4. User clicks Upload → `handleUploadImages()`
5. Images uploaded via `uploadProductImages(createdProductId, selectedFiles, uploadedImages.length === 0)`
6. Response images added to `uploadedImages` state
7. User clicks "Terminer" → `handleSaveAndClose()` → Products list refreshed

## Backend (Spring Boot)

### Controller Endpoint
**File:** `ProductImageController.java`
```java
@PostMapping("/product/{productId}/upload")
public ResponseEntity<?> uploadAndAssociateImages(
    @PathVariable Long productId,
    @RequestParam("files") MultipartFile[] files,
    @RequestParam(defaultValue = "true") boolean setFirstAsPrimary
)
```

**Full URL:** `http://localhost:8089/api/product-images/product/{productId}/upload`

### Processing Flow:

1. **Validate files** (size, type)
2. **Store files** via `FileStorageService.storeFiles(files, "products")`
   - Saves to: `D:/uploads/products/`
   - Returns: `["/products/uuid1.jpg", "/products/uuid2.jpg"]`
3. **Generate URLs**: `http://localhost:8089/uploads/products/uuid.jpg`
4. **Create database records** via `ProductImageService.createProductImages()`
   - Creates ProductImage entities
   - Sets first as primary if no primary exists
   - Updates Product.image field if placeholder
5. **Return response** with created images

### File Storage
**File:** `FileStorageService.java`
- Upload directory: `D:/uploads` (from application.yml)
- Product images folder: `D:/uploads/products/`
- Filename format: `UUID.{extension}`
- Max file size: 5MB
- Allowed types: JPG, PNG, GIF, WebP, SVG

### Static Resource Serving
**File:** `FileStorageConfig.java`
```java
registry.addResourceHandler("/uploads/**")
        .addResourceLocations("file:D:/uploads/");
```

Images accessible at: `http://localhost:8089/uploads/products/{filename}`

### Database
**Entity:** `ProductImage`
```sql
product_images (
  id BIGSERIAL PRIMARY KEY,
  image_url VARCHAR NOT NULL,
  is_primary BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  product_id BIGINT NOT NULL REFERENCES products(id)
)
```

**Product Entity:**
- Has OneToMany relationship with ProductImage
- Has separate `image` field for backward compatibility
- `image` field updated to first uploaded image if placeholder

## Verification Checklist

✅ Frontend API calls correct endpoint
✅ Backend endpoint exists and is mapped
✅ CORS configured for localhost:3001
✅ Upload directory exists (D:/uploads/products/)
✅ File validation in place
✅ Database entities properly mapped
✅ Static resource serving configured
✅ Product.image field updated on upload
✅ Logging added for debugging

## Testing Steps

1. **Start Backend:**
   ```bash
   cd site-backend
   mvnw spring-boot:run
   ```
   Backend should be running on http://localhost:8089

2. **Start Dashboard:**
   ```bash
   cd dashboard-meuble
   npm run dev
   ```
   Dashboard should be running on http://localhost:3001

3. **Test Upload:**
   - Open http://localhost:3001/dashboard/products
   - Click "Ajouter un produit"
   - Fill in product details (name, description, category, price)
   - Click "Créer et continuer"
   - Go to "Images" tab
   - Click "Sélectionner des images"
   - Choose 1-3 images
   - Click "Upload (X)"
   - Wait for success message
   - Click "Terminer"
   - Verify images appear in product list

4. **Verify Backend:**
   - Check console logs for upload messages
   - Check D:/uploads/products/ folder for files
   - Test image URL: http://localhost:8089/uploads/products/{filename}

5. **Verify Database:**
   - Product should have updated `image` field
   - ProductImage records should exist with correct URLs
   - First image should have `is_primary = true`

## Common Issues & Solutions

### Issue: Images not appearing after upload
**Check:**
- Browser console for errors
- Backend console for upload logs
- Network tab (F12) for failed requests
- D:/uploads/products/ folder exists and has files

### Issue: CORS errors
**Solution:**
- Verify backend CORS configuration allows localhost:3001
- Check browser console for specific CORS error
- Backend logs should show OPTIONS request

### Issue: 404 on image URLs
**Check:**
- FileStorageConfig.java resource handler
- File actually exists in D:/uploads/products/
- URL format: http://localhost:8089/uploads/products/{filename}

### Issue: Images uploaded but not shown in product list
**Check:**
- Product fetch after upload (handleSaveAndClose calls fetchProducts)
- ProductDTO includes images array
- MappingService.toProductDTO() maps images correctly

## Debug Logging

### Frontend (Browser Console):
```
Uploading images for product: 123
Selected files count: 2
Current uploaded images: []
Upload result: { message: "...", imageCount: 2, images: [...] }
Extracted image URLs: ["http://localhost:8089/uploads/products/..."]
```

### Backend (Console):
```
ProductImageController: Storing 2 files for product 123
FileStorageService: Upload path = D:\uploads\products
FileStorageService: Saving file to = D:\uploads\products\uuid.jpg
FileStorageService: Returning relative path = /products/uuid.jpg
ProductImageController: Generated URL = http://localhost:8089/uploads/products/uuid.jpg
ProductImageService: Creating 2 images for product 123
ProductImageService: Setting first image as primary
ProductImageService: Saved image 1 with ID=X, URL=..., isPrimary=true
ProductImageService: Updated product's main image field
```

