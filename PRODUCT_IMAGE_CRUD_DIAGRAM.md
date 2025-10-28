# Product Image CRUD Operations - Visual Diagram

## Complete API Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                    PRODUCT IMAGE CRUD OPERATIONS                     │
└─────────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────────┐
│  CREATE OPERATIONS (Upload & Create)                               │
├────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  1. POST /api/product-images/product/{productId}/upload            │
│     ┌─────────────────────────────────────────────────┐           │
│     │ • Upload multiple images at once                │           │
│     │ • Auto-assign sort order                        │           │
│     │ • Optionally set first as primary               │           │
│     │ • Returns: List of created ProductImage         │           │
│     └─────────────────────────────────────────────────┘           │
│                                                                     │
│  2. POST /api/product-images/product/{productId}/upload-single     │
│     ┌─────────────────────────────────────────────────┐           │
│     │ • Upload single image                           │           │
│     │ • Set as primary or secondary                   │           │
│     │ • Custom sort order                             │           │
│     │ • Returns: Created ProductImage                 │           │
│     └─────────────────────────────────────────────────┘           │
│                                                                     │
│  3. POST /api/product-images                                        │
│     ┌─────────────────────────────────────────────────┐           │
│     │ • Create with existing image URL               │           │
│     │ • For linking already uploaded images          │           │
│     │ • Returns: Created ProductImage                 │           │
│     └─────────────────────────────────────────────────┘           │
│                                                                     │
└────────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────────┐
│  READ OPERATIONS (Query & Retrieve)                                │
├────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  1. GET /api/product-images                                         │
│     └─► Returns all product images (system-wide)                   │
│                                                                     │
│  2. GET /api/product-images/{id}                                    │
│     └─► Returns specific image by ID                               │
│                                                                     │
│  3. GET /api/product-images/product/{productId}                     │
│     └─► Returns all images for a product (unordered)               │
│                                                                     │
│  4. GET /api/product-images/product/{productId}/ordered             │
│     └─► Returns all images for a product (ordered by sortOrder)    │
│                                                                     │
│  5. GET /api/product-images/product/{productId}/primary             │
│     └─► Returns the primary image for a product                    │
│                                                                     │
│  6. GET /api/product-images/primary                                 │
│     └─► Returns all primary images (all products)                  │
│                                                                     │
│  7. GET /api/product-images/product/{productId}/count               │
│     └─► Returns count of images for a product                      │
│                                                                     │
└────────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────────┐
│  UPDATE OPERATIONS (Modify & Replace) ⭐ INCLUDES NEW ENDPOINTS    │
├────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  1. PUT /api/product-images/{id}                                    │
│     ┌─────────────────────────────────────────────────┐           │
│     │ • Update metadata (URL, isPrimary, sortOrder)  │           │
│     │ • Does NOT replace physical file               │           │
│     │ • Returns: Updated ProductImage                 │           │
│     └─────────────────────────────────────────────────┘           │
│                                                                     │
│  2. PUT /api/product-images/{id}/update-file ⭐ NEW!               │
│     ┌─────────────────────────────────────────────────┐           │
│     │ • Replace the actual image file                │           │
│     │ • Deletes old file automatically               │           │
│     │ • Uploads new file                             │           │
│     │ • Updates URL in database                      │           │
│     │ • If primary: updates Product.image too        │           │
│     │ • Returns: Updated ProductImage                 │           │
│     └─────────────────────────────────────────────────┘           │
│                                                                     │
│  3. PUT /api/product-images/product/{productId}/replace-primary    │
│     ⭐ NEW!                                                         │
│     ┌─────────────────────────────────────────────────┐           │
│     │ • Smart primary image replacement              │           │
│     │ • If primary exists: replace its file          │           │
│     │ • If no primary: create new primary            │           │
│     │ • Always updates Product.image field           │           │
│     │ • Returns: ProductImage (primary)               │           │
│     └─────────────────────────────────────────────────┘           │
│                                                                     │
│  4. PUT /api/product-images/{id}/set-primary                        │
│     ┌─────────────────────────────────────────────────┐           │
│     │ • Set specific image as primary                │           │
│     │ • Auto-unsets other primary images             │           │
│     │ • Returns: Updated ProductImage                 │           │
│     └─────────────────────────────────────────────────┘           │
│                                                                     │
└────────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────────┐
│  DELETE OPERATIONS (Remove)                                        │
├────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  1. DELETE /api/product-images/{id}                                 │
│     ┌─────────────────────────────────────────────────┐           │
│     │ • Delete single product image                  │           │
│     │ • Deletes physical file                        │           │
│     │ • Deletes database record                      │           │
│     │ • Returns: 204 No Content                       │           │
│     └─────────────────────────────────────────────────┘           │
│                                                                     │
│  2. DELETE /api/product-images/product/{productId}                  │
│     ┌─────────────────────────────────────────────────┐           │
│     │ • Delete all images for a product              │           │
│     │ • Deletes all physical files                   │           │
│     │ • Deletes all database records                 │           │
│     │ • Returns: 204 No Content                       │           │
│     └─────────────────────────────────────────────────┘           │
│                                                                     │
└────────────────────────────────────────────────────────────────────┘
```

## Update Image File - Detailed Flow

```
┌─────────────────────────────────────────────────────────────────┐
│         PUT /api/product-images/{id}/update-file                │
└─────────────────────────────────────────────────────────────────┘

    ┌──────────────────────┐
    │ 1. Client Request    │
    │  - Image ID: 5       │
    │  - File: new.jpg     │
    └──────────┬───────────┘
               │
               ▼
    ┌──────────────────────┐
    │ 2. Validate File     │
    │  ✓ Type: JPG/PNG/etc │
    │  ✓ Size: < 5MB       │
    └──────────┬───────────┘
               │
               ▼
    ┌──────────────────────┐
    │ 3. Fetch DB Record   │
    │  ProductImage #5     │
    │  Old URL: .../old.jpg│
    └──────────┬───────────┘
               │
               ▼
    ┌──────────────────────┐
    │ 4. Delete Old File   │
    │  /uploads/products/  │
    │    old.jpg [DELETED] │
    └──────────┬───────────┘
               │
               ▼
    ┌──────────────────────┐
    │ 5. Store New File    │
    │  UUID: a1b2c3d4...   │
    │  → new-uuid.jpg      │
    └──────────┬───────────┘
               │
               ▼
    ┌──────────────────────┐
    │ 6. Generate URL      │
    │  localhost:8089/...  │
    │    new-uuid.jpg      │
    └──────────┬───────────┘
               │
               ▼
    ┌──────────────────────┐
    │ 7. Update Database   │
    │  ProductImage #5     │
    │  imageUrl = new URL  │
    └──────────┬───────────┘
               │
               ▼
    ┌──────────────────────┐
    │ 8. If Primary?       │◄──YES──┐
    │                      │         │
    └──────────┬───────────┘         │
               │ NO                   │
               ▼                      ▼
    ┌──────────────────────┐  ┌────────────────┐
    │ 9. Return Result     │  │ Update Product │
    │                      │  │  .image field  │
    └──────────────────────┘  └───────┬────────┘
                                      │
                                      └─────► Return
