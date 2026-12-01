"use client"

import type React from "react"
import { useState, useEffect, useCallback } from "react"
import { useAppSelector, useAppDispatch } from "@/lib/hooks"
import {
  fetchPacks,
  createPack,
  updatePack,
  deletePack,
  togglePackAvailability,
  type Pack,
} from "@/lib/features/packs/packsSlice"
import { fetchProducts } from "@/lib/features/products/productsSlice"
import { fetchCategories } from "@/lib/features/categories/categoriesSlice"
import { getAllDeliveryCompanies, type DeliveryCompanyDTO } from "@/lib/api/deliveries"
import { useCachedData } from "@/hooks/use-cached-data"
import type { PackCreateUpdateDTO } from "@/lib/api/packs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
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
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import { Plus, Pencil, Trash2, Package, AlertCircle, Loader2, RefreshCw, Eye, EyeOff } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function PacksPage() {
  const dispatch = useAppDispatch()
  const { items: packs, loading, error } = useAppSelector((state) => state.packs)
  const { items: products } = useAppSelector((state) => state.products)
  const { items: categories } = useAppSelector((state) => state.categories)
  const { toast } = useToast()

  // Use cached data for delivery companies (cache for 1 hour)
  const { data: deliveryCompanies = [] } = useCachedData<DeliveryCompanyDTO[]>({
    cacheKey: 'delivery-companies',
    fetchFn: getAllDeliveryCompanies,
    cacheDuration: 60 * 60 * 1000, // 1 hour
  })

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [editingPack, setEditingPack] = useState<Pack | null>(null)
  const [packToDelete, setPackToDelete] = useState<number | null>(null)

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    image: "",
    originalPrice: "",
    packPrice: "",
    features: "",
    isAvailable: true,
    validUntil: "",
    deliveryCompanyId: "none",
    productIds: [] as number[],
  })

  // Fetch data on mount - optimized with smaller page size and parallel calls
  useEffect(() => {
    // Parallelize API calls for better performance
    Promise.all([
      dispatch(fetchPacks()),
      dispatch(fetchProducts({ page: 0, size: 100 })), // Reduced from 1000 to 100
      dispatch(fetchCategories())
    ]).catch(() => {})
    // Delivery companies are now loaded via useCachedData hook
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

  const handleOpenDialog = (pack?: Pack) => {
    if (pack) {
      setEditingPack(pack)
      setFormData({
        name: pack.name,
        description: pack.description,
        image: pack.image,
        originalPrice: pack.originalPrice.toString(),
        packPrice: pack.packPrice.toString(),
        features: Array.isArray(pack.features) ? pack.features.join('\n') : (pack.features || ""),
        isAvailable: pack.isAvailable !== undefined ? pack.isAvailable : true,
        validUntil: pack.validUntil || "",
        deliveryCompanyId: pack.deliveryCompanyId?.toString() || "none",
        productIds: pack.productIds || [],
      })
    } else {
      setEditingPack(null)
      setFormData({
        name: "",
        description: "",
        image: "",
        originalPrice: "",
        packPrice: "",
        features: "",
        isAvailable: true,
        validUntil: "",
        deliveryCompanyId: "none",
        productIds: [],
      })
    }
    setIsDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Prepare pack data for backend
    const packData: PackCreateUpdateDTO = {
      name: formData.name,
      description: formData.description,
      // Use a placeholder image if no image is provided
      image: formData.image.trim() || "https://via.placeholder.com/600x400?text=No+Image",
      originalPrice: Number.parseFloat(formData.originalPrice),
      packPrice: Number.parseFloat(formData.packPrice),
      features: formData.features.trim() ? formData.features : undefined,
      isAvailable: formData.isAvailable,
      validUntil: formData.validUntil || undefined,
      deliveryCompanyId: formData.deliveryCompanyId !== "none" ? Number(formData.deliveryCompanyId) : undefined,
    }

    // Prepare product IDs with quantities (default quantity is 1)
    const productIds = formData.productIds.map(id => ({ productId: id, quantity: 1 }))

    try {
      if (editingPack) {
        await dispatch(updatePack({ id: editingPack.id, pack: packData, productIds })).unwrap()
        toast({
          title: "Pack mis à jour",
          description: "Le pack a été mis à jour avec succès.",
        })
      } else {
        await dispatch(createPack({ pack: packData, productIds })).unwrap()
        toast({
          title: "Pack créé",
          description: "Le nouveau pack a été créé avec succès.",
        })
      }
      setIsDialogOpen(false)
      dispatch(fetchPacks()) // Refresh the list
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error || "Une erreur est survenue",
        variant: "destructive",
      })
    }
  }

  const handleDelete = async () => {
    if (packToDelete) {
      try {
        await dispatch(deletePack(packToDelete)).unwrap()
        toast({
          title: "Pack supprimé",
          description: "Le pack a été supprimé avec succès.",
          variant: "destructive",
        })
        setIsDeleteDialogOpen(false)
        setPackToDelete(null)
      } catch (error: any) {
        toast({
          title: "Erreur",
          description: error || "Impossible de supprimer le pack",
          variant: "destructive",
        })
      }
    }
  }

  const handleToggleAvailability = async (packId: number) => {
    try {
      await dispatch(togglePackAvailability(packId)).unwrap()
      toast({
        title: "Disponibilité modifiée",
        description: "La disponibilité du pack a été modifiée avec succès.",
      })
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error || "Impossible de modifier la disponibilité",
        variant: "destructive",
      })
    }
  }

  const toggleProduct = (productId: number) => {
    setFormData((prev) => ({
      ...prev,
      productIds: prev.productIds.includes(productId)
        ? prev.productIds.filter((id) => id !== productId)
        : [...prev.productIds, productId],
    }))
  }

  const getPackProducts = (products: string[] | undefined | null) => {
    if (!products || !Array.isArray(products)) {
      return []
    }
    return products
  }

  const calculateSavings = (originalPrice: number, packPrice: number) => {
    return originalPrice - packPrice
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-balance">Packs</h1>
          <p className="text-muted-foreground mt-1">Créez des offres groupées de produits</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => dispatch(fetchPacks())} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Actualiser
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenDialog()}>
                <Plus className="h-4 w-4 mr-2" />
                Créer un pack
              </Button>
            </DialogTrigger>
            <DialogContent className="w-[95vw] sm:max-w-2xl max-h-[90vh] overflow-y-auto p-4 sm:p-6">
              <DialogHeader>
                <DialogTitle className="text-lg sm:text-xl font-bold">{editingPack ? "Modifier le pack" : "Créer un pack"}</DialogTitle>
                <DialogDescription className="text-xs sm:text-sm">
                  {editingPack ? "Modifiez les informations du pack" : "Créez un nouveau pack de produits"}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div className="space-y-2 col-span-2">
                    <Label htmlFor="name">Nom du pack *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2 col-span-2">
                    <Label htmlFor="description">Description *</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={3}
                      required
                    />
                  </div>

                  <div className="space-y-2 col-span-2">
                    <Label htmlFor="image">URL de l'image</Label>
                    <Input
                      id="image"
                      type="url"
                      value={formData.image}
                      onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                      placeholder="https://example.com/image.jpg"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="deliveryCompany">Entreprise de livraison</Label>
                    <Select
                      value={formData.deliveryCompanyId}
                      onValueChange={(value) => setFormData({ ...formData, deliveryCompanyId: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Aucune" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Aucune</SelectItem>
                        {(deliveryCompanies || []).map((company) => (
                          <SelectItem key={company.id} value={company.id!.toString()}>
                            {company.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="originalPrice">Prix original (DA) *</Label>
                    <Input
                      id="originalPrice"
                      type="number"
                      step="0.01"
                      value={formData.originalPrice}
                      onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="packPrice">Prix du pack (DA) *</Label>
                    <Input
                      id="packPrice"
                      type="number"
                      step="0.01"
                      value={formData.packPrice}
                      onChange={(e) => setFormData({ ...formData, packPrice: e.target.value })}
                      required
                    />
                  </div>

                  {formData.originalPrice && formData.packPrice && (
                    <div className="col-span-2 p-3 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg">
                      <p className="text-sm text-green-800 dark:text-green-200">
                        <strong>Économies:</strong>{" "}
                        {calculateSavings(
                          Number.parseFloat(formData.originalPrice),
                          Number.parseFloat(formData.packPrice)
                        ).toLocaleString()}{" "}
                        DA
                      </p>
                    </div>
                  )}

                  <div className="space-y-2 col-span-2">
                    <Label htmlFor="features">Caractéristiques (une par ligne)</Label>
                    <Textarea
                      id="features"
                      value={formData.features}
                      onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                      rows={4}
                      placeholder="Caractéristique 1&#10;Caractéristique 2&#10;Caractéristique 3"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="validUntil">Valide jusqu'au</Label>
                    <Input
                      id="validUntil"
                      type="datetime-local"
                      value={formData.validUntil}
                      onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })}
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      id="isAvailable"
                      checked={formData.isAvailable}
                      onCheckedChange={(checked) => setFormData({ ...formData, isAvailable: checked })}
                    />
                    <Label htmlFor="isAvailable">Disponible</Label>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Produits inclus *</Label>
                  <div className="border rounded-lg p-4 space-y-3 max-h-60 overflow-y-auto">
                    {!products || products.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        Aucun produit disponible
                      </p>
                    ) : (
                      (products || []).map((product) => (
                        <div key={product.id} className="flex items-center gap-3">
                          <Checkbox
                            id={`product-${product.id}`}
                            checked={formData.productIds.includes(product.id)}
                            onCheckedChange={() => toggleProduct(product.id)}
                          />
                          <Label htmlFor={`product-${product.id}`} className="flex-1 cursor-pointer">
                            <div className="flex items-center justify-between">
                              <span>{product.name}</span>
                              <span className="text-sm text-muted-foreground">{product.price.toLocaleString()} DA</span>
                            </div>
                          </Label>
                        </div>
                      ))
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">{formData.productIds.length} produit(s) sélectionné(s)</p>
                </div>

                <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2 pt-2 sm:pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Annuler
                  </Button>
                  <Button type="submit" disabled={loading}>
                    {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    {editingPack ? "Mettre à jour" : "Créer"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats */}
      <Card className="overflow-hidden border-purple-100 hover:border-purple-300 transition-all hover:shadow-lg group">
        <div className="h-1 bg-gradient-to-r from-purple-500 to-violet-600" />
        <CardContent className="pt-4 pb-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">Total Packs</p>
              <h3 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-violet-600 bg-clip-text text-transparent">
                {packs.length}
              </h3>
            </div>
            <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500 to-violet-600 shadow-md group-hover:shadow-lg group-hover:scale-110 transition-all">
              <Package className="h-4 w-4 text-white" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Loading State */}
      {loading && packs.length === 0 && (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}

      {/* Empty State */}
      {!loading && packs.length === 0 && (
        <Card className="p-12 text-center">
          <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Aucun pack</h3>
          <p className="text-muted-foreground mb-4">Commencez par créer votre premier pack de produits</p>
          <Button onClick={() => handleOpenDialog()}>
            <Plus className="h-4 w-4 mr-2" />
            Créer un pack
          </Button>
        </Card>
      )}

      {/* Packs Grid */}
      {!loading && packs.length > 0 && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {packs.map((pack) => {
            const packProducts = getPackProducts(pack.products)
            const savings = pack.savings || calculateSavings(pack.originalPrice, pack.packPrice)
            return (
              <Card key={pack.id} className="border-none shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] bg-gradient-to-br from-background via-background to-primary/5">
                <CardHeader className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-b border-primary/10">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <CardTitle className="text-xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                          {pack.name}
                        </CardTitle>
                        {pack.isAvailable ? (
                          <Badge variant="outline" className="bg-green-50 border-green-200 text-green-700 dark:bg-green-950 dark:border-green-800 dark:text-green-300">
                            <Eye className="h-3 w-3 mr-1" />
                            Disponible
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="bg-red-50 border-red-200 text-red-700 dark:bg-red-950 dark:border-red-800 dark:text-red-300">
                            <EyeOff className="h-3 w-3 mr-1" />
                            Indisponible
                          </Badge>
                        )}
                      </div>
                      <CardDescription className="mt-1 text-xs text-muted-foreground/70 line-clamp-2">{pack.description}</CardDescription>
                      {/* Product Images Grid */}
                      <div className="mt-2 flex flex-wrap gap-2">
                        {pack.products
                          .map((productNameOrId) =>
                            (products || []).find(
                              (p) => p.id?.toString() === productNameOrId || p.name === productNameOrId
                            )
                          )
                          .filter((product): product is NonNullable<typeof products[number]> => !!product)
                          .map((product, i) => (
                            <img
                              key={product.id || i}
                              src={product.image}
                              alt={product.name}
                              className="w-10 h-10 object-cover rounded border border-muted"
                              title={product.name}
                            />
                          ))}
                        {pack.products.filter((productNameOrId) =>
                          (products || []).find(
                            (p) => p.id?.toString() === productNameOrId || p.name === productNameOrId
                          )
                        ).length === 0 && (
                          <span className="text-xs text-muted-foreground italic">Aucune image de produit</span>
                        )}
                      </div>
                    </div>
                    {/* Remove old image circle and icon here: */}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 pt-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Prix original</p>
                      <p className="text-lg font-bold text-muted-foreground line-through">
                        {pack.originalPrice.toLocaleString()} DA
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Prix du pack</p>
                      <p className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                        {pack.packPrice.toLocaleString()} DA
                      </p>
                    </div>
                  </div>
                  <div className="p-3 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg">
                    <p className="text-sm text-green-800 dark:text-green-200">
                      <strong>Économies:</strong> {savings.toLocaleString()} DA
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-foreground">Produits inclus:</p>
                      <Badge variant="outline" className="font-medium bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/50 dark:to-indigo-950/50 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 shadow-sm">
                        {packProducts.length} produit{packProducts.length > 1 ? 's' : ''}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {packProducts.map((productName, index) => (
                        <Badge 
                          key={index} 
                          variant="outline" 
                          className="text-xs font-medium bg-gradient-to-r from-purple-50 to-violet-50 dark:from-purple-950/50 dark:to-violet-950/50 border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 shadow-sm"
                        >
                          {productName}
                        </Badge>
                      ))}
                      {packProducts.length === 0 && (
                        <p className="text-xs text-muted-foreground italic">Aucun produit</p>
                      )}
                    </div>
                  </div>
                  {pack.deliveryCompany && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Livraison</p>
                      <Badge variant="secondary">{pack.deliveryCompany}</Badge>
                    </div>
                  )}
                </CardContent>
                <CardFooter className="flex gap-2 border-t border-primary/10 bg-gradient-to-b from-transparent to-muted/20 pt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 h-9"
                    onClick={() => handleToggleAvailability(pack.id)}
                  >
                    {pack.isAvailable ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
                    {pack.isAvailable ? "Masquer" : "Afficher"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 h-9 font-semibold border-blue-200 dark:border-blue-800 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 hover:from-blue-100 hover:to-indigo-100 dark:hover:from-blue-900 dark:hover:to-indigo-900 text-blue-700 dark:text-blue-300 transition-all shadow-sm hover:shadow-md"
                    onClick={() => handleOpenDialog(pack)}
                  >
                    <Pencil className="h-4 w-4 mr-2" />
                    Modifier
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-9 w-9 p-0 border-red-200 dark:border-red-800 bg-gradient-to-br from-red-50 to-red-100 dark:from-red-950 dark:to-red-900 hover:from-red-100 hover:to-red-200 dark:hover:from-red-900 dark:hover:to-red-800 text-red-700 dark:text-red-300 transition-all shadow-sm hover:shadow-md"
                    onClick={() => {
                      setPackToDelete(pack.id)
                      setIsDeleteDialogOpen(true)
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>
            )
          })}
        </div>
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
              Cette action est irréversible. Le pack sera définitivement supprimé.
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
