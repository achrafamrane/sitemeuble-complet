"use client"

import type React from "react"
import { useState, useEffect, useRef } from "react"
import { useAppSelector, useAppDispatch } from "@/lib/hooks"
import {
  fetchCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  toggleCategoryStatus,
  recalculateProductCounts,
  type Category,
} from "@/lib/features/categories/categoriesSlice"
import { API_CONFIG } from "@/lib/api/config"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Pencil, Trash2, Loader2, FolderOpen, CheckCircle, AlertCircle, Upload, X, ImageIcon, RefreshCw } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Image from "next/image"

export default function CategoriesPage() {
  const dispatch = useAppDispatch()
  const { items: categories, loading, error } = useAppSelector((state) => state.categories)
  const { toast } = useToast()

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [categoryToDelete, setCategoryToDelete] = useState<number | null>(null)

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    image: "",
    icon: "",
    slug: "",
    active: true,
  })

  const [uploadingImage, setUploadingImage] = useState(false)
  const [uploadingIcon, setUploadingIcon] = useState(false)
  const [pendingImageFile, setPendingImageFile] = useState<File | null>(null)
  const [pendingIconFile, setPendingIconFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>("")
  const [iconPreview, setIconPreview] = useState<string>("")
  const imageInputRef = useRef<HTMLInputElement>(null)
  const iconInputRef = useRef<HTMLInputElement>(null)

  // Fetch categories on mount
  useEffect(() => {
    dispatch(fetchCategories())
  }, [dispatch])

  // Show error toast if there's an error
  useEffect(() => {
    if (error) {
      toast({
        title: "Erreur",
        description: error,
        variant: "destructive",
      })
    }
  }, [error, toast])

  // Cleanup preview URLs on unmount
  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview)
      }
      if (iconPreview) {
        URL.revokeObjectURL(iconPreview)
      }
    }
  }, [imagePreview, iconPreview])

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
  }

  const handleOpenDialog = (category?: Category) => {
    if (category) {
      setEditingCategory(category)
      setFormData({
        name: category.name,
        description: category.description,
        image: category.image,
        icon: category.icon || "",
        slug: category.slug,
        active: category.active,
      })
    } else {
      setEditingCategory(null)
      setFormData({
        name: "",
        description: "",
        image: "",
        icon: "",
        slug: "",
        active: true,
      })
    }
    setPendingImageFile(null)
    setPendingIconFile(null)
    setImagePreview("")
    setIconPreview("")
    setIsDialogOpen(true)
  }

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'icon') => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Erreur",
        description: "Le fichier doit être une image",
        variant: "destructive",
      })
      return
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Erreur",
        description: "La taille du fichier ne doit pas dépasser 5MB",
        variant: "destructive",
      })
      return
    }

    // Create preview URL
    const previewUrl = URL.createObjectURL(file)

    if (type === 'image') {
      setPendingImageFile(file)
      setImagePreview(previewUrl)
    } else {
      setPendingIconFile(file)
      setIconPreview(previewUrl)
    }

    // Reset input
    if (e.target) {
      e.target.value = ''
    }
  }

  const uploadFile = async (file: File, type: 'image' | 'icon'): Promise<string> => {
    const endpoint = type === 'image' ? '/api/upload/category' : '/api/upload/category/icon'
    
    const formData = new FormData()
    formData.append('file', file)

    const response = await fetch(`${API_CONFIG.BASE_URL}${endpoint}`, {
      method: 'POST',
      body: formData,
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error || 'Upload failed')
    }

    const data = await response.json()
    return data.url
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      let imageUrl = formData.image
      let iconUrl = formData.icon

      // Upload pending image file if exists
      if (pendingImageFile) {
        setUploadingImage(true)
        try {
          imageUrl = await uploadFile(pendingImageFile, 'image')
        } catch (error: any) {
          toast({
            title: "Erreur",
            description: error.message || "Échec du téléchargement de l'image",
            variant: "destructive",
          })
          setUploadingImage(false)
          return
        }
        setUploadingImage(false)
      }

      // Upload pending icon file if exists
      if (pendingIconFile) {
        setUploadingIcon(true)
        try {
          iconUrl = await uploadFile(pendingIconFile, 'icon')
        } catch (error: any) {
          toast({
            title: "Erreur",
            description: error.message || "Échec du téléchargement de l'icône",
            variant: "destructive",
          })
          setUploadingIcon(false)
          return
        }
        setUploadingIcon(false)
      }

      const categoryData = {
        name: formData.name,
        description: formData.description,
        image: imageUrl || "",
        icon: iconUrl || "",
        slug: formData.slug || generateSlug(formData.name),
        active: formData.active,
      }

      if (editingCategory) {
        await dispatch(updateCategory({ id: editingCategory.id, category: categoryData })).unwrap()
        toast({
          title: "Catégorie mise à jour",
          description: "La catégorie a été mise à jour avec succès.",
        })
      } else {
        await dispatch(createCategory(categoryData)).unwrap()
        toast({
          title: "Catégorie ajoutée",
          description: "La nouvelle catégorie a été ajoutée avec succès.",
        })
      }
      setIsDialogOpen(false)
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error || "Une erreur est survenue",
        variant: "destructive",
      })
    }
  }

  const handleDelete = async () => {
    if (categoryToDelete) {
      try {
        await dispatch(deleteCategory(categoryToDelete)).unwrap()
        toast({
          title: "Catégorie supprimée",
          description: "La catégorie a été supprimée avec succès.",
        })
        setIsDeleteDialogOpen(false)
        setCategoryToDelete(null)
      } catch (error: any) {
        toast({
          title: "Erreur",
          description: error || "Impossible de supprimer la catégorie",
          variant: "destructive",
        })
      }
    }
  }

  const handleToggleStatus = async (id: number) => {
    try {
      await dispatch(toggleCategoryStatus(id)).unwrap()
      toast({
        title: "Statut mis à jour",
        description: "Le statut de la catégorie a été modifié.",
      })
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error || "Impossible de modifier le statut",
        variant: "destructive",
      })
    }
  }

  const handleRecalculateProductCounts = async () => {
    try {
      await dispatch(recalculateProductCounts()).unwrap()
      toast({
        title: "Compteurs mis à jour",
        description: "Les compteurs de produits ont été recalculés avec succès.",
      })
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error || "Impossible de recalculer les compteurs",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold bg-gradient-to-r from-yellow-600 to-amber-600 dark:from-yellow-400 dark:to-amber-400 bg-clip-text text-transparent">
            Catégories
          </h1>
          <p className="text-muted-foreground mt-2 flex items-center gap-2">
            <FolderOpen className="h-4 w-4" />
            Organisez vos produits par catégories
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={handleRecalculateProductCounts} 
            disabled={loading}
            title="Recalculer le nombre de produits pour chaque catégorie"
            className="border-yellow-200 dark:border-yellow-700 text-yellow-700 dark:text-yellow-300 hover:bg-yellow-50 dark:hover:bg-yellow-950/30 hover:border-yellow-300 dark:hover:border-yellow-600 hover:shadow-md transition-all duration-300"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Recalculer
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                onClick={() => handleOpenDialog()} 
                disabled={loading}
                className="bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-500 hover:to-amber-600 text-slate-900 shadow-lg shadow-yellow-500/30 hover:shadow-xl hover:shadow-yellow-500/40 transition-all duration-300 hover:scale-105 font-semibold"
              >
                <Plus className="h-4 w-4 mr-2" />
                Ajouter une catégorie
              </Button>
            </DialogTrigger>
          <DialogContent className="w-[95vw] sm:max-w-2xl max-h-[90vh] overflow-y-auto border-2 border-yellow-200 dark:border-yellow-800 shadow-2xl p-4 sm:p-6">
            <DialogHeader className="border-b border-yellow-100 dark:border-yellow-900 pb-3 sm:pb-4 bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-950/30 dark:to-amber-950/30 -mx-4 sm:-mx-6 -mt-4 sm:-mt-6 px-4 sm:px-6 pt-4 sm:pt-6 mb-3 sm:mb-4 pr-10 sm:pr-12">
              <DialogTitle className="text-xl sm:text-2xl font-serif bg-gradient-to-r from-yellow-700 via-amber-700 to-yellow-600 dark:from-yellow-400 dark:via-amber-400 dark:to-yellow-300 bg-clip-text text-transparent">
                {editingCategory ? "Modifier la catégorie" : "Ajouter une catégorie"}
              </DialogTitle>
              <DialogDescription className="text-xs sm:text-sm">
                {editingCategory ? "Modifiez les informations de la catégorie" : "Ajoutez une nouvelle catégorie"}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nom de la catégorie *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => {
                    const name = e.target.value
                    setFormData({ ...formData, name, slug: generateSlug(name) })
                  }}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug">Slug *</Label>
                <Input
                  id="slug"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                />
              </div>

              {/* Image Upload Section */}
              <div className="space-y-2">
                <Label>Image de la catégorie</Label>
                <div className="space-y-3">
                  {(imagePreview || formData.image) && (
                    <div className="relative w-full h-48 border rounded-lg overflow-hidden bg-muted">
                      <Image
                        src={imagePreview || formData.image}
                        alt="Category preview"
                        fill
                        className="object-cover"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="absolute top-2 right-2 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 shadow-lg shadow-red-500/50 hover:shadow-xl hover:shadow-red-500/60 border-0 transition-all duration-300 hover:scale-110"
                        onClick={() => {
                          setFormData({ ...formData, image: "" })
                          setPendingImageFile(null)
                          setImagePreview("")
                        }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                  
                  <div className="flex gap-2">
                    <input
                      ref={imageInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageSelect(e, 'image')}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => imageInputRef.current?.click()}
                      disabled={uploadingImage}
                      className="flex-1 border-2 border-yellow-300 dark:border-yellow-700 text-yellow-700 dark:text-yellow-300 bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-950/50 dark:to-amber-950/50 hover:from-yellow-100 hover:to-amber-100 dark:hover:from-yellow-900/50 dark:hover:to-amber-900/50 hover:border-yellow-400 dark:hover:border-yellow-600 hover:shadow-md transition-all duration-300 font-semibold"
                    >
                      {uploadingImage ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Téléchargement...
                        </>
                      ) : (
                        <>
                          <Upload className="h-4 w-4 mr-2" />
                          {pendingImageFile ? "Changer l'image" : "Télécharger une image"}
                        </>
                      )}
                    </Button>
                  </div>
                  
                  {!pendingImageFile && (
                    <div className="space-y-2">
                      <Label htmlFor="imageUrl" className="text-sm text-muted-foreground">Ou entrez une URL</Label>
                      <Input
                        id="imageUrl"
                        value={formData.image}
                        onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                        placeholder="https://example.com/image.jpg"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Icon Upload Section */}
              <div className="space-y-2">
                <Label>Icône de la catégorie (optionnel)</Label>
                <div className="space-y-3">
                  {(iconPreview || formData.icon) && (
                    <div className="relative w-24 h-24 border rounded-lg overflow-hidden bg-muted mx-auto">
                      <Image
                        src={iconPreview || formData.icon}
                        alt="Icon preview"
                        fill
                        className="object-contain p-2"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="absolute top-1 right-1 h-6 w-6 p-0 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 shadow-lg shadow-red-500/50 hover:shadow-xl hover:shadow-red-500/60 border-0 transition-all duration-300 hover:scale-110"
                        onClick={() => {
                          setFormData({ ...formData, icon: "" })
                          setPendingIconFile(null)
                          setIconPreview("")
                        }}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                  
                  <div className="flex gap-2">
                    <input
                      ref={iconInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageSelect(e, 'icon')}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => iconInputRef.current?.click()}
                      disabled={uploadingIcon}
                      className="flex-1 border-2 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300 bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-950/50 dark:to-yellow-950/50 hover:from-amber-100 hover:to-yellow-100 dark:hover:from-amber-900/50 dark:hover:to-yellow-900/50 hover:border-amber-400 dark:hover:border-amber-600 hover:shadow-md transition-all duration-300 font-semibold"
                    >
                      {uploadingIcon ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Téléchargement...
                        </>
                      ) : (
                        <>
                          <ImageIcon className="h-4 w-4 mr-2" />
                          {pendingIconFile ? "Changer l'icône" : "Télécharger une icône"}
                        </>
                      )}
                    </Button>
                  </div>
                  
                  {!pendingIconFile && (
                    <div className="space-y-2">
                      <Label htmlFor="iconUrl" className="text-sm text-muted-foreground">Ou entrez une URL</Label>
                      <Input
                        id="iconUrl"
                        value={formData.icon}
                        onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                        placeholder="https://example.com/icon.svg"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="active">Catégorie active</Label>
                <Switch
                  id="active"
                  checked={formData.active}
                  onCheckedChange={(checked) => setFormData({ ...formData, active: checked })}
                />
              </div>

              <DialogFooter>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsDialogOpen(false)}
                  className="border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all duration-300"
                >
                  Annuler
                </Button>
                <Button 
                  type="submit" 
                  disabled={loading}
                  className="bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-500 hover:to-amber-600 text-slate-900 shadow-lg shadow-yellow-500/30 hover:shadow-xl hover:shadow-yellow-500/40 transition-all duration-300 font-semibold"
                >
                  {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {editingCategory ? "Mettre à jour" : "Ajouter"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      {/* Loading State */}
      {loading && categories.length === 0 && (
        <Card className="border-yellow-100 dark:border-yellow-800 bg-gradient-to-br from-yellow-50/30 to-amber-50/30 dark:from-yellow-950/20 dark:to-amber-950/20">
          <CardContent className="flex flex-col items-center justify-center py-16 gap-4">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-amber-500 rounded-full blur-xl opacity-30 animate-pulse"></div>
              <Loader2 className="relative h-12 w-12 animate-spin text-yellow-600 dark:text-yellow-400" />
            </div>
            <p className="text-muted-foreground font-medium">Chargement des catégories...</p>
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      {!loading && categories.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="overflow-hidden border-yellow-100 hover:border-yellow-300 transition-all hover:shadow-lg group">
            <div className="h-1 bg-gradient-to-r from-yellow-400 to-amber-500" />
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">Total Catégories</p>
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-yellow-600 to-amber-600 bg-clip-text text-transparent">
                    {categories.length}
                  </h3>
                </div>
                <div className="p-2 rounded-lg bg-gradient-to-br from-yellow-400 to-amber-500 shadow-md group-hover:shadow-lg group-hover:scale-110 transition-all">
                  <FolderOpen className="h-4 w-4 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="overflow-hidden border-green-100 hover:border-green-300 transition-all hover:shadow-lg group">
            <div className="h-1 bg-gradient-to-r from-green-500 to-emerald-600" />
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">Catégories Actives</p>
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                    {categories.filter((c) => c.active).length}
                  </h3>
                </div>
                <div className="p-2 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 shadow-md group-hover:shadow-lg group-hover:scale-110 transition-all">
                  <CheckCircle className="h-4 w-4 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Categories Grid */}
      {!loading && categories.length > 0 && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Card 
              key={category.id} 
              className="group overflow-hidden border-yellow-100 dark:border-yellow-800/30 hover:border-yellow-300 dark:hover:border-yellow-600/50 transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 bg-gradient-to-br from-white via-yellow-50/20 to-amber-50/30 dark:from-slate-900 dark:via-yellow-950/20 dark:to-amber-950/30"
            >
              {/* Gradient top border */}
              <div className="h-1.5 bg-gradient-to-r from-yellow-400 via-amber-400 to-yellow-500 shadow-lg shadow-yellow-500/50" />
              
              {/* Category Image */}
              <div className="relative h-52 bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-yellow-950/30 dark:to-amber-950/30 overflow-hidden">
                <Image 
                  src={category.image || "/placeholder.svg"} 
                  alt={category.name} 
                  fill 
                  className="object-cover transition-all duration-500 group-hover:scale-110 group-hover:rotate-1" 
                />
                {/* Overlay gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-yellow-900/40 via-amber-900/10 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-300" />
                
                {/* Icon */}
                {category.icon && (
                  <div className="absolute top-3 left-3 bg-gradient-to-br from-white to-yellow-50 dark:from-gray-800 dark:to-yellow-900/50 backdrop-blur-md rounded-full p-3 shadow-xl border-2 border-yellow-200 dark:border-yellow-700 group-hover:scale-110 group-hover:rotate-12 transition-all duration-300">
                    <Image src={category.icon} alt={`${category.name} icon`} width={24} height={24} className="object-contain" />
                  </div>
                )}
                
                {/* Status Badge on Image */}
                <div className="absolute top-3 right-3">
                  <Badge
                    className="cursor-pointer shadow-lg backdrop-blur-md border-2 transition-all duration-300 hover:scale-110 font-bold px-3 py-1"
                    variant={category.active ? "default" : "secondary"}
                    onClick={() => handleToggleStatus(category.id)}
                  >
                    {category.active ? (
                      <span className="flex items-center gap-1.5">
                        <CheckCircle className="h-3.5 w-3.5" />
                        Actif
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5">
                        <AlertCircle className="h-3.5 w-3.5" />
                        Inactif
                      </span>
                    )}
                  </Badge>
                </div>
              </div>

              {/* Card Content */}
              <CardHeader className="pb-3 bg-gradient-to-br from-white/80 to-yellow-50/50 dark:from-slate-900/80 dark:to-yellow-950/20">
                <div className="space-y-3">
                  <CardTitle className="text-xl font-serif bg-gradient-to-r from-yellow-700 via-amber-700 to-yellow-600 dark:from-yellow-400 dark:via-amber-400 dark:to-yellow-300 bg-clip-text text-transparent group-hover:from-yellow-600 group-hover:via-amber-600 group-hover:to-yellow-500 transition-all">
                    {category.name}
                  </CardTitle>
                  <CardDescription className="text-sm text-muted-foreground line-clamp-2 min-h-[40px]">
                    {category.description || "Aucune description"}
                  </CardDescription>
                  
                  {/* Product count with icon */}
                  {category.productCount !== undefined && (
                    <div className="flex items-center gap-1.5 text-sm font-medium">
                      <div className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-yellow-100 via-amber-100 to-yellow-50 dark:from-yellow-900/40 dark:via-amber-900/40 dark:to-yellow-900/30 rounded-lg border-2 border-yellow-200/70 dark:border-yellow-700/50 shadow-sm group-hover:shadow-md group-hover:border-yellow-300 dark:group-hover:border-yellow-600 transition-all">
                        <FolderOpen className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                        <span className="font-bold text-yellow-700 dark:text-yellow-300">
                          {category.productCount}
                        </span>
                        <span className="text-yellow-600 dark:text-yellow-400">
                          produit{category.productCount !== 1 ? "s" : ""}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </CardHeader>

              {/* Card Actions */}
              <CardFooter className="flex gap-2 pt-0 pb-4 px-6 bg-gradient-to-br from-white/60 to-yellow-50/40 dark:from-slate-900/60 dark:to-yellow-950/20">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 border-2 border-yellow-300 dark:border-yellow-700 text-yellow-700 dark:text-yellow-300 bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-950/50 dark:to-amber-950/50 hover:from-yellow-100 hover:to-amber-100 dark:hover:from-yellow-900/50 dark:hover:to-amber-900/50 hover:border-yellow-400 dark:hover:border-yellow-600 hover:shadow-lg shadow-yellow-200/50 dark:shadow-yellow-900/30 transition-all duration-300 group/edit font-semibold"
                  onClick={() => handleOpenDialog(category)}
                >
                  <Pencil className="h-4 w-4 mr-2 group-hover/edit:rotate-12 transition-transform duration-300" />
                  Modifier
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-2 border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-950/50 dark:to-rose-950/50 hover:from-red-100 hover:to-rose-100 dark:hover:from-red-900/50 dark:hover:to-rose-900/50 hover:border-red-400 dark:hover:border-red-600 hover:shadow-lg shadow-red-200/50 dark:shadow-red-900/30 transition-all duration-300 group/delete font-semibold"
                  onClick={() => {
                    setCategoryToDelete(category.id)
                    setIsDeleteDialogOpen(true)
                  }}
                >
                  <Trash2 className="h-4 w-4 group-hover/delete:scale-110 group-hover/delete:rotate-12 transition-all duration-300" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && categories.length === 0 && (
        <Card className="text-center py-16 border-dashed border-3 border-yellow-300 dark:border-yellow-700 bg-gradient-to-br from-yellow-50 via-amber-50 to-white dark:from-yellow-950/30 dark:via-amber-950/30 dark:to-slate-900 shadow-xl">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center gap-6">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-amber-500 rounded-full blur-xl opacity-40 animate-pulse"></div>
                <div className="relative p-6 bg-gradient-to-br from-yellow-400 via-amber-400 to-yellow-500 rounded-full shadow-2xl shadow-yellow-500/50">
                  <FolderOpen className="h-16 w-16 text-white" />
                </div>
              </div>
              <div>
                <h3 className="text-2xl font-serif font-bold mb-3 bg-gradient-to-r from-yellow-700 via-amber-700 to-yellow-600 dark:from-yellow-400 dark:via-amber-400 dark:to-yellow-300 bg-clip-text text-transparent">
                  Aucune catégorie trouvée
                </h3>
                <p className="text-muted-foreground mb-6 text-lg">
                  Commencez par créer votre première catégorie
                </p>
                <Button 
                  onClick={() => handleOpenDialog()}
                  className="bg-gradient-to-r from-yellow-400 via-amber-400 to-yellow-500 hover:from-yellow-500 hover:via-amber-500 hover:to-yellow-600 text-slate-900 shadow-xl shadow-yellow-500/40 hover:shadow-2xl hover:shadow-yellow-500/50 transition-all duration-300 hover:scale-105 active:scale-95 px-8 py-6 text-lg font-bold"
                  size="lg"
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Créer une catégorie
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="w-[95vw] sm:max-w-[450px] bg-white dark:bg-slate-900 border-2 border-red-200 dark:border-red-800 shadow-2xl p-4 sm:p-6">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-base sm:text-lg text-red-600 dark:text-red-400">
              <AlertCircle className="h-5 w-5" />
              Confirmer la suppression
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs sm:text-sm text-gray-700 dark:text-gray-300">
              Cette action est irréversible. La catégorie sera définitivement supprimée.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex flex-col-reverse sm:flex-row gap-2 pt-2">
            <AlertDialogCancel className="w-full sm:w-auto border-gray-300 dark:border-gray-600 bg-white dark:bg-slate-800">Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="w-full sm:w-auto bg-red-600 text-white hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800"
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