```

## Replace Primary Image - Detailed Flow

```
┌──────────────────────────────────────────────────────────────────┐
│    PUT /api/product-images/product/{productId}/replace-primary  │
└──────────────────────────────────────────────────────────────────┘

    ┌──────────────────────┐
    │ 1. Client Request    │
    │  - Product ID: 1     │
    │  - File: primary.jpg │
    └──────────┬───────────┘
               │
               ▼
    ┌──────────────────────┐
    │ 2. Validate File     │
    │  ✓ Type: JPG/PNG/etc │
    │  ✓ Size: < 5MB       │
    └──────────┬───────────┘
               │
               ▼
    ┌──────────────────────┐
    │ 3. Check Product     │
    │  Product #1 exists?  │
    └──────────┬───────────┘
               │
               ▼
    ┌──────────────────────┐
    │ 4. Query Primary     │
    │  Find isPrimary=true │
    │  for Product #1      │
    └──────────┬───────────┘
               │
         ┌─────┴─────┐
         │           │
    PRIMARY       NO PRIMARY
    EXISTS        EXISTS
         │           │
         ▼           ▼
    ┌────────┐  ┌──────────┐
    │Replace │  │Create New│
    │via     │  │Primary   │
    │update  │  │Image     │
    │-file   │  │          │
    └───┬────┘  └────┬─────┘
        │            │
        │            ▼
        │     ┌──────────────┐
        │     │Store File    │
        │     │Generate URL  │
        │     └──────┬───────┘
        │            │
        │            ▼
        │     ┌──────────────┐
        │     │Create Record │
        │     │isPrimary=true│
        │     └──────┬───────┘
        │            │
        └────────────┴─────────┐
                               │
                               ▼
                    ┌──────────────────┐
                    │ Update Product   │
                    │  .image field    │
                    └────────┬─────────┘
                             │
                             ▼
                    ┌──────────────────┐
                    │ Return Primary   │
                    │  ProductImage    │
                    └──────────────────┘
