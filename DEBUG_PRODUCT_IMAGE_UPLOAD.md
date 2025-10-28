# DEBUG: Product Image Upload Not Saving Files

## Current Status
- ✅ Logo upload works (2 files in `uploads/logos/`)
- ❌ Product image upload fails (0 files in `uploads/products/`)

## Enhanced Logging Added

The backend now has extensive logging to help identify the issue. 

## Steps to Debug

### Step 1: Restart Backend
```bash
cd site-backend
mvn spring-boot:run
```

### Step 2: Check Debug Info
Open browser and navigate to:
```
http://localhost:8089/api/debug/upload-info
```

You should see:
```json
{
  "workingDirectory": "D:\\siteAmrane\\sitemeuble-complet\\site-backend",
  "uploadDirConfig": "uploads",
  "uploadDirAbsolute": "D:\\siteAmrane\\sitemeuble-complet\\site-backend\\uploads",
  "uploadsDirExists": true,
  "productsDirExists": true,
  ...
}
```

### Step 3: Check if Products Exist
Open browser:
```
http://localhost:8089/api/products
```

If empty or error, **CREATE A PRODUCT FIRST**:
1. Go to dashboard: `http://localhost:3001/dashboard/products`
2. Click "Ajouter un produit"
3. Fill in required fields (name, description, price, category, image URL)
4. Save product
5. Note the product ID from the list

### Step 4: Test Upload with Detailed Logging

**Option A: Use Test HTML File**
1. Open `test-backend-upload.html` in browser
2. Enter the product ID from Step 3
3. Select one or more images (< 5MB each)
4. Click "Upload to /api/product-images/product/{id}/upload"
5. **Watch the BACKEND CONSOLE** for detailed logs

**Option B: Use Dashboard**
1. Go to `http://localhost:3001/dashboard/products`
2. Edit the product you created
3. Go to "Images" tab
4. Select images
5. Click "Upload"
6. **Watch the BACKEND CONSOLE** for detailed logs

### Step 5: Read Backend Console Logs

You should see one of these scenarios:

#### **Scenario 1: Request Not Reaching Backend**
```
(No logs at all)
```
**Problem**: CORS, network, or routing issue
**Solution**: Check dashboard is calling correct URL

---

#### **Scenario 2: Request Received, Validation Fails**
```
=====================================================
ProductImageController: UPLOAD REQUEST RECEIVED
Product ID: 1
Files count: 2
setFirstAsPrimary: true
=====================================================
Validating file 1: image.jpg (123456 bytes, image/jpeg)
ERROR: Invalid content type: application/octet-stream
```
**Problem**: Files not recognized as images
**Solution**: Check file MIME types

---

#### **Scenario 3: Files Saved, Database Fails**
```
=====================================================
ProductImageController: UPLOAD REQUEST RECEIVED
Product ID: 999
Files count: 2
=====================================================
Validating file 1: image.jpg (123456 bytes, image/jpeg)
Validating file 2: image2.jpg (234567 bytes, image/jpeg)
All files validated successfully!
Storing 2 files for product 999
FileStorageService: Upload path = D:\...\uploads\products
FileStorageService: Saving file to = D:\...\uploads\products\uuid.jpg
Files stored SUCCESSFULLY, paths = [/products/uuid1.jpg, /products/uuid2.jpg]
Creating product images in database
=====================================================
ERROR: IllegalArgumentException during upload
Message: Product with ID 999 not found
=====================================================
```
**Problem**: Product doesn't exist
**Solution**: Use correct product ID

---

#### **Scenario 4: File Storage Fails**
```
=====================================================
ProductImageController: UPLOAD REQUEST RECEIVED
Product ID: 1
Files count: 2
=====================================================
All files validated successfully!
Storing 2 files for product 1
FileStorageService: Upload path = D:\...\uploads\products
=====================================================
ERROR: Exception during upload
Message: Failed to store file: ...
Type: RuntimeException
=====================================================
```
**Problem**: Disk write error, permissions, or path issue
**Solution**: Check directory permissions

---

#### **Scenario 5: SUCCESS!**
```
=====================================================
ProductImageController: UPLOAD REQUEST RECEIVED
Product ID: 1
Files count: 2
=====================================================
Validating file 1: image.jpg (123456 bytes, image/jpeg)
Validating file 2: image2.jpg (234567 bytes, image/jpeg)
All files validated successfully!
Storing 2 files for product 1
FileStorageService: Upload path = D:\...\uploads\products
FileStorageService: Saving file to = D:\...\uploads\products\uuid1.jpg
FileStorageService: Saving file to = D:\...\uploads\products\uuid2.jpg
Files stored SUCCESSFULLY, paths = [/products/uuid1.jpg, /products/uuid2.jpg]
Generated URL = http://localhost:8089/uploads/products/uuid1.jpg
Generated URL = http://localhost:8089/uploads/products/uuid2.jpg
Creating product images in database
ProductImageService: Creating 2 images for product 1
ProductImageService: Saved image 1 with ID=1, isPrimary=true
ProductImageService: Saved image 2 with ID=2, isPrimary=false
Created 2 product images
```
**Result**: Files saved, database updated, SUCCESS! ✅

### Step 6: Verify Files on Disk

After upload, check:
```
site-backend/uploads/products/
```

Count files:
```powershell
Get-ChildItem "site-backend\uploads\products" | Measure-Object | Select-Object -ExpandProperty Count
```

## Common Issues & Solutions

### Issue 1: Product Doesn't Exist
**Symptoms**: Error "Product with ID X not found"
**Solution**: 
1. Create product in dashboard first
2. Use the correct product ID
3. Verify with: `GET http://localhost:8089/api/products`

### Issue 2: Files Wrong MIME Type
**Symptoms**: Error "Only image files are allowed"
**Solution**:
1. Ensure files are actual images (not renamed .txt files)
2. Check browser dev tools → Network → Request payload

### Issue 3: Backend Not Running
**Symptoms**: Network error, no logs
**Solution**:
1. Start backend: `cd site-backend && mvn spring-boot:run`
2. Wait for "Started SiteBackendApplication"
3. Test: `http://localhost:8089/api/products`

### Issue 4: Wrong Product ID in Dashboard
**Symptoms**: Files saved but error returned
**Solution**:
1. Check dashboard is passing correct product ID
2. Console.log the productId in ProductImageUploader component
3. Verify matches actual product ID in database

## Expected Behavior

1. User uploads images through dashboard
2. Dashboard calls: `POST /api/product-images/product/{id}/upload`
3. Backend logs detailed request info
4. Backend validates files
5. Backend saves files to `uploads/products/`
6. Backend creates database records
7. Backend returns success response
8. Dashboard updates UI

## Next Steps

1. Follow Steps 1-5 above
2. **Copy the exact logs from backend console**
3. Check which scenario matches
4. Apply the corresponding solution
5. If still not working, provide the backend logs for further analysis

## Files Modified
- `ProductImageController.java` - Added extensive logging
- `DebugController.java` - Added debug endpoint
- Created test files for manual testing

