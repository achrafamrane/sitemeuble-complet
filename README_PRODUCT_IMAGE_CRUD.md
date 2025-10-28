# Product Image CRUD - Complete Implementation ✅

## 🎯 What's New

Your product image backend now has **complete CRUD operations** with two powerful new endpoints for updating and replacing image files!

## 🚀 Quick Start

### Test the Implementation

**Option 1: Interactive Web Interface** (Recommended)
```bash
# Open in browser
open test-product-image-crud.html
```

**Option 2: Command Line**
```bash
# Windows
test-product-image-crud.bat

# Linux/Mac
chmod +x test-product-image-crud.sh
./test-product-image-crud.sh
```

## ⭐ New Endpoints

### 1. Update Image File
Replace the actual image file while keeping all metadata (isPrimary, sortOrder, etc.)

```bash
PUT /api/product-images/{id}/update-file

curl -X PUT "http://localhost:8089/api/product-images/5/update-file" \
  -F "file=@new-image.jpg"
```

**Perfect for:**
- ✅ Replacing low-quality images
- ✅ Fixing incorrect product photos
- ✅ Updating to higher resolution
- ✅ Changing image format

### 2. Replace Primary Image
Smart replacement - updates existing primary or creates new one

```bash
PUT /api/product-images/product/{productId}/replace-primary

curl -X PUT "http://localhost:8089/api/product-images/product/1/replace-primary" \
  -F "file=@new-primary.jpg"
```

**Perfect for:**
- ✅ Quick main image updates
- ✅ Ensuring product always has primary
- ✅ Featured product photo changes

## 📋 All Available Endpoints

### CREATE
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/product/{id}/upload` | POST | Upload multiple images |
| `/product/{id}/upload-single` | POST | Upload single image |
| `/product-images` | POST | Create with existing URL |

### READ
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/product-images` | GET | Get all images |
| `/product-images/{id}` | GET | Get by ID |
| `/product/{id}` | GET | Get product images |
| `/product/{id}/ordered` | GET | Get ordered images |
| `/product/{id}/primary` | GET | Get primary image |
| `/product/{id}/count` | GET | Get image count |

### UPDATE
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/product-images/{id}` | PUT | Update metadata |
| `/{id}/update-file` ⭐ | PUT | Replace image file |
| `/product/{id}/replace-primary` ⭐ | PUT | Replace primary |
| `/{id}/set-primary` | PUT | Set as primary |

### DELETE
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/product-images/{id}` | DELETE | Delete image |
| `/product/{id}` | DELETE | Delete all images |

## 📚 Documentation Files

| File | Description |
|------|-------------|
| **PRODUCT_IMAGE_CRUD_GUIDE.md** | Complete API documentation with examples |
| **PRODUCT_IMAGE_CRUD_DIAGRAM.md** | Visual diagrams and flow charts |
| **PRODUCT_IMAGE_UPDATE_SUMMARY.md** | Summary of new features |
| **test-product-image-crud.html** | Interactive test interface |
| **test-product-image-crud.bat** | Windows test script |
| **test-product-image-crud.sh** | Linux/Mac test script |

## 💻 Frontend Integration

### React/TypeScript Example

```typescript
// Replace primary image (simplest way)
const updateMainImage = async (productId: number, file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const res = await fetch(
    `http://localhost:8089/api/product-images/product/${productId}/replace-primary`,
    { method: 'PUT', body: formData }
  );
  
  return res.json();
};

// Update specific image
const updateImage = async (imageId: number, file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const res = await fetch(
    `http://localhost:8089/api/product-images/${imageId}/update-file`,
    { method: 'PUT', body: formData }
  );
  
  return res.json();
};

// Get product images
const getImages = async (productId: number) => {
  const res = await fetch(
    `http://localhost:8089/api/product-images/product/${productId}/ordered`
  );
  return res.json();
};
```

## 🔍 How It Works

### Update Image File
```
User selects new image
  ↓
Backend validates file (type, size)
  ↓
Old physical file is deleted
  ↓
New file is uploaded with UUID name
  ↓
Database URL is updated
  ↓
If primary: Product.image is updated
  ↓
Returns updated ProductImage
```

### Replace Primary Image
```
User selects new image
  ↓
Backend checks if primary exists
  ↓
If exists: Updates existing primary
If not: Creates new primary image
  ↓
Product.image field is always updated
  ↓
