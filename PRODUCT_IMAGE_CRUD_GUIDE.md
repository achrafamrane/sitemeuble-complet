# Product Image CRUD Operations Guide

This guide provides complete documentation for all product image CRUD operations in the backend API.

## Table of Contents
1. [Create Operations](#create-operations)
2. [Read Operations](#read-operations)
3. [Update Operations](#update-operations)
4. [Delete Operations](#delete-operations)
5. [Usage Examples](#usage-examples)

---

## Create Operations

### 1. Upload Multiple Images for a Product
**Endpoint:** `POST /api/product-images/product/{productId}/upload`

Upload multiple image files and automatically associate them with a product.

**Parameters:**
- `productId` (path): ID of the product
- `files` (form-data): Array of image files
- `setFirstAsPrimary` (query, optional): Set first image as primary if no primary exists (default: true)

**Request Example:**
```bash
curl -X POST "http://localhost:8089/api/product-images/product/1/upload?setFirstAsPrimary=true" \
  -H "Content-Type: multipart/form-data" \
  -F "files=@image1.jpg" \
  -F "files=@image2.jpg" \
  -F "files=@image3.jpg"
```

**Response:**
```json
{
  "message": "Successfully uploaded and associated 3 images",
  "productId": 1,
  "imageCount": 3,
  "images": [
    {
      "id": 1,
      "imageUrl": "http://localhost:8089/uploads/products/uuid1.jpg",
      "isPrimary": true,
      "sortOrder": 1,
      "product": { "id": 1 }
    },
    {
      "id": 2,
      "imageUrl": "http://localhost:8089/uploads/products/uuid2.jpg",
      "isPrimary": false,
      "sortOrder": 2,
      "product": { "id": 1 }
    }
  ]
}
```

### 2. Upload Single Image for a Product
**Endpoint:** `POST /api/product-images/product/{productId}/upload-single`

Upload a single image file with custom settings.

**Parameters:**
- `productId` (path): ID of the product
- `file` (form-data): Image file
- `isPrimary` (query, optional): Set as primary image (default: false)
- `sortOrder` (query, optional): Custom sort order

**Request Example:**
```bash
curl -X POST "http://localhost:8089/api/product-images/product/1/upload-single?isPrimary=true&sortOrder=1" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@image.jpg"
```

### 3. Create Product Image (Metadata Only)
**Endpoint:** `POST /api/product-images`

Create a product image record with an existing image URL.

**Request Body:**
```json
{
  "imageUrl": "http://localhost:8089/uploads/products/existing-image.jpg",
  "isPrimary": false,
  "sortOrder": 1,
  "product": {
    "id": 1
  }
}
```

---

## Read Operations

### 1. Get All Product Images
**Endpoint:** `GET /api/product-images`

Retrieve all product images in the system.

**Request Example:**
```bash
curl http://localhost:8089/api/product-images
```

### 2. Get Product Image by ID
**Endpoint:** `GET /api/product-images/{id}`

Retrieve a specific product image by its ID.

**Request Example:**
```bash
curl http://localhost:8089/api/product-images/1
```

### 3. Get All Images for a Product
**Endpoint:** `GET /api/product-images/product/{productId}`

Retrieve all images associated with a specific product.

**Request Example:**
```bash
curl http://localhost:8089/api/product-images/product/1
```

### 4. Get Product Images Ordered by Sort Order
**Endpoint:** `GET /api/product-images/product/{productId}/ordered`

Retrieve all images for a product ordered by sort order.

**Request Example:**
```bash
curl http://localhost:8089/api/product-images/product/1/ordered
```

### 5. Get Primary Image for a Product
**Endpoint:** `GET /api/product-images/product/{productId}/primary`

Retrieve the primary (main) image for a specific product.

**Request Example:**
```bash
curl http://localhost:8089/api/product-images/product/1/primary
```

### 6. Get All Primary Images
**Endpoint:** `GET /api/product-images/primary`

Retrieve all primary images across all products.

**Request Example:**
```bash
curl http://localhost:8089/api/product-images/primary
```

### 7. Get Image Count for a Product
**Endpoint:** `GET /api/product-images/product/{productId}/count`

Get the number of images associated with a product.

**Request Example:**
```bash
curl http://localhost:8089/api/product-images/product/1/count
```

**Response:**
```json
{
  "productId": 1,
  "imageCount": 5
}
```

---

## Update Operations

### 1. Update Product Image Metadata
**Endpoint:** `PUT /api/product-images/{id}`

Update metadata for a product image (URL, isPrimary, sortOrder).

**Request Body:**
```json
{
  "imageUrl": "http://localhost:8089/uploads/products/new-url.jpg",
  "isPrimary": true,
  "sortOrder": 1
}
```

**Request Example:**
```bash
curl -X PUT "http://localhost:8089/api/product-images/1" \
  -H "Content-Type: application/json" \
  -d '{
    "isPrimary": true,
    "sortOrder": 1
  }'
```

### 2. Update/Replace Image File ⭐ NEW
**Endpoint:** `PUT /api/product-images/{id}/update-file`

Replace the physical image file for an existing product image. This will:
- Delete the old image file from disk
- Upload the new image file
- Update the database record with the new URL
- Update the product's main image if this was the primary image

**Parameters:**
- `id` (path): ID of the product image to update
- `file` (form-data): New image file

**Request Example:**
```bash
curl -X PUT "http://localhost:8089/api/product-images/5/update-file" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@new-image.jpg"
```

**Response:**
```json
{
  "message": "Successfully updated image file",
  "image": {
    "id": 5,
    "imageUrl": "http://localhost:8089/uploads/products/new-uuid.jpg",
    "isPrimary": true,
    "sortOrder": 1,
    "product": { "id": 1 }
  }
}
```

**Use Cases:**
- Replace a low-quality image with a high-quality version
- Fix an incorrect image
- Update product photos with new versions
- Change image format (e.g., JPG to WebP)

### 3. Replace Primary Image ⭐ NEW
**Endpoint:** `PUT /api/product-images/product/{productId}/replace-primary`

Replace or create the primary image for a product. This will:
- If a primary image exists: Replace its file (same as update-file)
- If no primary exists: Create a new primary image
- Always update the product's main image field

**Parameters:**
- `productId` (path): ID of the product
- `file` (form-data): New image file

**Request Example:**
```bash
curl -X PUT "http://localhost:8089/api/product-images/product/1/replace-primary" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@new-primary-image.jpg"
```

**Response:**
```json
{
  "message": "Successfully replaced/created primary image",
  "productId": 1,
  "image": {
    "id": 5,
    "imageUrl": "http://localhost:8089/uploads/products/new-primary.jpg",
    "isPrimary": true,
    "sortOrder": 1,
    "product": { "id": 1 }
  }
}
```

**Use Cases:**
- Quick update of main product image
- Ensure product always has a primary image
- Replace featured product photo

### 4. Set Image as Primary
**Endpoint:** `PUT /api/product-images/{id}/set-primary`

Set a specific image as the primary image for its product (unsets other primary images).

**Request Example:**
```bash
curl -X PUT "http://localhost:8089/api/product-images/3/set-primary"
```

---

## Delete Operations

### 1. Delete a Single Product Image
**Endpoint:** `DELETE /api/product-images/{id}`

Delete a product image and its physical file.

**Request Example:**
```bash
curl -X DELETE "http://localhost:8089/api/product-images/1"
```

**Response:** `204 No Content`

### 2. Delete All Images for a Product
**Endpoint:** `DELETE /api/product-images/product/{productId}`

Delete all images associated with a product and their physical files.

**Request Example:**
```bash
curl -X DELETE "http://localhost:8089/api/product-images/product/1"
```

**Response:** `204 No Content`

---

## Usage Examples

### Example 1: Complete Product Image Setup Workflow

```bash
# 1. Create a new product (assuming product creation endpoint exists)
# Product ID: 1

# 2. Upload multiple images for the product
curl -X POST "http://localhost:8089/api/product-images/product/1/upload" \
  -F "files=@product-front.jpg" \
  -F "files=@product-side.jpg" \
  -F "files=@product-back.jpg" \
  -F "files=@product-detail.jpg"

# 3. Verify images were uploaded
curl http://localhost:8089/api/product-images/product/1/ordered

# 4. Get the primary image
curl http://localhost:8089/api/product-images/product/1/primary
```

### Example 2: Update Product Primary Image

```bash
# Method 1: Using replace-primary endpoint (recommended)
curl -X PUT "http://localhost:8089/api/product-images/product/1/replace-primary" \
  -F "file=@new-main-image.jpg"

# Method 2: Using update-file endpoint (if you know the image ID)
curl -X PUT "http://localhost:8089/api/product-images/5/update-file" \
  -F "file=@new-main-image.jpg"
```

### Example 3: Reorganize Product Images

```bash
# 1. Get all images for the product
curl http://localhost:8089/api/product-images/product/1/ordered

# 2. Update sort order for each image
curl -X PUT "http://localhost:8089/api/product-images/1" \
  -H "Content-Type: application/json" \
  -d '{"sortOrder": 1}'

curl -X PUT "http://localhost:8089/api/product-images/2" \
  -H "Content-Type: application/json" \
  -d '{"sortOrder": 2}'

# 3. Set a different image as primary
curl -X PUT "http://localhost:8089/api/product-images/3/set-primary"
```

### Example 4: Replace All Product Images

```bash
# 1. Delete all existing images
curl -X DELETE "http://localhost:8089/api/product-images/product/1"

# 2. Upload new images
curl -X POST "http://localhost:8089/api/product-images/product/1/upload" \
  -F "files=@new-image1.jpg" \
  -F "files=@new-image2.jpg" \
  -F "files=@new-image3.jpg"
```

### Example 5: Fix a Single Incorrect Image

```bash
# 1. Find the image ID (e.g., from GET request)
curl http://localhost:8089/api/product-images/product/1/ordered

# 2. Replace just that image file
curl -X PUT "http://localhost:8089/api/product-images/7/update-file" \
  -F "file=@corrected-image.jpg"
```

---

## Validation Rules

### File Validation
- **Allowed types:** JPG, PNG, GIF, WebP, SVG
- **Max file size:** 5MB per file
- **Multiple uploads:** No limit on number of files per request

### Business Rules
- Only one primary image per product
- When setting an image as primary, other primary images are automatically unset
- Deleting an image also deletes its physical file
- Sort order is automatically assigned when creating images
- Product must exist before creating images

---

## Error Responses

### 400 Bad Request
```json
{
  "error": "Please select a file to upload"
}
```

### 404 Not Found
```json
{
  "error": "Product image with ID 123 not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Failed to upload and associate images: IOException"
}
```

---

## Frontend Integration Examples

### React/TypeScript Example

```typescript
// Upload multiple images
const uploadProductImages = async (productId: number, files: File[]) => {
  const formData = new FormData();
  files.forEach(file => formData.append('files', file));
  
  const response = await fetch(
    `http://localhost:8089/api/product-images/product/${productId}/upload`,
    {
      method: 'POST',
      body: formData,
    }
  );
  
  return await response.json();
};

// Update image file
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

// Replace primary image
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

// Get product images
const getProductImages = async (productId: number) => {
  const response = await fetch(
    `http://localhost:8089/api/product-images/product/${productId}/ordered`
  );
  
  return await response.json();
};

// Delete image
const deleteProductImage = async (imageId: number) => {
  await fetch(
    `http://localhost:8089/api/product-images/${imageId}`,
    { method: 'DELETE' }
  );
};
```

---

## Summary

### ✅ Complete CRUD Operations

| Operation | Endpoint | Method |
|-----------|----------|--------|
| **Create - Upload Multiple** | `/api/product-images/product/{productId}/upload` | POST |
| **Create - Upload Single** | `/api/product-images/product/{productId}/upload-single` | POST |
| **Create - Metadata Only** | `/api/product-images` | POST |
| **Read - All Images** | `/api/product-images` | GET |
| **Read - By ID** | `/api/product-images/{id}` | GET |
| **Read - By Product** | `/api/product-images/product/{productId}` | GET |
| **Read - Primary** | `/api/product-images/product/{productId}/primary` | GET |
| **Update - Metadata** | `/api/product-images/{id}` | PUT |
| **Update - Replace File** ⭐ | `/api/product-images/{id}/update-file` | PUT |
| **Update - Replace Primary** ⭐ | `/api/product-images/product/{productId}/replace-primary` | PUT |
| **Update - Set Primary** | `/api/product-images/{id}/set-primary` | PUT |
| **Delete - Single** | `/api/product-images/{id}` | DELETE |
| **Delete - All for Product** | `/api/product-images/product/{productId}` | DELETE |

### 🆕 New Features Added

1. **Update/Replace Image File** - Replace the physical image file while keeping the same database record
2. **Replace Primary Image** - Easy way to update or create a product's main image

These new endpoints make it much easier to manage product images without having to delete and recreate image records.

