# Fix: Product Image Upload on "Terminer" Button

## Problem
When adding a new product in the dashboard, images were not being uploaded to the backend when clicking the "Terminer" (Finish) button. The button would just close the dialog without uploading the selected images.

## Root Cause
The `handleSaveAndClose` function was closing the dialog immediately without checking if there were any selected files waiting to be uploaded.

## Solution Implemented

### 1. Auto-Upload on Close
Modified `handleSaveAndClose` to:
- Check if there are selected files (`selectedFiles.length > 0`)
- If yes, automatically upload them before closing the dialog
- Show appropriate success/error messages
- Only close the dialog if upload succeeds (or if there are no files to upload)

### 2. Improved User Interface
Added visual indicators to help users understand the workflow:

- **Warning message** when no product ID exists yet (must create product first)
- **Success message** showing the product ID when product is created
- **Info message** in selected files section explaining upload options
- **Dynamic button text**: Shows "Uploader et Terminer (X)" when files are selected
- **Loading state**: Shows spinner and "Upload en cours..." during upload

### 3. Better Error Handling
- Added comprehensive console logging for debugging
- Shows detailed error messages to users
- Prevents dialog from closing if upload fails
- Disables navigation buttons during upload

## Changes Made

### File: `dashboard-meuble/app/dashboard/products/page.tsx`

#### 1. Updated `handleSaveAndClose` function:
```typescript
const handleSaveAndClose = async () => {
  // If there are selected files waiting to be uploaded, upload them first
  if (selectedFiles.length > 0 && createdProductId) {
    console.log('Auto-uploading selected images before closing...')
    setUploadingImages(true)
    try {
      const result = await uploadProductImages(createdProductId, selectedFiles, uploadedImages.length === 0)
      toast({
        title: 'Images ajoutées',
        description: `${result.imageCount} image(s) ajoutée(s) avec succès`,
      })
    } catch (error: any) {
      toast({
        title: 'Erreur d\'upload',
        description: error.message || 'Échec de l\'upload des images',
        variant: 'destructive',
      })
      setUploadingImages(false)
      return // Don't close dialog if upload failed
    }
    setUploadingImages(false)
  }
  
  // Clean up and close
  previewUrls.forEach(url => URL.revokeObjectURL(url))
  setIsDialogOpen(false)
  setCreatedProductId(null)
  setUploadedImages([])
  setSelectedFiles([])
  setPreviewUrls([])
  setActiveTab("details")
  dispatch(fetchProducts({ page: 0, size: 100 }))
}
```

#### 2. Added status messages in Images tab:
```tsx
{!createdProductId && (
  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
    <p className="text-sm text-yellow-800">
      ⚠️ Veuillez d'abord créer le produit dans l'onglet "Détails" avant d'ajouter des images.
    </p>
  </div>
)}
{createdProductId && (
  <div className="bg-green-50 border border-green-200 rounded-lg p-3">
    <p className="text-sm text-green-800">
      ✓ Produit créé (ID: {createdProductId}). Vous pouvez maintenant ajouter des images.
    </p>
  </div>
)}
```

#### 3. Updated "Terminer" button with loading state:
```tsx
<Button type="button" onClick={handleSaveAndClose} disabled={uploadingImages}>
  {uploadingImages ? (
    <>
      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
      Upload en cours...
    </>
  ) : (
    <>
      {selectedFiles.length > 0 ? `Uploader et Terminer (${selectedFiles.length})` : 'Terminer'}
    </>
  )}
</Button>
```

#### 4. Enhanced logging and error handling:
- Added detailed console logging throughout the upload process
- Shows product ID and file counts in console
- Displays stack traces for debugging
- Better error messages in toast notifications

## User Workflow

### Before Fix:
1. Click "Ajouter Produit"
2. Fill product details → Click "Créer et continuer"
3. Switch to "Images" tab
4. Select images
5. Click "Terminer" → **Images NOT uploaded** ❌

### After Fix:
1. Click "Ajouter Produit"
2. Fill product details → Click "Créer et continuer"
3. Switch to "Images" tab → See green success message with product ID ✓
4. Select images → See helper message about upload options
5. Click "Uploader et Terminer (X)" → **Images automatically uploaded** ✅
6. Dialog closes after successful upload

## Alternative Options

Users now have two ways to upload images:

1. **Click "Upload" button** → Upload immediately and stay on images tab
2. **Click "Uploader et Terminer"** → Upload and close dialog in one action

## Testing

To test the fix:

1. Start the backend server (port 8089)
2. Start the dashboard (port 3001)
3. Navigate to Products page
4. Click "Ajouter Produit"
5. Fill in required fields (name, category, price)
6. Click "Créer et continuer"
7. Verify you see the green success message with product ID
8. Click "Sélectionner des images" and choose 1-3 images
9. Verify you see the selected files preview
10. Click "Uploader et Terminer (X)" button
11. Verify images are uploaded successfully
12. Verify dialog closes after upload
13. Refresh the products list and verify images are associated with the product

## Console Debugging

Check browser console for detailed logs:
- `=== handleSaveAndClose called ===`
- `createdProductId: XXX`
- `selectedFiles.length: X`
- `Auto-uploading selected images before closing...`
- `Auto-upload successful: {...}`

## Notes

- Images are uploaded to: `http://localhost:8089/uploads/products/`
- Maximum file size: 5MB
- Supported formats: JPG, PNG, GIF, WebP, SVG
- First uploaded image is automatically set as primary if no primary exists
- Dialog will NOT close if upload fails (allows user to retry)

