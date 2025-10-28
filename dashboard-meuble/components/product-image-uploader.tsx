"use client"

import React, { useState, useCallback, useImperativeHandle, forwardRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { X, Upload, ImageIcon, Loader2, Star, Trash2, MoveUp, MoveDown, RefreshCw } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import {
  uploadProductImages,
  getProductImagesOrdered,
  setImageAsPrimary,
  deleteProductImage,
  type ProductImageDTO,
} from '@/lib/api/product-images'

interface ProductImageUploaderProps {
  productId: number | null
  onImagesChange?: (images: ProductImageDTO[]) => void
  existingImages?: ProductImageDTO[]
}

export interface ProductImageUploaderRef {
  uploadPendingFiles: () => Promise<boolean>
  hasPendingFiles: () => boolean
}

export const ProductImageUploader = forwardRef<ProductImageUploaderRef, ProductImageUploaderProps>(
  ({ productId, onImagesChange, existingImages = [] }, ref) => {
  const { toast } = useToast()
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [previewUrls, setPreviewUrls] = useState<string[]>([])
  const [uploading, setUploading] = useState(false)
  const [images, setImages] = useState<ProductImageDTO[]>(existingImages)
  const [loadingImages, setLoadingImages] = useState<{ [key: number]: boolean }>({})
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [imageToDelete, setImageToDelete] = useState<number | null>(null)

  // Load existing images when productId changes
  React.useEffect(() => {
    console.log('ProductImageUploader: productId changed to', productId)
    if (productId && productId > 0) {
      console.log('ProductImageUploader: Loading images for product', productId)
      loadImages()
    }
  }, [productId])

  // Expose methods to parent component
  useImperativeHandle(ref, () => ({
    uploadPendingFiles: async () => {
      if (selectedFiles.length === 0) {
        return true // No files to upload, success
      }
      
      if (!productId || productId <= 0) {
        toast({
          title: 'Erreur',
          description: 'Produit invalide',
          variant: 'destructive',
        })
        return false
      }

      setUploading(true)
      try {
        const setFirstAsPrimary = images.length === 0
        const result = await uploadProductImages(productId, selectedFiles, setFirstAsPrimary)
        
        toast({
          title: 'Images ajoutées',
          description: `${result.imageCount} image(s) ajoutée(s) avec succès`,
        })

        // Clear selected files and previews
        previewUrls.forEach(url => URL.revokeObjectURL(url))
        setSelectedFiles([])
        setPreviewUrls([])

        // Reload images
        await loadImages()
        return true
      } catch (error: any) {
        toast({
          title: 'Erreur',
          description: error.message || 'Échec de l\'upload des images',
          variant: 'destructive',
        })
        return false
      } finally {
        setUploading(false)
      }
    },
    hasPendingFiles: () => selectedFiles.length > 0,
  }))

  const loadImages = async () => {
    if (!productId || productId <= 0) {
      console.log('ProductImageUploader: loadImages - invalid productId', productId)
      return
    }
    
    console.log('ProductImageUploader: Fetching images from API for product', productId)
    try {
      const fetchedImages = await getProductImagesOrdered(productId)
      console.log('ProductImageUploader: Fetched images:', fetchedImages)
      setImages(fetchedImages)
      if (onImagesChange) {
        onImagesChange(fetchedImages)
      }
    } catch (error: any) {
      console.error('ProductImageUploader: Error loading images:', error)
      toast({
        title: 'Erreur de chargement',
        description: 'Impossible de charger les images du produit',
        variant: 'destructive',
      })
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    
    // Validate file types and sizes
    const validFiles: File[] = []
    const invalidFiles: string[] = []

    files.forEach(file => {
      const isValidType = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'].includes(file.type)
      const isValidSize = file.size <= 5 * 1024 * 1024 // 5MB

      if (!isValidType) {
        invalidFiles.push(`${file.name} - type non supporté`)
      } else if (!isValidSize) {
        invalidFiles.push(`${file.name} - taille > 5MB`)
      } else {
        validFiles.push(file)
      }
    })

    if (invalidFiles.length > 0) {
      toast({
        title: 'Fichiers invalides',
        description: invalidFiles.join(', '),
        variant: 'destructive',
      })
    }

    if (validFiles.length > 0) {
      setSelectedFiles(prev => [...prev, ...validFiles])
      
      // Generate preview URLs
      const newPreviewUrls = validFiles.map(file => URL.createObjectURL(file))
      setPreviewUrls(prev => [...prev, ...newPreviewUrls])
    }

    // Reset input
    e.target.value = ''
  }

  const removeSelectedFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index))
    setPreviewUrls(prev => {
      URL.revokeObjectURL(prev[index])
      return prev.filter((_, i) => i !== index)
    })
  }

  const handleUpload = async () => {
    if (!productId || productId <= 0) {
      toast({
        title: 'Erreur',
        description: 'Veuillez d\'abord créer le produit avant d\'ajouter des images',
        variant: 'destructive',
      })
      return
    }

    if (selectedFiles.length === 0) {
      toast({
        title: 'Aucun fichier',
        description: 'Veuillez sélectionner au moins une image',
        variant: 'destructive',
      })
      return
    }

    setUploading(true)
    try {
      // Only set first as primary if there are no existing images
      const setFirstAsPrimary = images.length === 0
      
      const result = await uploadProductImages(productId, selectedFiles, setFirstAsPrimary)
      
      toast({
        title: 'Images ajoutées',
        description: `${result.imageCount} image(s) ajoutée(s) avec succès`,
      })

      // Clear selected files and previews
      previewUrls.forEach(url => URL.revokeObjectURL(url))
      setSelectedFiles([])
      setPreviewUrls([])

      // Reload images
      await loadImages()
    } catch (error: any) {
      toast({
        title: 'Erreur',
        description: error.message || 'Échec de l\'upload des images',
        variant: 'destructive',
      })
    } finally {
      setUploading(false)
    }
  }

  const handleSetPrimary = async (imageId: number) => {
    setLoadingImages(prev => ({ ...prev, [imageId]: true }))
    try {
      await setImageAsPrimary(imageId)
      toast({
        title: 'Image principale',
        description: 'Image définie comme principale',
      })
      await loadImages()
    } catch (error: any) {
      toast({
        title: 'Erreur',
        description: error.message || 'Échec de la modification',
        variant: 'destructive',
      })
    } finally {
      setLoadingImages(prev => ({ ...prev, [imageId]: false }))
    }
  }

  const handleDeleteImage = (imageId: number) => {
    setImageToDelete(imageId)
    setDeleteDialogOpen(true)
  }

  const confirmDeleteImage = async () => {
    if (!imageToDelete) return

    setLoadingImages(prev => ({ ...prev, [imageToDelete]: true }))
    try {
      await deleteProductImage(imageToDelete)
      toast({
        title: 'Image supprimée',
        description: 'L\'image a été supprimée avec succès',
      })
      await loadImages()
    } catch (error: any) {
      toast({
        title: 'Erreur',
        description: error.message || 'Échec de la suppression',
        variant: 'destructive',
      })
    } finally {
      setLoadingImages(prev => ({ ...prev, [imageToDelete]: false }))
      setDeleteDialogOpen(false)
      setImageToDelete(null)
    }
  }

  return (
    <div className="space-y-4">
      {/* File Input */}
      <div className="space-y-2">
        <Label htmlFor="product-images">Images du produit</Label>
        <div className="flex gap-2">
          <Input
            id="product-images"
            type="file"
            multiple
            accept="image/*"
            onChange={handleFileSelect}
            disabled={uploading || !productId}
            className="flex-1"
          />
          <Button
            type="button"
            onClick={handleUpload}
            disabled={uploading || selectedFiles.length === 0 || !productId}
          >
            {uploading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Upload...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4 mr-2" />
                Upload ({selectedFiles.length})
              </>
            )}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Formats acceptés: JPG, PNG, GIF, WebP, SVG. Max 5MB par fichier.
        </p>
      </div>

      {/* Preview of selected files */}
      {selectedFiles.length > 0 && (
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-medium">Fichiers sélectionnés ({selectedFiles.length})</h4>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  previewUrls.forEach(url => URL.revokeObjectURL(url))
                  setSelectedFiles([])
                  setPreviewUrls([])
                }}
              >
                Tout effacer
              </Button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {previewUrls.map((url, index) => (
                <div key={index} className="relative group aspect-square">
                  <img
                    src={url}
                    alt={`Preview ${index + 1}`}
                    className="w-full h-full object-cover rounded-lg border"
                  />
                  <button
                    type="button"
                    onClick={() => removeSelectedFile(index)}
                    className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="h-3 w-3" />
                  </button>
                  <div className="absolute bottom-1 left-1 text-xs bg-black/60 text-white px-2 py-1 rounded">
                    {(selectedFiles[index].size / 1024).toFixed(0)} KB
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Existing uploaded images */}
      {images.length > 0 && (
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-medium">Images du produit ({images.length})</h4>
              <Button 
                type="button" 
                variant="ghost" 
                size="sm" 
                onClick={loadImages}
              >
                <RefreshCw className="h-3 w-3 mr-2" />
                Actualiser
              </Button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {images.map((image) => (
                <div key={image.id} className="relative group aspect-square">
                  <img
                    src={image.imageUrl}
                    alt="Product"
                    className="w-full h-full object-cover rounded-lg border"
                  />
                  
                  {/* Primary badge */}
                  {image.isPrimary && (
                    <div className="absolute top-1 left-1 bg-yellow-500 text-white px-2 py-0.5 rounded text-xs flex items-center gap-1">
                      <Star className="h-3 w-3 fill-current" />
                      Principale
                    </div>
                  )}

                  {/* Action buttons */}
                  <div className="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {!image.isPrimary && (
                      <button
                        type="button"
                        onClick={() => handleSetPrimary(image.id)}
                        disabled={loadingImages[image.id]}
                        className="p-1 bg-yellow-500 hover:bg-yellow-600 text-white rounded"
                        title="Définir comme principale"
                      >
                        {loadingImages[image.id] ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Star className="h-3 w-3" />
                        )}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteImage(image.id)}
                      disabled={loadingImages[image.id]}
                      className="p-1 bg-red-500 hover:bg-red-600 text-white rounded"
                      title="Supprimer"
                    >
                      {loadingImages[image.id] ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Trash2 className="h-3 w-3" />
                      )}
                    </button>
                  </div>

                  {/* Sort order */}
                  <div className="absolute bottom-1 left-1 text-xs bg-black/60 text-white px-2 py-1 rounded">
                    #{image.sortOrder}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty state */}
      {images.length === 0 && selectedFiles.length === 0 && productId && (
        <Card>
          <CardContent className="pt-6 pb-6">
            <div className="text-center text-muted-foreground">
              <ImageIcon className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>Aucune image pour ce produit</p>
              <p className="text-xs mt-1">Sélectionnez des fichiers pour commencer</p>
              <Button 
                type="button" 
                variant="outline" 
                size="sm" 
                onClick={loadImages}
                className="mt-3"
              >
                <RefreshCw className="h-3 w-3 mr-2" />
                Actualiser
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer cette image ? Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setImageToDelete(null)}>
              Non
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteImage}
              className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
            >
              Oui, supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
})

ProductImageUploader.displayName = 'ProductImageUploader'