```

## Data Model

```
┌──────────────────────────────────────────────────────────────┐
│                      ProductImage Entity                      │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│  id            : Long                                         │
│  imageUrl      : String  (Full URL to uploaded file)         │
│  isPrimary     : Boolean (Only one true per product)         │
│  sortOrder     : Integer (Display order)                     │
│  product       : Product (Many-to-One relationship)          │
│                                                               │
├──────────────────────────────────────────────────────────────┤
│  Relationships:                                               │
│                                                               │
│  ProductImage N ────► 1 Product                              │
│                                                               │
│  One Product can have many ProductImages                     │
│  Each ProductImage belongs to one Product                    │
│  Only one ProductImage can be isPrimary=true per product     │
│                                                               │
└──────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────┐
│                        Product Entity                         │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│  id            : Long                                         │
│  name          : String                                       │
│  image         : String (Legacy field - main image URL)      │
│  ...           : Other product fields                        │
│                                                               │
│  Note: When primary ProductImage is created/updated,         │
│        Product.image is also updated automatically           │
│                                                               │
└──────────────────────────────────────────────────────────────┘
```

## File Storage Structure

```
uploads/
└── products/
    ├── a1b2c3d4-e5f6-7890-abcd-ef1234567890.jpg  (UUID generated)
    ├── b2c3d4e5-f6a7-8901-bcde-f12345678901.jpg
    ├── c3d4e5f6-a7b8-9012-cdef-123456789012.png
    └── ...

When updating image file:
  Old: products/old-uuid.jpg  [DELETED]
  New: products/new-uuid.jpg  [CREATED]
```

## Validation Rules

```
┌─────────────────────────────────────────────────────────┐
│                    File Validation                       │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Allowed Types:                                          │
│    ✓ image/jpeg                                         │
│    ✓ image/png                                          │
│    ✓ image/gif                                          │
│    ✓ image/webp                                         │
│    ✓ image/svg+xml                                      │
│                                                          │
│  File Size:                                              │
│    ✓ Maximum: 5MB (5,242,880 bytes)                     │
│                                                          │
│  Required:                                               │
│    ✓ File must not be empty                             │
│    ✓ File must be provided                              │
│                                                          │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│                   Business Rules                         │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Primary Image:                                          │
│    • Only one primary image per product                 │
│    • Setting new primary auto-unsets old primary        │
│    • Product.image field syncs with primary image       │
│                                                          │
│  File Management:                                        │
│    • Deleting image deletes physical file               │
│    • Updating image deletes old file                    │
│    • UUID ensures unique filenames                      │
│                                                          │
│  Sort Order:                                             │
│    • Auto-assigned incrementally                        │
│    • Can be manually updated                            │
│    • Used for display ordering                          │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

## Common Use Cases

### Use Case 1: Initial Product Setup
```
1. Create Product → Product #1
2. Upload multiple images → POST /product/1/upload
   Result: 5 images created, first set as primary
3. Get ordered images → GET /product/1/ordered
   Result: View all 5 images in order
```

### Use Case 2: Replace Poor Quality Image
```
1. Identify bad image → ID: 3
2. Replace image file → PUT /3/update-file
   Result: Old file deleted, new file uploaded, URL updated
```

### Use Case 3: Change Primary Product Image
```
Method A (if you know it's primary):
  → PUT /product/1/replace-primary
  
Method B (if you know the image ID):
  → PUT /5/update-file
  
Method C (switch to different existing image):
  → PUT /7/set-primary
```

### Use Case 4: Product Image Cleanup
```
1. Delete all images → DELETE /product/1
2. Upload new set → POST /product/1/upload
   Result: Fresh start with new images
```

---

## Summary

✅ **Complete CRUD** - All operations covered  
✅ **Smart Updates** - Auto file cleanup and sync  
✅ **Flexible** - Multiple ways to achieve goals  
✅ **Safe** - Full validation and error handling  
✅ **Documented** - Comprehensive Swagger docs  

🆕 **New Features:**
- Update image file without losing metadata
- Smart primary image replacement
- Automatic file cleanup
- Product.image field sync

