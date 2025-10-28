# External Storage Configuration Guide

## 📁 Overview

The application is now configured to use an **external storage directory** at `D:\uploads` for all uploaded files (product images, logos, etc.).

## ✅ What Was Changed

### 1. Configuration File (`application.yml`)
```yaml
file:
  upload-dir: D:/uploads
```

**Note:** Use forward slashes (`/`) even on Windows for compatibility.

### 2. File Storage Config (`FileStorageConfig.java`)
- ✅ Automatic directory creation on startup
- ✅ Creates subdirectories: `products/`, `logos/`
- ✅ Proper absolute path handling
- ✅ Windows & Linux compatible

### 3. File Storage Service (`FileStorageService.java`)
- ✅ Uses absolute path resolution
- ✅ Proper file deletion with external paths
- ✅ Enhanced logging

## 🚀 How It Works

### Directory Structure
```
D:\uploads\
├── products\
│   ├── uuid-1.jpg
│   ├── uuid-2.png
│   └── ...
├── logos\
│   ├── uuid-1.jpg
│   └── ...
```

### On Application Startup

When the backend starts, you'll see:
```
=================================================
File Storage Configuration
Upload Directory: D:\uploads
=================================================
Created upload directory: D:\uploads
Created products directory: D:\uploads\products
Created logos directory: D:\uploads\logos
=================================================

Configuring resource handler:
  URL Pattern: /uploads/**
  File Location: file:///D:/uploads/
```

### File Upload Flow
```
1. Client uploads image
   ↓
2. Backend saves to: D:\uploads\products\{uuid}.jpg
   ↓
3. Database stores URL: http://localhost:8089/uploads/products/{uuid}.jpg
   ↓
4. Spring serves file from: D:\uploads\products\{uuid}.jpg
```

## ⚙️ Configuration for Different Environments

### Windows
```yaml
# Option 1: Forward slashes (recommended)
file:
  upload-dir: D:/uploads

# Option 2: Escaped backslashes
file:
  upload-dir: D:\\uploads

# Option 3: Different drive
file:
  upload-dir: E:/project-uploads
```

### Linux/Mac
```yaml
file:
  upload-dir: /var/uploads

# Or user directory
file:
  upload-dir: /home/username/uploads
```

### Docker
```yaml
file:
  upload-dir: /app/uploads
```

Then mount a volume in `docker-compose.yml`:
```yaml
volumes:
  - D:/uploads:/app/uploads
```

## 🔧 Environment-Specific Configuration

### Development (Local)
**File:** `application.yml`
```yaml
file:
  upload-dir: D:/uploads
```

### Production
**Option 1: Environment Variable**
```bash
# Windows
set FILE_UPLOAD_DIR=D:/production-uploads

# Linux
export FILE_UPLOAD_DIR=/var/www/uploads
```

**Option 2: Profile-specific config**
Create `application-prod.yml`:
```yaml
file:
  upload-dir: /var/www/uploads
```

Run with:
```bash
java -jar app.jar --spring.profiles.active=prod
```

## 📊 File Access URLs

### How URLs Are Generated

When you upload a file, the URL is constructed as:
```
http://localhost:8089/uploads/{folder}/{filename}
```

Example:
```
File saved to: D:\uploads\products\a1b2c3d4-e5f6.jpg
URL generated: http://localhost:8089/uploads/products/a1b2c3d4-e5f6.jpg
```

### Spring Static Resource Handler

Spring Boot automatically maps the URL pattern to the external directory:
```
URL: /uploads/** 
  ↓ maps to ↓
File: D:/uploads/
```

## 🧪 Testing External Storage

### 1. Verify Directory Creation

After starting the backend, check that these directories exist:
```
D:\uploads\
D:\uploads\products\
D:\uploads\logos\
```

### 2. Upload a Test File

```bash
curl -X POST "http://localhost:8089/api/product-images/product/1/upload" \
  -F "files=@test.jpg"
```

### 3. Verify File Exists

Check that the file was created:
```
D:\uploads\products\{uuid}.jpg
```

### 4. Access via URL

Open in browser:
```
http://localhost:8089/uploads/products/{uuid}.jpg
```

## 🔒 Security Considerations

### File Permissions

Ensure the application has proper permissions:

**Windows:**
- Right-click `D:\uploads` → Properties → Security
- Grant full control to the user running the application

**Linux:**
```bash
sudo chown -R app-user:app-group /var/uploads
sudo chmod -R 755 /var/uploads
```

### Allowed File Types

The application validates:
- ✅ JPG, PNG, GIF, WebP, SVG only
- ✅ Max 5MB per file
- ❌ Blocks executable files
- ❌ Blocks scripts

## 🗑️ File Cleanup

### Automatic Cleanup

When you delete a ProductImage:
```java
DELETE /api/product-images/{id}
  ↓
1. Deletes database record
2. Deletes physical file from D:\uploads\products\
```

