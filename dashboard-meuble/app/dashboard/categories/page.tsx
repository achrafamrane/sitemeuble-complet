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
  type Category,
} from "@/lib/features/categories/categoriesSlice"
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
import { Plus, Pencil, Trash2, Loader2, FolderOpen, CheckCircle, AlertCircle, Upload, X, ImageIcon } from "lucide-react"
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
    setIsDialogOpen(true)
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'icon') => {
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

    const endpoint = type === 'image' ? '/api/upload/category' : '/api/upload/category/icon'
    
    if (type === 'image') {
      setUploadingImage(true)
    } else {
      setUploadingIcon(true)
    }

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch(`http://localhost:8089${endpoint}`, {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Upload failed')
      }

      const data = await response.json()

      if (type === 'image') {
        setFormData(prev => ({ ...prev, image: data.url }))
        toast({
          title: "Image téléchargée",
          description: "L'image a été téléchargée avec succès",
        })
      } else {
        setFormData(prev => ({ ...prev, icon: data.url }))
        toast({
          title: "Icône téléchargée",
          description: "L'icône a été téléchargée avec succès",
        })
      }
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Échec du téléchargement",
        variant: "destructive",
      })
    } finally {
      if (type === 'image') {
        setUploadingImage(false)
      } else {
        setUploadingIcon(false)
      }
      // Reset input
      if (e.target) {
        e.target.value = ''
      }
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const categoryData = {
      name: formData.name,
      description: formData.description,
      image: formData.image || "/placeholder.svg?height=200&width=200",
      icon: formData.icon || "",
      slug: formData.slug || generateSlug(formData.name),
      active: formData.active,
    }

    try {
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

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-balance">Catégories</h1>
          <p className="text-muted-foreground mt-1">Organisez vos produits par catégories</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()} disabled={loading}>
              <Plus className="h-4 w-4 mr-2" />
              Ajouter une catégorie
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingCategory ? "Modifier la catégorie" : "Ajouter une catégorie"}</DialogTitle>
              <DialogDescription>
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
                  {formData.image && (
                    <div className="relative w-full h-48 border rounded-lg overflow-hidden bg-muted">
                      <Image
                        src={formData.image}
                        alt="Category preview"
                        fill
                        className="object-cover"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="absolute top-2 right-2"
                        onClick={() => setFormData({ ...formData, image: "" })}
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
                      onChange={(e) => handleImageUpload(e, 'image')}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => imageInputRef.current?.click()}
                      disabled={uploadingImage}
                      className="flex-1"
                    >
                      {uploadingImage ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Téléchargement...
                        </>
                      ) : (
                        <>
                          <Upload className="h-4 w-4 mr-2" />
                          Télécharger une image
                        </>
                      )}
                    </Button>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="imageUrl" className="text-sm text-muted-foreground">Ou entrez une URL</Label>
                    <Input
                      id="imageUrl"
                      value={formData.image}
                      onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                      placeholder="https://example.com/image.jpg"
                    />
                  </div>
                </div>
              </div>

              {/* Icon Upload Section */}
              <div className="space-y-2">
                <Label>Icône de la catégorie (optionnel)</Label>
                <div className="space-y-3">
                  {formData.icon && (
                    <div className="relative w-24 h-24 border rounded-lg overflow-hidden bg-muted mx-auto">
                      <Image
                        src={formData.icon}
                        alt="Icon preview"
                        fill
                        className="object-contain p-2"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="absolute top-1 right-1 h-6 w-6 p-0"
                        onClick={() => setFormData({ ...formData, icon: "" })}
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
                      onChange={(e) => handleImageUpload(e, 'icon')}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => iconInputRef.current?.click()}
                      disabled={uploadingIcon}
                      className="flex-1"
                    >
                      {uploadingIcon ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Téléchargement...
                        </>
                      ) : (
                        <>
                          <ImageIcon className="h-4 w-4 mr-2" />
                          Télécharger une icône
                        </>
                      )}
                    </Button>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="iconUrl" className="text-sm text-muted-foreground">Ou entrez une URL</Label>
                    <Input
                      id="iconUrl"
                      value={formData.icon}
                      onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                      placeholder="https://example.com/icon.svg"
                    />
                  </div>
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
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Annuler
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {editingCategory ? "Mettre à jour" : "Ajouter"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Loading State */}
      {loading && categories.length === 0 && (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      )}

      {/* Stats */}
      {!loading && categories.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="overflow-hidden border-cyan-100 hover:border-cyan-300 transition-all hover:shadow-lg group">
            <div className="h-1 bg-gradient-to-r from-cyan-500 to-blue-600" />
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">Total Catégories</p>
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">
                    {categories.length}
                  </h3>
                </div>
                <div className="p-2 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 shadow-md group-hover:shadow-lg group-hover:scale-110 transition-all">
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
            <Card key={category.id} className="overflow-hidden">
              <div className="relative h-48 bg-muted">
                <Image src={category.image || "/placeholder.svg"} alt={category.name} fill className="object-cover" />
                {category.icon && (
                  <div className="absolute top-2 left-2 bg-white dark:bg-gray-800 rounded-full p-2 shadow-md">
                    <Image src={category.icon} alt={`${category.name} icon`} width={24} height={24} className="object-contain" />
                  </div>
                )}
              </div>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-xl">{category.name}</CardTitle>
                    <CardDescription className="mt-1 text-xs text-muted-foreground/70 line-clamp-2">{category.description}</CardDescription>
                    {category.productCount !== undefined && (
                      <p className="text-sm text-muted-foreground mt-2">
                        {category.productCount} produit{category.productCount !== 1 ? "s" : ""}
                      </p>
                    )}
                  </div>
                  <Badge
                    className="cursor-pointer"
                    variant={category.active ? "default" : "secondary"}
                    onClick={() => handleToggleStatus(category.id)}
                  >
                    {category.active ? "Actif" : "Inactif"}
                  </Badge>
                </div>
              </CardHeader>
              <CardFooter className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 bg-transparent"
                  onClick={() => handleOpenDialog(category)}
                >
                  <Pencil className="h-4 w-4 mr-2" />
                  Modifier
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setCategoryToDelete(category.id)
                    setIsDeleteDialogOpen(true)
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && categories.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Aucune catégorie trouvée</p>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="bg-white dark:bg-slate-900 border-2 border-red-200 dark:border-red-800 shadow-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <AlertCircle className="h-5 w-5" />
              Confirmer la suppression
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base text-gray-700 dark:text-gray-300">
              Cette action est irréversible. La catégorie sera définitivement supprimée.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-gray-300 dark:border-gray-600 bg-white dark:bg-slate-800">Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 text-white hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800"
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
