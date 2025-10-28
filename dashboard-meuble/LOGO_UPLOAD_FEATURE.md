# Logo Upload Feature - Dashboard

## ✨ New Feature Added

The Client Service dashboard now supports **direct image upload** for logos, in addition to URL input.

## 🎯 Features

### Image Upload
- **File Selection**: Click to browse or drag & drop
- **Formats Supported**: JPG, PNG, SVG, WebP, GIF
- **Size Limit**: Maximum 2 MB
- **Encoding**: Base64 (stored directly in database)
- **Preview**: Real-time preview of uploaded image
- **Validation**: File type and size validation

### URL Input (Still Available)
- Enter external image URL
- Both methods work simultaneously
- Upload overwrites URL and vice versa

## 🚀 How to Use

### Method 1: Upload Image File

1. Navigate to **Dashboard → Service Client**
2. Click "Nouveau Service" or edit existing service
3. In the Logo section, click **"Télécharger une image"**
4. Select an image file (JPG, PNG, SVG, WebP)
5. Image is automatically converted to base64
6. Preview appears immediately
7. Click "Créer" or "Mettre à jour" to save

### Method 2: Enter URL

1. Navigate to **Dashboard → Service Client**
2. Click "Nouveau Service" or edit existing service
3. In the Logo section, enter URL in **"URL du logo"** field
4. Preview appears automatically
5. Click "Créer" or "Mettre à jour" to save

## 📋 Technical Details

### Image Processing

```typescript
// Image is converted to base64 using FileReader API
const reader = new FileReader()
reader.onloadend = () => {
  const base64String = reader.result as string
  // Stored as: data:image/png;base64,iVBORw0KG...
  setFormData({ logoUrl: base64String })
}
reader.readAsDataURL(file)
```

### Validation

**File Type Check**:
```typescript
if (!file.type.startsWith('image/')) {
  // Reject non-image files
}
```

**Size Check**:
```typescript
if (file.size > 2 * 1024 * 1024) {
  // Reject files > 2MB
}
```

### Storage

- **Base64 String**: Stored in `logoUrl` field
- **Database**: TEXT/LONGTEXT column
- **Format**: `data:image/[type];base64,[data]`
- **No File Server**: No need for separate storage

## 🎨 UI Components

### Upload Section
```tsx
<Input
  type="file"
  accept="image/*"
  onChange={handleImageUpload}
/>
<Button onClick={...}>
  <Upload />
</Button>
```

### Preview Section
```tsx
{formData.logoUrl && (
  <div className="preview">
    <img src={formData.logoUrl} />
    <Button onClick={handleRemoveLogo}>
      <X />
    </Button>
  </div>
)}
```

## ✅ Features Included

- ✅ File input with accept filter
- ✅ Upload button with icon
- ✅ File type validation
- ✅ File size validation (2MB max)
- ✅ Base64 conversion
- ✅ Real-time preview
- ✅ Remove logo button
- ✅ Loading state during upload
- ✅ Error handling
- ✅ Toast notifications
- ✅ Alt text auto-fill from filename
- ✅ Disable inputs during upload
- ✅ Both upload and URL methods available

## 🔄 State Management

```typescript
const [uploadingImage, setUploadingImage] = useState(false)

const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0]
  
  // Validate
  if (!file.type.startsWith('image/')) return
  if (file.size > 2MB) return
  
  // Convert to base64
  setUploadingImage(true)
  const base64 = await convertToBase64(file)
  setFormData({ logoUrl: base64 })
  setUploadingImage(false)
}
```

## 📊 Size Comparison

| Method | Storage | Transfer | Cache |
|--------|---------|----------|-------|
| URL | Small (URL only) | Fast | Yes |
| Base64 | ~33% larger | Slower | Yes |
| File Upload | Separate storage | Medium | Partial |

### Base64 Pros
✅ No file server needed  
✅ Single database  
✅ No broken links  
✅ Portable  
✅ Simple implementation  

### Base64 Cons
❌ Larger database size  
❌ Slower transfer for large images  
❌ Not ideal for very large images  
❌ No CDN caching benefits  

## 🎯 Best Practices

### Recommended Image Specs
- **Dimensions**: 200x200px to 512x512px
- **Format**: PNG with transparency
- **Size**: Under 200 KB (well under 2MB limit)
- **Shape**: Square (will be displayed as circle)
- **Optimization**: Use compressed/optimized images

### When to Use Upload vs URL

**Use Upload when**:
- Image is local
- No external hosting
- Want simple solution
- Image is small (< 500KB)

**Use URL when**:
- Image is on CDN
- Want faster loading
- Image is already hosted
- Need to update without re-upload

## 🐛 Error Handling

### File Type Error
```
Erreur: Veuillez sélectionner un fichier image valide.
```

### Size Error
```
Erreur: L'image ne doit pas dépasser 2 Mo.
```

### Upload Error
```
Erreur: Impossible de charger l'image.
```

## 🔍 Debugging

### Check Uploaded Image

In browser console:
```javascript
// Check if base64
console.log(logoUrl.startsWith('data:'))

// Check size
console.log(logoUrl.length) // Base64 length

// Decode and check
const img = new Image()
img.src = logoUrl
console.log(img.width, img.height)
```

### Database

```sql
-- Check logoUrl column
SELECT 
  id,
  companyName,
  LEFT(logoUrl, 50) as logo_preview,
  LENGTH(logoUrl) as logo_size
FROM client_service;
```

## 📈 Performance Tips

1. **Optimize Images Before Upload**
   - Use tools like TinyPNG, ImageOptim
   - Resize to appropriate dimensions
   - Use web-optimized formats

2. **Consider File Size**
   - Keep under 500 KB for best performance
   - Use progressive JPEG for photos
   - Use PNG for logos with transparency

3. **Monitor Database Size**
   - Base64 adds ~33% overhead
   - Monitor `client_service` table size
   - Consider migration to file storage if needed

## 🔄 Migration to File Storage

If you later need to migrate to file storage:

```typescript
// Future enhancement: Upload to server
const formData = new FormData()
formData.append('logo', file)

const response = await fetch('/api/upload', {
  method: 'POST',
  body: formData
})

const { url } = await response.json()
setFormData({ logoUrl: url })
```

## ✨ Future Enhancements

Potential improvements:
- [ ] Image cropper before upload
- [ ] Multiple image sizes (thumbnail, full)
- [ ] Direct upload to CDN (Cloudinary, S3)
- [ ] Drag & drop support
- [ ] Image compression before upload
- [ ] Progress bar for large uploads
- [ ] Image gallery/library

## 📚 Related Files

- `app/dashboard/client-service/page.tsx` - Main implementation
- `lib/api/client-service.ts` - API service
- `lib/features/client-service/clientServiceSlice.ts` - State management

## 🎉 Summary

The logo upload feature provides a **simple, user-friendly way** to upload company logos directly in the dashboard, with:

- ✅ No external file storage needed
- ✅ Instant preview
- ✅ Validation and error handling
- ✅ Works with existing URL method
- ✅ Stored as base64 in database

**Access**: Dashboard → Service Client → Nouveau Service → Logo section

Enjoy the new upload feature! 🚀

