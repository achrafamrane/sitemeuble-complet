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
        type: promotion.type as any,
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
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-balance">Promotions</h1>
          <p className="text-muted-foreground text-xs sm:text-sm mt-0.5">Gérez vos offres promotionnelles</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <Button variant="outline" size="sm" onClick={handleRefresh} disabled={loading} className="flex-1 sm:flex-initial h-9 text-xs sm:text-sm">
            <RefreshCw className={`h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2 ${loading ? "animate-spin" : ""}`} />
            Actualiser
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenDialog()} className="flex-1 sm:flex-initial h-9 text-xs sm:text-sm">
                <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
                Créer une promotion
              </Button>
            </DialogTrigger>
            <DialogContent className="w-[95vw] sm:max-w-2xl max-h-[90vh] overflow-y-auto p-4 sm:p-6">
              <DialogHeader>
                <DialogTitle className="text-lg sm:text-xl font-bold">
                  {editingPromotion ? "Modifier la promotion" : "Créer une promotion"}
                </DialogTitle>
                <DialogDescription className="text-xs sm:text-sm">
                  {editingPromotion ? "Modifiez les informations de la promotion" : "Créez une nouvelle promotion"}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4 pt-2">
                <div className="space-y-1.5 sm:space-y-2">
                  <Label htmlFor="title" className="text-xs sm:text-sm">Titre de la promotion *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                    className="h-9 text-xs sm:text-sm"
                  />
                </div>

                <div className="space-y-1.5 sm:space-y-2">
                  <Label htmlFor="description" className="text-xs sm:text-sm">Description *</Label>
                  <Input
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    required
                    className="h-9 text-xs sm:text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div className="space-y-1.5 sm:space-y-2">
                    <Label htmlFor="code" className="text-xs sm:text-sm">Code promo *</Label>
                    <Input
                      id="code"
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                      required
                      className="h-9 text-xs sm:text-sm uppercase font-mono"
                    />
                  </div>
                  <div className="space-y-1.5 sm:space-y-2">
                    <Label htmlFor="type" className="text-xs sm:text-sm">Type *</Label>
                    <Select value={formData.type} onValueChange={(value: any) => setFormData({ ...formData, type: value })}>
                      <SelectTrigger className="h-9 text-xs sm:text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PERCENTAGE">Pourcentage (%)</SelectItem>
                        <SelectItem value="FIXED_AMOUNT">Montant fixe (DA)</SelectItem>
                        <SelectItem value="FREE_SHIPPING">Livraison gratuite</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div className="space-y-1.5 sm:space-y-2">
                    <Label htmlFor="discount" className="text-xs sm:text-sm">Réduction *</Label>
                    <Input
                      id="discount"
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.discount}
                      onChange={(e) => setFormData({ ...formData, discount: e.target.value })}
                      required
                      className="h-9 text-xs sm:text-sm"
                    />
                  </div>
                  <div className="space-y-1.5 sm:space-y-2">
                    <Label htmlFor="minOrderAmount" className="text-xs sm:text-sm">Montant minimum</Label>
                    <Input
                      id="minOrderAmount"
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.minOrderAmount}
                      onChange={(e) => setFormData({ ...formData, minOrderAmount: e.target.value })}
                      className="h-9 text-xs sm:text-sm"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div className="space-y-1.5 sm:space-y-2">
                  <Label htmlFor="scope" className="text-xs sm:text-sm">Portée *</Label>
                  <Select value={formData.scope} onValueChange={(value: any) => {
                    setFormData({ ...formData, scope: value })
                    setSelectedCategoryId("")
                    setSelectedProductId("")
                    setSelectedPackId("")
                  }}>
                    <SelectTrigger className="h-9 text-xs sm:text-sm">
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
                  <div className="space-y-1.5 sm:space-y-2">
                    <Label htmlFor="categoryId" className="text-xs sm:text-sm">Sélectionner une catégorie *</Label>
                    <Select value={selectedCategoryId} onValueChange={setSelectedCategoryId}>
                      <SelectTrigger className="h-9 text-xs sm:text-sm">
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
                  <div className="space-y-1.5 sm:space-y-2">
                    <Label htmlFor="productId" className="text-xs sm:text-sm">Sélectionner un produit *</Label>
                    <Select value={selectedProductId} onValueChange={setSelectedProductId}>
                      <SelectTrigger className="h-9 text-xs sm:text-sm">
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
                  <div className="space-y-1.5 sm:space-y-2">
                    <Label htmlFor="packId" className="text-xs sm:text-sm">Sélectionner un pack (optionnel)</Label>
                    <Select value={selectedPackId} onValueChange={setSelectedPackId}>
                      <SelectTrigger className="h-9 text-xs sm:text-sm">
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div className="space-y-1.5 sm:space-y-2">
                    <Label htmlFor="validFrom" className="text-xs sm:text-sm">Date de début *</Label>
                    <Input
                      id="validFrom"
                      type="date"
                      value={formData.validFrom}
                      onChange={(e) => setFormData({ ...formData, validFrom: e.target.value })}
                      required
                      className="h-9 text-xs sm:text-sm"
                    />
                  </div>
                  <div className="space-y-1.5 sm:space-y-2">
                    <Label htmlFor="validUntil" className="text-xs sm:text-sm">Date de fin *</Label>
                    <Input
                      id="validUntil"
                      type="date"
                      value={formData.validUntil}
                      onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })}
                      required
                      className="h-9 text-xs sm:text-sm"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <Label htmlFor="isActive" className="text-xs sm:text-sm cursor-pointer">Promotion active</Label>
                  <Switch
                    id="isActive"
                    checked={formData.isActive}
                    onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                  />
                </div>

                <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2 pt-2 sm:pt-4">
                  <Button type="button" variant="outline" className="w-full sm:w-auto" onClick={() => setIsDialogOpen(false)}>
                    Annuler
                  </Button>
                  <Button type="submit" className="w-full sm:w-auto" disabled={loading}>
                    {loading ? "..." : editingPromotion ? "Mettre à jour" : "Créer"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
        <Card className="overflow-hidden border-pink-100 dark:border-pink-900/50 hover:border-pink-300 transition-all hover:shadow-md group">
          <div className="h-1 bg-gradient-to-r from-pink-500 to-rose-600" />
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] sm:text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Total</p>
                <h3 className="text-lg sm:text-2xl font-bold bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent">
                  {promotions.length}
                </h3>
              </div>
              <div className="p-1.5 sm:p-2 rounded-lg bg-gradient-to-br from-pink-500 to-rose-600 shadow-sm group-hover:scale-105 transition-all">
                <Tag className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="overflow-hidden border-green-100 dark:border-green-900/50 hover:border-green-300 transition-all hover:shadow-md group">
          <div className="h-1 bg-gradient-to-r from-green-500 to-emerald-600" />
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] sm:text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Actives</p>
                <h3 className="text-lg sm:text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                  {activePromotions}
                </h3>
              </div>
              <div className="p-1.5 sm:p-2 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 shadow-sm group-hover:scale-105 transition-all">
                <CheckCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Promotions Grid */}
      <div className="grid gap-3 sm:gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {loading && promotions.length === 0 ? (
          <p className="col-span-full text-center text-muted-foreground py-8 text-sm">Chargement...</p>
        ) : promotions.length === 0 ? (
          <p className="col-span-full text-center text-muted-foreground py-8 text-sm">Aucune promotion trouvée</p>
        ) : (
          promotions.map((promotion) => (
            <Card key={promotion.id} className="relative overflow-hidden flex flex-col justify-between border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
              <div>
                <div className="p-4 pb-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 text-slate-900 dark:text-slate-100 font-bold text-base sm:text-lg">
                        <Tag className="h-4 w-4 text-primary flex-shrink-0" />
                        <span className="truncate">{promotion.title}</span>
                      </div>
                      <p className="mt-1 text-xs font-mono font-semibold text-primary/80 bg-primary/10 inline-block px-2 py-0.5 rounded">
                        {promotion.code}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {promotion.description}
                      </p>
                    </div>

                    {/* Circular Discount Badge */}
                    <div className="bg-primary text-primary-foreground rounded-full h-12 w-12 sm:h-14 sm:w-14 flex items-center justify-center flex-shrink-0 shadow-sm">
                      <div className="text-center">
                        <div className="text-base sm:text-lg font-bold leading-none">{promotion.discount}</div>
                        <div className="text-[10px] sm:text-xs font-medium">{promotion.type === 'PERCENTAGE' ? '%' : 'DA'}</div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <span>{new Date(promotion.validFrom).toLocaleDateString("fr-FR")}</span>
                    <span>→</span>
                    <span>{new Date(promotion.validUntil).toLocaleDateString("fr-FR")}</span>
                  </div>
                </div>

                <div className="px-4 pb-3 flex flex-wrap gap-1.5">
                  {promotion.isActive ? (
                    <Badge className="bg-green-600 text-xs">Active</Badge>
                  ) : (
                    <Badge variant="secondary" className="text-xs">Inactive</Badge>
                  )}
                  <Badge variant="outline" className="text-xs">{promotion.type}</Badge>
                  {promotion.minOrderAmount ? (
                    <Badge variant="outline" className="text-xs">Min: {promotion.minOrderAmount} DA</Badge>
                  ) : null}
                </div>
              </div>

              <CardFooter className="p-3 sm:p-4 pt-2 border-t border-slate-100 dark:border-slate-800 flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 h-8 sm:h-9 text-xs sm:text-sm bg-transparent"
                  onClick={() => handleOpenDialog(promotion)}
                >
                  <Pencil className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
                  Modifier
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 sm:h-9 px-2.5 text-xs text-red-600 border-red-200 hover:bg-red-50 dark:hover:bg-red-950"
                  onClick={() => {
                    setPromotionToDelete(String(promotion.id))
                    setIsDeleteDialogOpen(true)
                  }}
                  title="Supprimer"
                >
                  <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </Button>
              </CardFooter>
            </Card>
          ))
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="w-[95vw] sm:max-w-[450px] bg-white dark:bg-slate-900 border-2 border-red-200 dark:border-red-800 shadow-2xl p-4 sm:p-6">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-base sm:text-lg text-red-600 dark:text-red-400">
              <AlertCircle className="h-5 w-5" />
              Confirmer la suppression
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs sm:text-sm text-gray-700 dark:text-gray-300">
              Cette action est irréversible. La promotion sera définitivement supprimée.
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
