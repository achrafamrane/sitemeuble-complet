"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useAppSelector, useAppDispatch } from "@/lib/hooks"
import {
  fetchPromotions,
  createPromotion,
  updatePromotion,
  deletePromotion,
  togglePromotionStatus,
  type Promotion,
} from "@/lib/features/promotions/promotionsSlice"
import { fetchCategories } from "@/lib/features/categories/categoriesSlice"
import { fetchProducts } from "@/lib/features/products/productsSlice"
import { fetchPacks } from "@/lib/features/packs/packsSlice"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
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
import { Plus, Pencil, Trash2, Tag, RefreshCw, CheckCircle, AlertCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function PromotionsPage() {
  const dispatch = useAppDispatch()
  const { items: promotions, loading, error } = useAppSelector((state) => state.promotions)
  const { items: categories } = useAppSelector((state) => state.categories)
  const { items: products } = useAppSelector((state) => state.products)
  const { items: packs } = useAppSelector((state) => state.packs)
  const { toast } = useToast()

  useEffect(() => {
    // Parallelize API calls for better performance
    Promise.all([
      dispatch(fetchPromotions()),
      dispatch(fetchCategories()),
      dispatch(fetchProducts({ page: 0, size: 100 })), // Reduced from 1000 to 100
      dispatch(fetchPacks())
    ]).catch(() => {})
  }, [dispatch])

  useEffect(() => {
    if (error) {
      toast({
        title: "Erreur",
        description: error,
        variant: "destructive",
      })
    }
  }, [error, toast])

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [editingPromotion, setEditingPromotion] = useState<Promotion | null>(null)
  const [promotionToDelete, setPromotionToDelete] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    code: "",
    discount: "",
    type: "PERCENTAGE" as const,
    scope: "ALL_PRODUCTS" as "ALL_PRODUCTS" | "SPECIFIC_CATEGORIES" | "SPECIFIC_PRODUCTS" | "ALL_PACKS",
    validFrom: "",
    validUntil: "",
    isActive: true,
    minOrderAmount: "",
  })

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("")
  const [selectedProductId, setSelectedProductId] = useState<string>("")
  const [selectedPackId, setSelectedPackId] = useState<string>("")

  const activePromotions = promotions.filter((p) => p.isActive).length

  const handleOpenDialog = (promotion?: Promotion) => {
    if (promotion) {
      setEditingPromotion(promotion)
      setFormData({
        title: promotion.title,
        description: promotion.description,
        code: promotion.code,
        discount: promotion.discount.toString(),
        type: promotion.type,
        scope: promotion.scope,
        validFrom: promotion.validFrom.split('T')[0],
        validUntil: promotion.validUntil.split('T')[0],
        isActive: promotion.isActive,
        minOrderAmount: promotion.minOrderAmount?.toString() || "",
      })
      
      if (promotion.scope === "SPECIFIC_CATEGORIES" && promotion.applicableCategories && promotion.applicableCategories.length > 0) {
        setSelectedCategoryId(promotion.applicableCategories[0].id.toString())
      } else {
        setSelectedCategoryId("")
      }
      
      if (promotion.scope === "SPECIFIC_PRODUCTS" && promotion.applicableProducts && promotion.applicableProducts.length > 0) {
        setSelectedProductId(promotion.applicableProducts[0].id.toString())
      } else {
        setSelectedProductId("")
      }
      
      if (promotion.scope === "ALL_PACKS") {
        setSelectedPackId("")
      } else {
        setSelectedPackId("")
      }
    } else {
      setEditingPromotion(null)
      setFormData({
        title: "",
        description: "",
        code: "",
        discount: "",
        type: "PERCENTAGE",
        scope: "ALL_PRODUCTS",
        validFrom: "",
        validUntil: "",
        isActive: true,
        minOrderAmount: "",
      })
      setSelectedCategoryId("")
      setSelectedProductId("")
      setSelectedPackId("")
    }
    setIsDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const promotionData: any = {
      title: formData.title,
      description: formData.description,
      code: formData.code,
      discount: Number.parseFloat(formData.discount),
      type: formData.type,
      scope: formData.scope,
      validFrom: formData.validFrom ? `${formData.validFrom}T00:00:00` : undefined,
      validUntil: formData.validUntil ? `${formData.validUntil}T23:59:59` : undefined,
      isActive: formData.isActive,
      minOrderAmount: formData.minOrderAmount ? Number.parseFloat(formData.minOrderAmount) : undefined,
      image: "/placeholder.svg",
    }

    if (formData.scope === "SPECIFIC_CATEGORIES" && selectedCategoryId) {
      const category = categories.find(c => c.id === Number(selectedCategoryId))
      if (category) {
        promotionData.applicableCategories = [{ id: category.id, name: category.name, slug: category.slug }]
      }
    }

    if (formData.scope === "SPECIFIC_PRODUCTS" && selectedProductId) {
      const product = products.find(p => p.id === Number(selectedProductId))
      if (product) {
        promotionData.applicableProducts = [{ id: product.id, name: product.name, price: product.price }]
      }
    }

    if (formData.scope === "ALL_PACKS" && selectedPackId) {
      promotionData.applicablePackId = Number(selectedPackId)
    }

    try {
      if (editingPromotion) {
        await dispatch(updatePromotion({ id: editingPromotion.id, promotion: promotionData })).unwrap()
        toast({
          title: "Promotion mise à jour",
          description: "La promotion a été mise à jour avec succès.",
        })
      } else {
        await dispatch(createPromotion(promotionData)).unwrap()
        toast({
          title: "Promotion ajoutée",
          description: "La nouvelle promotion a été ajoutée avec succès.",
        })
      }
      setIsDialogOpen(false)
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error || "Une erreur est survenue.",
        variant: "destructive",
      })
    }
  }

  const handleDelete = async () => {
    if (promotionToDelete) {
      try {
        await dispatch(deletePromotion(Number(promotionToDelete))).unwrap()
        toast({
          title: "Promotion supprimée",
          description: "La promotion a été supprimée avec succès.",
          variant: "destructive",
        })
        setIsDeleteDialogOpen(false)
        setPromotionToDelete(null)
      } catch (error: any) {
        toast({
          title: "Erreur",
          description: error || "Impossible de supprimer la promotion.",
          variant: "destructive",
        })
      }
    }
  }

  const handleRefresh = () => {
    dispatch(fetchPromotions())
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-balance">Promotions</h1>
          <p className="text-muted-foreground mt-1">Gérez vos offres promotionnelles</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleRefresh} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Actualiser
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenDialog()}>
                <Plus className="h-4 w-4 mr-2" />
                Créer une promotion
              </Button>
            </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingPromotion ? "Modifier la promotion" : "Créer une promotion"}</DialogTitle>
              <DialogDescription>
                {editingPromotion ? "Modifiez les informations de la promotion" : "Créez une nouvelle promotion"}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Titre de la promotion *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Input
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="code">Code promo *</Label>
                  <Input
                    id="code"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Type *</Label>
                  <Select value={formData.type} onValueChange={(value: any) => setFormData({ ...formData, type: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PERCENTAGE">Pourcentage</SelectItem>
                      <SelectItem value="FIXED_AMOUNT">Montant fixe</SelectItem>
                      <SelectItem value="FREE_SHIPPING">Livraison gratuite</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="discount">Réduction *</Label>
                  <Input
                    id="discount"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.discount}
                    onChange={(e) => setFormData({ ...formData, discount: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="minOrderAmount">Montant minimum</Label>
                  <Input
                    id="minOrderAmount"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.minOrderAmount}
                    onChange={(e) => setFormData({ ...formData, minOrderAmount: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="scope">Portée *</Label>
                <Select value={formData.scope} onValueChange={(value: any) => {
                  setFormData({ ...formData, scope: value })
                  setSelectedCategoryId("")
                  setSelectedProductId("")
                  setSelectedPackId("")
                }}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL_PRODUCTS">Tous les produits</SelectItem>
                    <SelectItem value="SPECIFIC_CATEGORIES">Catégorie spécifique</SelectItem>
                    <SelectItem value="SPECIFIC_PRODUCTS">Produit spécifique</SelectItem>
                    <SelectItem value="ALL_PACKS">Tous les packs</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {formData.scope === "SPECIFIC_CATEGORIES" && (
                <div className="space-y-2">
                  <Label htmlFor="categoryId">Sélectionner une catégorie *</Label>
                  <Select value={selectedCategoryId} onValueChange={setSelectedCategoryId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choisir une catégorie" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id.toString()}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {formData.scope === "SPECIFIC_PRODUCTS" && (
                <div className="space-y-2">
                  <Label htmlFor="productId">Sélectionner un produit *</Label>
                  <Select value={selectedProductId} onValueChange={setSelectedProductId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choisir un produit" />
                    </SelectTrigger>
                    <SelectContent>
                      {products.map((product) => (
                        <SelectItem key={product.id} value={product.id.toString()}>
                          {product.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {formData.scope === "ALL_PACKS" && (
                <div className="space-y-2">
                  <Label htmlFor="packId">Sélectionner un pack (optionnel)</Label>
                  <Select value={selectedPackId} onValueChange={setSelectedPackId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choisir un pack" />
                    </SelectTrigger>
                    <SelectContent>
                      {packs.map((pack) => (
                        <SelectItem key={pack.id} value={pack.id.toString()}>
                          {pack.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="validFrom">Date de début *</Label>
                  <Input
                    id="validFrom"
                    type="date"
                    value={formData.validFrom}
                    onChange={(e) => setFormData({ ...formData, validFrom: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="validUntil">Date de fin *</Label>
                  <Input
                    id="validUntil"
                    type="date"
                    value={formData.validUntil}
                    onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="isActive">Promotion active</Label>
                <Switch
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Annuler
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? "..." : editingPromotion ? "Mettre à jour" : "Créer"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="overflow-hidden border-pink-100 hover:border-pink-300 transition-all hover:shadow-lg group">
          <div className="h-1 bg-gradient-to-r from-pink-500 to-rose-600" />
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">Total Promotions</p>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent">
                  {promotions.length}
                </h3>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-pink-500 to-rose-600 shadow-md group-hover:shadow-lg group-hover:scale-110 transition-all">
                <Tag className="h-4 w-4 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="overflow-hidden border-green-100 hover:border-green-300 transition-all hover:shadow-lg group">
          <div className="h-1 bg-gradient-to-r from-green-500 to-emerald-600" />
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">Promotions Actives</p>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                  {activePromotions}
                </h3>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 shadow-md group-hover:shadow-lg group-hover:scale-110 transition-all">
                <CheckCircle className="h-4 w-4 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Promotions Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {loading && promotions.length === 0 ? (
          <p className="col-span-full text-center text-muted-foreground py-8">Chargement...</p>
        ) : promotions.length === 0 ? (
          <p className="col-span-full text-center text-muted-foreground py-8">Aucune promotion trouvée</p>
        ) : (
          promotions.map((promotion) => (
            <Card key={promotion.id} className="relative overflow-hidden">
              <div className="absolute top-4 right-4">
                <div className="bg-primary text-primary-foreground rounded-full h-16 w-16 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-2xl font-bold leading-none">{promotion.discount}</div>
                    <div className="text-xs">{promotion.type === 'PERCENTAGE' ? '%' : 'DA'}</div>
                  </div>
                </div>
              </div>
              <CardHeader>
                <div className="flex items-start justify-between pr-20">
                  <div className="flex-1">
                    <CardTitle className="text-xl flex items-center gap-2">
                      <Tag className="h-5 w-5" />
                      {promotion.title}
                    </CardTitle>
                    <CardDescription className="mt-0.5 text-xs font-mono text-muted-foreground/60">{promotion.code}</CardDescription>
                    <CardDescription className="mt-1 text-xs text-muted-foreground/70">
                      {new Date(promotion.validFrom).toLocaleDateString("fr-FR")} - {new Date(promotion.validUntil).toLocaleDateString("fr-FR")}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  {promotion.isActive ? (
                    <Badge className="bg-green-600">Active</Badge>
                  ) : (
                    <Badge variant="secondary">Inactive</Badge>
                  )}
                  <Badge variant="outline">{promotion.type}</Badge>
                </div>
              </CardContent>
              <CardFooter className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 bg-transparent"
                  onClick={() => handleOpenDialog(promotion)}
                >
                  <Pencil className="h-4 w-4 mr-2" />
                  Modifier
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setPromotionToDelete(String(promotion.id))
                    setIsDeleteDialogOpen(true)
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
          ))
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="bg-white dark:bg-slate-900 border-2 border-red-200 dark:border-red-800 shadow-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <AlertCircle className="h-5 w-5" />
              Confirmer la suppression
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base text-gray-700 dark:text-gray-300">
              Cette action est irréversible. La promotion sera définitivement supprimée.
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
