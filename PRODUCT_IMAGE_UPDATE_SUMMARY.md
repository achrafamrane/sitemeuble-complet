# Product Image CRUD - Update Summary

## 🎯 What Was Done

Enhanced the Product Image backend with **complete CRUD operations**, including two powerful new endpoints for updating/replacing image files.

## ✨ New Features Added

### 1. Update/Replace Image File
**Endpoint:** `PUT /api/product-images/{id}/update-file`

**What it does:**
- Replaces the physical image file for an existing ProductImage record
- Automatically deletes the old file from disk
- Uploads the new file
- Updates the database with the new URL
- If it's a primary image, also updates the Product's main image field

**Use Cases:**
```
✅ Replace low-quality image with high-quality version
✅ Fix incorrect product image
✅ Update product photo with new version
✅ Change image format (e.g., JPG → WebP)
```

**Example:**
```bash
curl -X PUT "http://localhost:8089/api/product-images/5/update-file" \
  -F "file=@new-image.jpg"
```

### 2. Replace Primary Image
**Endpoint:** `PUT /api/product-images/product/{productId}/replace-primary`

**What it does:**
- If a primary image exists: replaces its file (same as update-file)
- If no primary exists: creates a new primary image
- Always updates the Product's main image field

**Use Cases:**
```
✅ Quick update of main product image
✅ Ensure product always has a primary image
✅ Replace featured product photo
```

**Example:**
```bash
curl -X PUT "http://localhost:8089/api/product-images/product/1/replace-primary" \
  -F "file=@new-primary.jpg"
```

## 📋 Complete CRUD Operations

| Operation | Endpoint | Method | Description |
|-----------|----------|--------|-------------|
| **Create** | `/api/product-images/product/{productId}/upload` | POST | Upload multiple images |
| **Create** | `/api/product-images/product/{productId}/upload-single` | POST | Upload single image |
| **Read** | `/api/product-images` | GET | Get all images |
| **Read** | `/api/product-images/{id}` | GET | Get image by ID |
| **Read** | `/api/product-images/product/{productId}` | GET | Get product images |
| **Read** | `/api/product-images/product/{productId}/primary` | GET | Get primary image |
| **Update** | `/api/product-images/{id}` | PUT | Update metadata |
| **Update** | `/api/product-images/{id}/update-file` ⭐ | PUT | Replace image file |
| **Update** | `/api/product-images/product/{productId}/replace-primary` ⭐ | PUT | Replace primary image |
| **Update** | `/api/product-images/{id}/set-primary` | PUT | Set as primary |
| **Delete** | `/api/product-images/{id}` | DELETE | Delete image |
| **Delete** | `/api/product-images/product/{productId}` | DELETE | Delete all product images |

## 📁 Files Modified

### Backend Files
1. **ProductImageController.java** - Added 2 new endpoints
   - `updateImageFile()` - Update image file endpoint
   - `replacePrimaryImage()` - Replace primary image endpoint

2. **ProductImageService.java** - Added 2 new service methods
   - `updateImageFile()` - Business logic for updating image file
   - `replacePrimaryImage()` - Business logic for replacing primary image

### Documentation Files Created
1. **PRODUCT_IMAGE_CRUD_GUIDE.md** - Complete API documentation
2. **test-product-image-crud.bat** - Windows test script
3. **test-product-image-crud.sh** - Linux/Mac test script
4. **test-product-image-crud.html** - Interactive web-based test interface

## 🧪 Testing

### Option 1: Web Interface (Recommended)
1. Open `test-product-image-crud.html` in a browser
2. Make sure backend is running on `http://localhost:8089`
3. Use the visual interface to test all operations

### Option 2: Command Line
```bash
# Windows
test-product-image-crud.bat

# Linux/Mac
chmod +x test-product-image-crud.sh
./test-product-image-crud.sh
```

### Option 3: Manual cURL
See `PRODUCT_IMAGE_CRUD_GUIDE.md` for detailed examples

## 🔍 How It Works

### Update Image File Flow
```
1. User selects new image file
2. Backend validates file (type, size)
3. Backend extracts old file path from ProductImage.imageUrl
4. Backend deletes old physical file
5. Backend stores new file with unique UUID name
6. Backend generates new URL
7. Backend updates ProductImage.imageUrl in database
8. If primary: also update Product.image field
9. Return updated ProductImage entity
```

### Replace Primary Image Flow
```
1. User selects new image file
2. Backend checks if product exists
3. Backend queries for existing primary image
4. If primary exists:
   → Use updateImageFile() to replace it
5. If no primary exists:
   → Create new ProductImage with isPrimary=true
   → Store file and generate URL
   → Set Product.image field
6. Return ProductImage entity
```

## 💡 Key Benefits

### Before
❌ To change a product image, you had to:
1. Delete the old ProductImage record
2. Create a new ProductImage record
3. Upload a new file
4. Reassign as primary if needed
5. Update sort order manually

### After
✅ To change a product image:
1. Call one endpoint with new file
2. Everything else is automatic

## 🎨 Frontend Integration Example

```typescript
// Replace primary image - Simple!
const replacePrimaryImage = async (productId: number, file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await fetch(
    `http://localhost:8089/api/product-images/product/${productId}/replace-primary`,
    {
      method: 'PUT',
      body: formData,
    }
  );
  
  return await response.json();
};

// Update specific image
const updateProductImage = async (imageId: number, file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await fetch(
    `http://localhost:8089/api/product-images/${imageId}/update-file`,
    {
      method: 'PUT',
      body: formData,
    }
  );
  
  return await response.json();
};
```

## 🔒 Validation Rules

All image uploads are validated for:
- **File Type:** JPG, PNG, GIF, WebP, SVG only
- **File Size:** Maximum 5MB per file
- **Required Fields:** File must be provided
- **Product Existence:** Product must exist in database

## 📊 Response Examples

### Success Response
```json
{
  "message": "Successfully updated image file",
  "image": {
    "id": 5,
    "imageUrl": "http://localhost:8089/uploads/products/a1b2c3d4-e5f6.jpg",
    "isPrimary": true,
    "sortOrder": 1,
    "product": {
      "id": 1,
      "name": "Modern Sofa"
    }
  }
}
```

### Error Response
```json
{
  "error": "Product image with ID 999 not found"
}
```

## 🚀 Next Steps

### For Dashboard Integration
1. Add "Replace Image" button to product image management UI
2. Add "Change Primary Image" feature in product editor
3. Show image preview before uploading
4. Add drag-and-drop support for image replacement

### For Performance
Consider adding:
- Image compression/optimization on upload
- Thumbnail generation
- CDN integration for image serving
- Lazy loading for image grids

## 📝 Summary

The Product Image CRUD operations are now **complete and production-ready**. The new update endpoints make it much easier to manage product images without losing metadata like sort order and associations.

**Before:** 4 steps to change an image  
**After:** 1 endpoint call 🎉

All operations include:
✅ Full file validation  
✅ Automatic cleanup of old files  
✅ Database transaction safety  
✅ Comprehensive error handling  
✅ Swagger documentation  
✅ Detailed logging  

---

**Created:** October 28, 2025  
**Status:** ✅ Complete & Ready for Integration