Returns primary ProductImage
```

## ✅ What's Handled Automatically

- ✅ **File Cleanup** - Old files deleted when updating
- ✅ **Primary Management** - Only one primary per product
- ✅ **Product Sync** - Product.image field stays in sync
- ✅ **Validation** - File type, size, existence checks
- ✅ **Error Handling** - Comprehensive error messages
- ✅ **Logging** - Detailed operation logs

## 🎨 Example Workflow

### Initial Setup
```bash
# 1. Upload images for a product
curl -X POST "http://localhost:8089/api/product-images/product/1/upload" \
  -F "files=@front.jpg" \
  -F "files=@side.jpg" \
  -F "files=@back.jpg"

# 2. View uploaded images
curl "http://localhost:8089/api/product-images/product/1/ordered"
```

### Update Main Image
```bash
# Quick way - replace primary
curl -X PUT "http://localhost:8089/api/product-images/product/1/replace-primary" \
  -F "file=@better-quality.jpg"
```

### Fix Individual Image
```bash
# Update specific image (e.g., ID 5)
curl -X PUT "http://localhost:8089/api/product-images/5/update-file" \
  -F "file=@corrected.jpg"
```

## 🛡️ Validation Rules

### Files
- **Types:** JPG, PNG, GIF, WebP, SVG
- **Size:** Max 5MB per file
- **Required:** File must not be empty

### Business Rules
- One primary image per product
- Automatic sort order assignment
- Product must exist before adding images

## 📊 Response Examples

### Success
```json
{
  "message": "Successfully updated image file",
  "image": {
    "id": 5,
    "imageUrl": "http://localhost:8089/uploads/products/a1b2c3d4.jpg",
    "isPrimary": true,
    "sortOrder": 1,
    "product": { "id": 1 }
  }
}
```

### Error
```json
{
  "error": "Product image with ID 999 not found"
}
```

## 🔧 Modified Files

### Backend Code
1. **ProductImageController.java**
   - Added `updateImageFile()` endpoint
   - Added `replacePrimaryImage()` endpoint

2. **ProductImageService.java**
   - Added `updateImageFile()` service method
   - Added `replacePrimaryImage()` service method
   - Added configurable server port

## 🎁 Benefits

### Before
To update a product image, you had to:
1. Delete old ProductImage
2. Upload new file
3. Create new ProductImage
4. Set as primary if needed
5. Update sort order

### After
To update a product image:
1. Call one endpoint ✨

## 📱 Swagger Documentation

All endpoints are fully documented in Swagger UI:
```
http://localhost:8089/swagger-ui.html
```

Look for the **"Product Image Management"** section.

## 🧪 Testing Checklist

- [ ] Upload multiple images
- [ ] Upload single image
- [ ] Get all images for a product
- [ ] Get primary image
- [ ] Replace primary image ⭐
- [ ] Update specific image file ⭐
- [ ] Set image as primary
- [ ] Update sort order
- [ ] Delete image
- [ ] Delete all product images

Use `test-product-image-crud.html` for easy testing!

## 🚨 Important Notes

1. **File Storage**: Files are stored in `uploads/products/` with UUID names
2. **Database Sync**: Primary image changes auto-update Product.image field
3. **File Cleanup**: Old files are automatically deleted when updating
4. **Port Configuration**: Server port is configurable in application.yml

## 🎯 Next Steps for Frontend

### Dashboard Integration Ideas
1. **Product Image Manager UI**
   - Grid view of all product images
   - Drag & drop to reorder
   - Click to set as primary
   - Upload button for new images
   - Replace button for existing images ⭐

2. **Quick Edit Modal**
   - Preview current image
   - Upload new image to replace
   - Crop/resize before upload
   - Instant preview

3. **Bulk Operations**
   - Upload multiple products
   - Batch replace images
   - Mass update sort orders

## 📞 Support

If you have questions or need help:
1. Check **PRODUCT_IMAGE_CRUD_GUIDE.md** for detailed examples
2. Review **PRODUCT_IMAGE_CRUD_DIAGRAM.md** for visual flows
3. Use **test-product-image-crud.html** to test endpoints

## ✨ Summary

You now have a **complete, production-ready** product image management system with:

✅ Full CRUD operations  
✅ Smart file updates  
✅ Automatic cleanup  
✅ Comprehensive validation  
✅ Complete documentation  
✅ Interactive testing tools  

**Ready to integrate into your dashboard!** 🚀

---

**Created:** October 28, 2025  
**Version:** 1.0  
**Status:** ✅ Complete & Production Ready