### Manual Cleanup

To clean up orphaned files (files without DB records):

```java
// Future enhancement: Add cleanup endpoint
GET /api/files/cleanup
```

## 📈 Monitoring & Maintenance

### Check Disk Space

**Windows:**
```powershell
Get-PSDrive D | Select-Object Used,Free
```

**Linux:**
```bash
df -h /var/uploads
```

### List Uploaded Files

```bash
# Windows
dir D:\uploads\products

# Linux
ls -lh /var/uploads/products
```

### Count Files

```bash
# Windows
(Get-ChildItem D:\uploads\products).Count

# Linux
ls /var/uploads/products | wc -l
```

## 🔄 Migration from Internal to External Storage

If you previously had files in `site-backend/uploads/`:

### Step 1: Copy Existing Files
```bash
# Windows
xcopy "site-backend\uploads\*" "D:\uploads\" /E /I /Y

# Linux
cp -r site-backend/uploads/* /var/uploads/
```

### Step 2: Update Database URLs (if needed)

If your database has hardcoded paths, you might need to update them:
```sql
-- Check current URLs
SELECT id, image_url FROM product_images LIMIT 5;

-- Update if needed (example)
UPDATE product_images 
SET image_url = REPLACE(image_url, 'old-path', 'new-path')
WHERE image_url LIKE '%old-path%';
```

### Step 3: Restart Backend

```bash
mvn spring-boot:run
```

### Step 4: Verify

```bash
curl http://localhost:8089/uploads/products/{filename}.jpg
```

## ⚠️ Troubleshooting

### Problem: Files not accessible via URL

**Symptom:** 404 error when accessing `/uploads/products/file.jpg`

**Solution:**
1. Check console output for resource handler configuration
2. Verify file exists in `D:\uploads\products\`
3. Check file permissions

### Problem: Directory not created

**Symptom:** Error on startup: "Could not create upload directories!"

**Solution:**
1. Check disk space on D: drive
2. Verify write permissions
3. Try different directory (e.g., `C:/uploads`)

### Problem: Files uploaded but not saved

**Symptom:** Upload succeeds but file doesn't exist in `D:\uploads\`

**Solution:**
1. Check console logs for errors
2. Verify `application.yml` has correct path
3. Ensure no trailing slashes in config

### Problem: Different behavior on production server

**Symptom:** Works locally but not on server

**Solution:**
1. Check environment-specific configuration
2. Verify server has access to configured directory
3. Check firewall/SELinux settings (Linux)
4. Ensure directory exists before deploying

## 📝 Application Configuration Reference

### Full Configuration
```yaml
# application.yml
spring:
  servlet:
    multipart:
      enabled: true
      max-file-size: 5MB
      max-request-size: 10MB
      file-size-threshold: 2MB

file:
  upload-dir: D:/uploads

server:
  port: 8089
```

### Environment Variables Override
```bash
# Override at runtime
java -jar app.jar --file.upload-dir=E:/custom-uploads
```

## 🎯 Best Practices

1. **Use Absolute Paths** - Always use absolute paths for production
2. **Separate Drive** - Consider using a separate drive (D:, E:) for uploads
3. **Backup Strategy** - Implement regular backups of upload directory
4. **Monitoring** - Monitor disk space usage
5. **Cleanup Policy** - Implement cleanup for old/unused files
6. **CDN Integration** - Consider CDN for serving static files in production

## 🌐 Production Recommendations

### Option 1: Local File System (Current Setup)
```
✅ Simple setup
✅ Fast access
✅ No external dependencies
❌ Scaling limitations
❌ Backup complexity
```

### Option 2: Network Storage (NAS/SAN)
```yaml
file:
  upload-dir: //network-storage/uploads
```

### Option 3: Cloud Storage (Future)
```yaml
# AWS S3, Azure Blob, Google Cloud Storage
cloud:
  storage:
    type: s3
    bucket: my-uploads
    region: us-east-1
```

### Option 4: CDN Integration
```
1. Upload to local: D:/uploads
2. Sync to CDN: rsync/script
3. Serve from: https://cdn.example.com/uploads/
```

## 📚 Related Documentation

- **PRODUCT_IMAGE_CRUD_GUIDE.md** - Complete API documentation
- **README_PRODUCT_IMAGE_CRUD.md** - Quick start guide
- **application.yml** - Full configuration file

## ✅ Quick Checklist

Before deploying:

- [ ] Verify upload directory exists: `D:\uploads`
- [ ] Check disk space on target drive
- [ ] Test file upload and access
- [ ] Verify permissions (write access)
- [ ] Configure backup strategy
- [ ] Set up monitoring
- [ ] Update documentation with actual production path
- [ ] Test file deletion
- [ ] Verify URL generation

---

**Current Configuration:** `D:/uploads`  
**Last Updated:** October 28, 2025  
**Status:** ✅ Ready for Production

