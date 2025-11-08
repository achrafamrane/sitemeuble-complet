"use client"

import type React from "react"
import { useState, useEffect, useCallback, useMemo } from "react"
import { useAppSelector, useAppDispatch } from "@/lib/hooks"
import {
  fetchProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleProductStatus,
  type Product,
} from "@/lib/features/products/productsSlice"
import { fetchCategories } from "@/lib/features/categories/categoriesSlice"
import { getAllDeliveryCompanies, type DeliveryCompanyDTO } from "@/lib/api/deliveries"
import { useCachedData } from "@/hooks/use-cached-data"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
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
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Pencil, Trash2, Search, Download, Loader2, RefreshCw, Upload, X, ImageIcon, Eye, MoreVertical, Copy, Package, CheckCircle2, AlertTriangle, AlertCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { ProductImageUploader, type ProductImageUploaderRef } from "@/components/product-image-uploader"
import { useRef } from "react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export default function ProductsPage() {
  const dispatch = useAppDispatch()
  const { items: products, loading, error, totalElements, totalPages, currentPage, pageSize } = useAppSelector((state) => state.products)
  const { items: categories } = useAppSelector((state) => state.categories)
  const { toast } = useToast()
  const imageUploaderRef = useRef<ProductImageUploaderRef>(null)

  // Use cached data for delivery companies (cache for 1 hour)
  const { data: deliveryCompanies = [] } = useCachedData<DeliveryCompanyDTO[]>({
    cacheKey: 'delivery-companies',
    fetchFn: getAllDeliveryCompanies,
    cacheDuration: 60 * 60 * 1000, // 1 hour
  })

  const [searchQuery, setSearchQuery] = useState("")
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(10)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [productToDelete, setProductToDelete] = useState<number | null>(null)

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    price: "",
    discountPrice: "",
    originalPrice: "",
    image: "",
    inStock: true,
    featured: false,
    rating: "",
    reviewCount: "",
    specifications: "",
    features: "",
    dimensions: "",
    material: "",
    doorsDrawers: "",
    wardrobeType: "",
    additionalOptions: "",
    style: "",
    storage: "",
    idealUse: "",
    conditionPaiement: "APRES_LIVRAISON",
    deliveryCompanyId: "none",
  })
  
  const [uploadedImages, setUploadedImages] = useState<string[]>([])
  const [isUploadingOnClose, setIsUploadingOnClose] = useState(false)
  
  const [createdProductId, setCreatedProductId] = useState<number | null>(null)
  const [activeTab, setActiveTab] = useState<string>("details")

  // Fetch products and categories on mount - optimized with parallelization
  useEffect(() => {
    // Parallelize all API calls for better performance
    Promise.all([
      dispatch(fetchProducts({ page, size })),
      dispatch(fetchCategories())
    ]).catch(() => {})
    // Delivery companies are now loaded via useCachedData hook
  }, [dispatch, page, size])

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

  // Memoize filtered products (currently just returns products, but ready for future filtering)
  const filteredProducts = useMemo(() => {
    // Ensure products is always an array
    const productsArray = products || []
    if (!searchQuery && filterStatus === "all") {
      return productsArray
    }
    return productsArray.filter((product) => {
      const matchesSearch = !searchQuery || 
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesStatus = filterStatus === "all" ||
        (filterStatus === "active" && product.active !== false) ||
        (filterStatus === "inactive" && product.active === false) ||
        (filterStatus === "out_of_stock" && !product.inStock)
      return matchesSearch && matchesStatus
    })
  }, [products, searchQuery, filterStatus])

  // Memoize statistics calculations
  const statistics = useMemo(() => {
    const productsArray = products || []
    const activeProducts = productsArray.filter((p) => p.active !== false && p.inStock).length
    const outOfStock = productsArray.filter((p) => !p.inStock).length
    return {
      total: totalElements || productsArray.length,
      active: activeProducts,
      outOfStock,
    }
  }, [products, totalElements])

  const handleOpenDialog = useCallback((product?: Product) => {
    if (product) {
      setEditingProduct(product)
      setCreatedProductId(product.id)
      setFormData({
        name: product.name,
        description: product.description,
        category: product.category,
        price: product.price.toString(),
        discountPrice: product.discountPrice?.toString() || "",
        originalPrice: product.originalPrice?.toString() || "",
        image: product.image || (product.images && product.images[0]) || "",
        inStock: product.inStock !== undefined ? product.inStock : true,
        featured: product.featured || false,
        rating: product.rating?.toString() || "",
        reviewCount: product.reviewCount?.toString() || "",
        specifications: product.specifications || "",
        features: Array.isArray(product.features) ? product.features.join('\n') : (product.features || ""),
        dimensions: product.dimensions || "",
        material: product.material || "",
        doorsDrawers: product.doorsDrawers || "",
        wardrobeType: product.wardrobeType || "",
        additionalOptions: product.additionalOptions || "",
        style: product.style || "",
        storage: product.storage || "",
        idealUse: product.idealUse || "",
        conditionPaiement: product.conditionPaiement || "APRES_LIVRAISON",
        deliveryCompanyId: product.deliveryCompanyId?.toString() || "none",
      })
      setUploadedImages(product.images || [])
      // Switch to images tab when editing so user can see/manage images immediately
      setActiveTab("images")
    } else {
      setEditingProduct(null)
      setCreatedProductId(null)
      setUploadedImages([])
      setFormData({
        name: "",
        description: "",
        category: "",
        price: "",
        discountPrice: "",
        originalPrice: "",
        image: "",
        inStock: true,
        featured: false,
        rating: "",
        reviewCount: "",
        specifications: "",
        features: "",
        dimensions: "",
        material: "",
        doorsDrawers: "",
        wardrobeType: "",
        additionalOptions: "",
        style: "",
        storage: "",
        idealUse: "",
        conditionPaiement: "APRES_LIVRAISON",
        deliveryCompanyId: "none",
      })
      setActiveTab("details")
    }
    setIsDialogOpen(true)
  }, [])


  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()

    const primaryImageUrl = uploadedImages.length > 0 ? uploadedImages[0] : (formData.image || "/placeholder.svg?height=200&width=200")
    
    const featuresArray = formData.features ? formData.features.split('\n').filter(f => f.trim()) : []

    const productData: any = {
      name: formData.name,
      description: formData.description,
      category: formData.category,
      price: Number.parseFloat(formData.price),
      discountPrice: formData.discountPrice ? Number.parseFloat(formData.discountPrice) : null,
      originalPrice: formData.originalPrice ? Number.parseFloat(formData.originalPrice) : null,
      image: primaryImageUrl,
      images: uploadedImages.length > 0 ? uploadedImages : [primaryImageUrl],
      inStock: formData.inStock,
      featured: formData.featured,
      rating: formData.rating ? Number.parseFloat(formData.rating) : 0,
      reviewCount: formData.reviewCount ? Number.parseInt(formData.reviewCount) : 0,
      specifications: formData.specifications || null,
      features: featuresArray.length > 0 ? featuresArray : null,
      dimensions: formData.dimensions || null,
      material: formData.material || null,
      doorsDrawers: formData.doorsDrawers || null,
      wardrobeType: formData.wardrobeType || null,
      additionalOptions: formData.additionalOptions || null,
      style: formData.style || null,
      storage: formData.storage || null,
      idealUse: formData.idealUse || null,
      conditionPaiement: formData.conditionPaiement,
      deliveryCompanyId: formData.deliveryCompanyId && formData.deliveryCompanyId !== "none" ? parseInt(formData.deliveryCompanyId) : null,
      active: true,
    }

    try {
      if (editingProduct) {
        await dispatch(updateProduct({ id: editingProduct.id, product: productData })).unwrap()
        toast({
          title: "Produit mis à jour",
          description: "Le produit a été mis à jour avec succès.",
        })
        setIsDialogOpen(false)
        setCreatedProductId(null)
        setUploadedImages([])
      } else {
        const result = await dispatch(createProduct(productData)).unwrap()
        setCreatedProductId(result.id || null)
        toast({
          title: "Produit créé",
          description: "Le produit a été créé. Vous pouvez maintenant ajouter des images.",
        })
        setActiveTab("images")
      }
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error || "Une erreur est survenue",
        variant: "destructive",
      })
    }
  }, [formData, uploadedImages, editingProduct, dispatch, toast])


  const handleSaveAndClose = useCallback(async () => {
    // Upload pending images before closing
    if (imageUploaderRef.current?.hasPendingFiles()) {
      setIsUploadingOnClose(true)
      const uploaded = await imageUploaderRef.current.uploadPendingFiles()
      setIsUploadingOnClose(false)
      
      if (!uploaded) {
        // Upload failed, don't close
        return
      }
    }

    // Clean up and close
    setIsDialogOpen(false)
    setCreatedProductId(null)
    setUploadedImages([])
    setActiveTab("details")
    dispatch(fetchProducts({ page, size }))
  }, [dispatch, page, size])

  const handleDelete = useCallback(async () => {
    if (productToDelete) {
      try {
        await dispatch(deleteProduct(productToDelete)).unwrap()
        toast({
          title: "Produit supprimé",
          description: "Le produit a été supprimé avec succès.",
        })
        setIsDeleteDialogOpen(false)
        setProductToDelete(null)
      } catch (error: any) {
        toast({
          title: "Erreur",
          description: error || "Impossible de supprimer le produit",
          variant: "destructive",
        })
      }
    }
  }, [productToDelete, dispatch, toast])

  const handleToggleStatus = useCallback(async (id: number) => {
    try {
      await dispatch(toggleProductStatus(id)).unwrap()
      toast({
        title: "Statut mis à jour",
        description: "Le statut du produit a été modifié.",
      })
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error || "Impossible de modifier le statut",
        variant: "destructive",
      })
    }
  }, [dispatch, toast])

  const handleRefresh = useCallback(() => {
    dispatch(fetchProducts({ page, size }))
    toast({
      title: "Actualisation",
      description: "Les données ont été actualisées.",
    })
  }, [dispatch, page, size, toast])

  const handlePageChange = useCallback((newPage: number) => {
    setPage(newPage)
  }, [])

  const handlePageSizeChange = useCallback((newSize: number) => {
    setSize(newSize)
    setPage(0)
  }, [])

  const exportToCSV = useCallback(() => {
    const headers = ["ID", "Nom", "Catégorie", "Prix", "Prix Remise", "Prix Original", "Note", "Avis", "Matériau", "Dimensions", "Style", "Paiement", "Livraison", "Vedette", "En Stock", "Actif"]
    const rows = (products || []).map((p) => [
      p.id,
      p.name,
      p.category,
      p.price,
      p.discountPrice || "",
      p.originalPrice || "",
      p.rating || "",
      p.reviewCount || 0,
      p.material || "",
      p.dimensions || "",
      p.style || "",
      p.conditionPaiement || "",
      p.deliveryCompany || "",
      p.featured ? "Oui" : "Non",
      p.inStock ? "Oui" : "Non",
      p.active !== false ? "Oui" : "Non"
    ])
    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n")
    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "produits.csv"
    a.click()
    toast({
      title: "Export réussi",
      description: "Les produits ont été exportés en CSV.",
    })
  }, [products, toast])

  const getStatusBadge = useCallback((product: Product) => {
    if (!product.inStock) {
      return <Badge variant="destructive" className="font-bold shadow-md px-3 py-1 bg-gradient-to-r from-red-600 to-rose-600">Rupture</Badge>
    }
    if (product.active === false) {
      return <Badge variant="secondary" className="font-bold shadow-md px-3 py-1 bg-gradient-to-r from-slate-500 to-slate-600 text-white">Inactif</Badge>
    }
    return <Badge className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 font-bold shadow-md px-3 py-1">Actif</Badge>
  }, [])

  const handleDuplicateProduct = useCallback((product: Product) => {
    const { id, ...productWithoutId } = product
    const duplicatedProduct = {
      ...productWithoutId,
      name: `${product.name} (Copie)`,
    }
    handleOpenDialog()
    setFormData({
      name: duplicatedProduct.name,
      description: duplicatedProduct.description,
      category: duplicatedProduct.category,
      price: duplicatedProduct.price.toString(),
      discountPrice: duplicatedProduct.discountPrice?.toString() || "",
      originalPrice: duplicatedProduct.originalPrice?.toString() || "",
      image: duplicatedProduct.image || (duplicatedProduct.images && duplicatedProduct.images[0]) || "",
      inStock: duplicatedProduct.inStock !== undefined ? duplicatedProduct.inStock : true,
      featured: duplicatedProduct.featured || false,
      rating: duplicatedProduct.rating?.toString() || "",
      reviewCount: duplicatedProduct.reviewCount?.toString() || "",
      specifications: duplicatedProduct.specifications || "",
      features: Array.isArray(duplicatedProduct.features) ? duplicatedProduct.features.join('\n') : (duplicatedProduct.features || ""),
      dimensions: duplicatedProduct.dimensions || "",
      material: duplicatedProduct.material || "",
      doorsDrawers: duplicatedProduct.doorsDrawers || "",
      wardrobeType: duplicatedProduct.wardrobeType || "",
      additionalOptions: duplicatedProduct.additionalOptions || "",
      style: duplicatedProduct.style || "",
      storage: duplicatedProduct.storage || "",
      idealUse: duplicatedProduct.idealUse || "",
      conditionPaiement: duplicatedProduct.conditionPaiement || "APRES_LIVRAISON",
      deliveryCompanyId: duplicatedProduct.deliveryCompanyId?.toString() || "none",
    })
    toast({
      title: "Produit dupliqué",
      description: "Modifiez les détails et créez le nouveau produit",
    })
  }, [toast])

  return (
    <TooltipProvider>
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-balance">Produits</h1>
          <p className="text-muted-foreground mt-1">Gérez votre catalogue de produits</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleRefresh} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Actualiser
          </Button>
          <Button variant="outline" onClick={exportToCSV}>
            <Download className="h-4 w-4 mr-2" />
            Exporter CSV
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenDialog()} disabled={loading}>
                <Plus className="h-4 w-4 mr-2" />
                Ajouter un produit
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingProduct ? "Modifier le produit" : "Ajouter un produit"}</DialogTitle>
                <DialogDescription>
                  {editingProduct
                    ? "Modifiez les informations du produit"
                    : "Ajoutez un nouveau produit à votre catalogue"}
                </DialogDescription>
              </DialogHeader>

              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="details">Détails du produit</TabsTrigger>
                  <TabsTrigger value="images" disabled={!createdProductId && !editingProduct}>
                    Images {uploadedImages.length > 0 && `(${uploadedImages.length})`}
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="details" className="space-y-4 mt-4">
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="name">Nom du produit *</Label>
                        <Input id="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="category">Catégorie *</Label>
                        <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                          <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                          <SelectContent>{(categories || []).map((cat) => (<SelectItem key={cat.id} value={cat.slug}>{cat.name}</SelectItem>))}</SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description">Description *</Label>
                      <Textarea id="description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={3} required />
                    </div>

                    <div className="grid gap-4 md:grid-cols-3">
                      <div className="space-y-2">
                        <Label htmlFor="price">Prix (DA) *</Label>
                        <Input id="price" type="number" step="0.01" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="discountPrice">Prix remise (DA)</Label>
                        <Input id="discountPrice" type="number" step="0.01" value={formData.discountPrice} onChange={(e) => setFormData({ ...formData, discountPrice: e.target.value })} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="originalPrice">Prix original (DA)</Label>
                        <Input id="originalPrice" type="number" step="0.01" value={formData.originalPrice} onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })} />
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-3">
                      <div className="space-y-2">
                        <Label htmlFor="dimensions">Dimensions</Label>
                        <Input id="dimensions" value={formData.dimensions} onChange={(e) => setFormData({ ...formData, dimensions: e.target.value })} placeholder="L x P x H" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="material">Matériau</Label>
                        <Input id="material" value={formData.material} onChange={(e) => setFormData({ ...formData, material: e.target.value })} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="style">Style</Label>
                        <Input id="style" value={formData.style} onChange={(e) => setFormData({ ...formData, style: e.target.value })} />
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="doorsDrawers">Portes/Tiroirs</Label>
                        <Input id="doorsDrawers" value={formData.doorsDrawers} onChange={(e) => setFormData({ ...formData, doorsDrawers: e.target.value })} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="wardrobeType">Type d'armoire</Label>
                        <Input id="wardrobeType" value={formData.wardrobeType} onChange={(e) => setFormData({ ...formData, wardrobeType: e.target.value })} />
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="storage">Rangement</Label>
                        <Input id="storage" value={formData.storage} onChange={(e) => setFormData({ ...formData, storage: e.target.value })} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="idealUse">Usage idéal</Label>
                        <Input id="idealUse" value={formData.idealUse} onChange={(e) => setFormData({ ...formData, idealUse: e.target.value })} />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="additionalOptions">Options supplémentaires</Label>
                      <Input id="additionalOptions" value={formData.additionalOptions} onChange={(e) => setFormData({ ...formData, additionalOptions: e.target.value })} />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="specifications">Spécifications</Label>
                      <Textarea id="specifications" value={formData.specifications} onChange={(e) => setFormData({ ...formData, specifications: e.target.value })} rows={2} />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="features">Caractéristiques (une par ligne)</Label>
                      <Textarea id="features" value={formData.features} onChange={(e) => setFormData({ ...formData, features: e.target.value })} rows={3} placeholder="Caractéristique 1&#10;Caractéristique 2&#10;Caractéristique 3" />
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="rating">Note (0-5)</Label>
                        <Input id="rating" type="number" step="0.1" min="0" max="5" value={formData.rating} onChange={(e) => setFormData({ ...formData, rating: e.target.value })} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="reviewCount">Nombre d'avis</Label>
                        <Input id="reviewCount" type="number" min="0" value={formData.reviewCount} onChange={(e) => setFormData({ ...formData, reviewCount: e.target.value })} />
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="conditionPaiement">Condition de paiement *</Label>
                        <Select value={formData.conditionPaiement} onValueChange={(value) => setFormData({ ...formData, conditionPaiement: value })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="APRES_LIVRAISON">Paiement après livraison</SelectItem>
                            <SelectItem value="SUR_COMMANDE">Paiement sur commande</SelectItem>
                            <SelectItem value="AVANT_LIVRAISON">Paiement avant livraison</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="deliveryCompany">Entreprise de livraison</Label>
                        <Select value={formData.deliveryCompanyId} onValueChange={(value) => setFormData({ ...formData, deliveryCompanyId: value })}>
                          <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">Aucune</SelectItem>
                            {(deliveryCompanies || []).map((company) => (<SelectItem key={company.id} value={company.id!.toString()}>{company.name}</SelectItem>))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id="inStock"
                          checked={formData.inStock}
                          onChange={(e) => setFormData({ ...formData, inStock: e.target.checked })}
                          className="h-4 w-4"
                        />
                        <Label htmlFor="inStock">En stock</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id="featured"
                          checked={formData.featured}
                          onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                          className="h-4 w-4"
                        />
                        <Label htmlFor="featured">Produit en vedette</Label>
                      </div>
                    </div>

                    <DialogFooter>
                      <Button type="button" variant="outline" onClick={() => { if (createdProductId) { handleSaveAndClose() } else { setIsDialogOpen(false) } }}>
                        {createdProductId ? "Terminer" : "Annuler"}
                      </Button>
                      <Button type="submit" disabled={loading}>
                        {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                        {editingProduct ? "Mettre à jour" : "Créer et continuer"}
                      </Button>
                    </DialogFooter>
                  </form>
                </TabsContent>

                <TabsContent value="images" className="space-y-4 mt-4">
                  {!createdProductId && !editingProduct && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                      <p className="text-sm text-yellow-800">
                        ⚠️ Veuillez d'abord créer le produit dans l'onglet "Détails" avant d'ajouter des images.
                      </p>
                    </div>
                  )}
                  
                  <ProductImageUploader 
                    ref={imageUploaderRef}
                    productId={createdProductId || editingProduct?.id || null} 
                    onImagesChange={(images) => {
                      // Update uploaded images count for the tab
                      setUploadedImages(images.map(img => img.imageUrl))
                    }}
                  />
                  
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setActiveTab("details")} disabled={isUploadingOnClose}>
                      Retour aux détails
                    </Button>
                    <Button type="button" onClick={handleSaveAndClose} disabled={isUploadingOnClose}>
                      {isUploadingOnClose ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Upload en cours...
                        </>
                      ) : (
                        'Terminer'
                      )}
                    </Button>
                  </DialogFooter>
                </TabsContent>
              </Tabs>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Loading State */}
      {loading && products.length === 0 && (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      )}

      {/* Stats Cards */}
      {!loading && products.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="overflow-hidden border-blue-100 hover:border-blue-300 transition-all hover:shadow-lg group">
            <div className="h-1 bg-gradient-to-r from-blue-500 to-indigo-600" />
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">Total Produits</p>
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    {statistics.total}
                  </h3>
                </div>
                <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 shadow-md group-hover:shadow-lg group-hover:scale-110 transition-all">
                  <Package className="h-4 w-4 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="overflow-hidden border-green-100 hover:border-green-300 transition-all hover:shadow-lg group">
            <div className="h-1 bg-gradient-to-r from-green-500 to-emerald-600" />
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">Produits Actifs</p>
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                    {statistics.active}
                  </h3>
                </div>
                <div className="p-2 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 shadow-md group-hover:shadow-lg group-hover:scale-110 transition-all">
                  <CheckCircle2 className="h-4 w-4 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="overflow-hidden border-orange-100 hover:border-orange-300 transition-all hover:shadow-lg group">
            <div className="h-1 bg-gradient-to-r from-orange-500 to-red-600" />
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">Rupture de Stock</p>
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                    {statistics.outOfStock}
                  </h3>
                </div>
                <div className="p-2 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 shadow-md group-hover:shadow-lg group-hover:scale-110 transition-all">
                  <AlertTriangle className="h-4 w-4 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Products Table */}
      <Card className="border-none shadow-xl bg-gradient-to-br from-background via-background to-primary/5">
        <CardHeader className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-b border-primary/10 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Liste des produits
              </CardTitle>
              <CardDescription className="mt-1 text-xs text-muted-foreground/70">
                Gérez vos produits avec pagination
              </CardDescription>
              </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-primary/5 rounded-full border border-primary/20">
              <span className="font-bold text-primary text-lg">{totalElements}</span>
              <span className="text-sm text-muted-foreground">produits</span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0 bg-gradient-to-b from-transparent to-muted/20">
            {/* Table */}
          {loading && products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 space-y-4">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Chargement des produits...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 space-y-4">
              <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
                <Search className="h-8 w-8 text-muted-foreground" />
              </div>
              <div className="text-center">
                <p className="font-medium">Aucun produit trouvé</p>
                <p className="text-sm text-muted-foreground mt-1">Commencez par en ajouter un</p>
              </div>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto bg-gradient-to-br from-white via-blue-50/20 to-indigo-50/30 dark:from-slate-950 dark:via-blue-950/20 dark:to-indigo-950/30 backdrop-blur-sm rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gradient-to-r from-yellow-400 via-yellow-200 to-white hover:from-yellow-500 hover:via-yellow-300 hover:to-yellow-50 border-0 shadow-lg">
                    <TableHead className="font-bold text-slate-900 h-12">Nom</TableHead>
                    <TableHead className="font-bold text-slate-900">Catégorie</TableHead>
                    <TableHead className="font-bold text-slate-900">Prix</TableHead>
                    <TableHead className="font-bold text-slate-900">Prix Remise</TableHead>
                    <TableHead className="font-bold text-slate-900">Prix Original</TableHead>
                    <TableHead className="font-bold text-slate-900">Note</TableHead>
                    <TableHead className="font-bold text-slate-900">Avis</TableHead>
                    <TableHead className="font-bold text-slate-900">Matériau</TableHead>
                    <TableHead className="font-bold text-slate-900">Dimensions</TableHead>
                    <TableHead className="font-bold text-slate-900">Style</TableHead>
                    <TableHead className="font-bold text-slate-900">Paiement</TableHead>
                    <TableHead className="font-bold text-slate-900">Livraison</TableHead>
                    <TableHead className="font-bold text-slate-900">Vedette</TableHead>
                    <TableHead className="font-bold text-slate-900">Statut</TableHead>
                    <TableHead className="text-right font-bold text-slate-900">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProducts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={15} className="text-center text-muted-foreground h-32">
                        Aucun produit trouvé
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredProducts.map((product, index) => (
                      <TableRow 
                        key={product.id} 
                        className={`
                          hover:bg-gradient-to-r hover:from-blue-50 hover:via-indigo-50/50 hover:to-purple-50/30 
                          dark:hover:from-blue-950/30 dark:hover:via-indigo-950/20 dark:hover:to-purple-950/10
                          transition-all duration-200 group 
                          border-b border-slate-200/60 dark:border-slate-700/60
                          hover:border-blue-300 dark:hover:border-blue-700
                          hover:shadow-md hover:shadow-blue-100/50 dark:hover:shadow-blue-900/20
                          ${index % 2 === 0 ? 'bg-white dark:bg-slate-900' : 'bg-slate-50/50 dark:bg-slate-900/50'}
                        `}
                      >
                        <TableCell className="font-medium whitespace-nowrap py-2.5">
                          <div className="flex items-center gap-2.5">
                            {product.image && (
                              <div className="h-10 w-10 rounded-lg overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700 flex-shrink-0 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700 group-hover:ring-blue-400 dark:group-hover:ring-blue-600 transition-all">
                                <img 
                                  src={product.image} 
                                  alt={product.name}
                                  className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-200"
                                  onError={(e) => {
                                    e.currentTarget.src = '/placeholder.svg?height=40&width=40'
                                  }}
                                />
                              </div>
                            )}
                            <span className="group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors font-semibold text-sm">{product.name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="whitespace-nowrap py-2.5">
                          <Badge variant="outline" className="font-medium bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/50 dark:to-indigo-950/50 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 shadow-sm text-xs">
                            {product.category}
                          </Badge>
                        </TableCell>
                        <TableCell className="whitespace-nowrap font-bold text-base bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent py-2.5">
                          {product.price.toLocaleString()} DA
                        </TableCell>
                        <TableCell className="whitespace-nowrap py-2.5">
                          {product.discountPrice ? (
                            <div className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 rounded border border-green-200 dark:border-green-800">
                              <span className="text-green-700 dark:text-green-300 font-bold text-xs">
                                {product.discountPrice.toLocaleString()} DA
                              </span>
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-xs">-</span>
                          )}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-slate-600 dark:text-slate-400 py-2.5 text-xs">
                          {product.originalPrice ? `${product.originalPrice.toLocaleString()} DA` : '-'}
                        </TableCell>
                        <TableCell className="whitespace-nowrap py-2.5">
                          {product.rating ? (
                            <div className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-gradient-to-r from-amber-100 to-yellow-100 dark:from-amber-900/30 dark:to-yellow-900/30 rounded border border-amber-200 dark:border-amber-800">
                              <span className="text-amber-500 text-sm">★</span>
                              <span className="font-bold text-amber-700 dark:text-amber-300 text-xs">{product.rating}</span>
                              <span className="text-amber-600 dark:text-amber-400 text-xs">/5</span>
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-xs">-</span>
                          )}
                        </TableCell>
                        <TableCell className="whitespace-nowrap py-2.5">
                          <Badge variant="secondary" className="font-medium bg-gradient-to-r from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700 text-slate-700 dark:text-slate-300 text-xs px-2 py-0.5">
                            {product.reviewCount || 0}
                          </Badge>
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-slate-700 dark:text-slate-300 font-medium py-2.5 text-xs">
                          {product.material || <span className="text-muted-foreground">-</span>}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-slate-600 dark:text-slate-400 text-xs py-2.5">
                          {product.dimensions || <span className="text-muted-foreground">-</span>}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-slate-700 dark:text-slate-300 font-medium py-2.5 text-xs">
                          {product.style || <span className="text-muted-foreground">-</span>}
                        </TableCell>
                        <TableCell className="whitespace-nowrap py-2.5">
                          <Badge 
                            variant="outline" 
                            className={`font-medium text-xs ${
                              product.conditionPaiement === 'APRES_LIVRAISON' 
                                ? 'border-blue-400 text-blue-700 bg-gradient-to-r from-blue-100 to-blue-50 dark:border-blue-700 dark:text-blue-300 dark:from-blue-950/50 dark:to-blue-900/30' 
                                : product.conditionPaiement === 'AVANT_LIVRAISON'
                                ? 'border-orange-400 text-orange-700 bg-gradient-to-r from-orange-100 to-orange-50 dark:border-orange-700 dark:text-orange-300 dark:from-orange-950/50 dark:to-orange-900/30'
                                : 'border-purple-400 text-purple-700 bg-gradient-to-r from-purple-100 to-purple-50 dark:border-purple-700 dark:text-purple-300 dark:from-purple-950/50 dark:to-purple-900/30'
                            }`}
                          >
                          {product.conditionPaiement === 'APRES_LIVRAISON' ? 'Après' :
                           product.conditionPaiement === 'AVANT_LIVRAISON' ? 'Avant' :
                           product.conditionPaiement === 'SUR_COMMANDE' ? 'Sur cmd' : '-'}
                          </Badge>
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-slate-700 dark:text-slate-300 font-medium py-2.5 text-xs">
                          {product.deliveryCompany || <span className="text-muted-foreground">-</span>}
                        </TableCell>
                        <TableCell className="whitespace-nowrap py-2.5">
                          {product.featured ? (
                            <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 font-bold text-xs px-2 py-0.5">
                              ⭐
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground text-xs">-</span>
                          )}
                        </TableCell>
                        <TableCell className="whitespace-nowrap py-2.5">
                          <div
                            className="cursor-pointer inline-block transition-transform hover:scale-110 active:scale-95"
                            onClick={() => handleToggleStatus(product.id)}
                          >
                            {getStatusBadge(product)}
                          </div>
                        </TableCell>
                        <TableCell className="text-right whitespace-nowrap py-2.5">
                          <div className="flex justify-end gap-1">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  onClick={() => handleOpenDialog(product)}
                                  className="h-7 w-7 rounded-lg hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-950 dark:hover:text-blue-400 transition-all"
                                >
                              <Pencil className="h-3 w-3" />
                            </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p className="text-xs">Modifier</p>
                              </TooltipContent>
                            </Tooltip>

                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                                  className="h-7 w-7 rounded-lg hover:bg-muted transition-all"
                                >
                                  <MoreVertical className="h-3 w-3" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-40">
                                <DropdownMenuLabel className="text-xs">Actions</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem 
                                  onClick={() => handleOpenDialog(product)}
                                  className="cursor-pointer text-xs"
                                >
                                  <Eye className="h-3 w-3 mr-2" />
                                  Détails
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => handleDuplicateProduct(product)}
                                  className="cursor-pointer text-xs"
                                >
                                  <Copy className="h-3 w-3 mr-2" />
                                  Dupliquer
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => handleToggleStatus(product.id)}
                                  className="cursor-pointer text-xs"
                                >
                                  {product.active !== false ? (
                                    <>
                                      <X className="h-3 w-3 mr-2" />
                                      Désactiver
                                    </>
                                  ) : (
                                    <>
                                      <RefreshCw className="h-3 w-3 mr-2" />
                                      Activer
                                    </>
                                  )}
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem 
                              onClick={() => {
                                setProductToDelete(product.id)
                                setIsDeleteDialogOpen(true)
                              }}
                                  className="cursor-pointer text-destructive focus:text-destructive text-xs"
                                >
                                  <Trash2 className="h-3 w-3 mr-2" />
                                  Supprimer
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination Controls */}
            <div className="border-t border-primary/10 bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 dark:from-slate-900 dark:via-blue-950/30 dark:to-indigo-950/20 backdrop-blur-sm px-6 py-5">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">Affichage</span>
                  <div className="px-3 py-1.5 bg-gradient-to-r from-yellow-100 to-yellow-50 dark:from-yellow-900/50 dark:to-yellow-800/50 rounded-full border border-yellow-200 dark:border-yellow-800 shadow-sm">
                    <span className="font-bold text-yellow-700 dark:text-yellow-300">
                      {currentPage * pageSize + 1} - {Math.min((currentPage + 1) * pageSize, totalElements)}
                    </span>
        </div>
                  <span className="text-muted-foreground">sur</span>
                  <div className="px-3 py-1.5 bg-gradient-to-r from-yellow-100 to-yellow-50 dark:from-yellow-900/50 dark:to-yellow-800/50 rounded-full border border-yellow-200 dark:border-yellow-800 shadow-sm">
                    <span className="font-bold text-yellow-700 dark:text-yellow-300">{totalElements}</span>
                  </div>
                  <span className="text-muted-foreground">produits</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 bg-white/80 dark:bg-slate-900/80 rounded-xl px-3 py-1.5 border border-slate-200 dark:border-slate-700 shadow-sm">
                    <span className="text-sm text-muted-foreground whitespace-nowrap">Par page:</span>
                    <Select value={size.toString()} onValueChange={(value) => handlePageSizeChange(Number(value))}>
                      <SelectTrigger className="w-[75px] h-8 border-yellow-200 dark:border-yellow-800 bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-yellow-950 dark:to-yellow-900 hover:from-yellow-100 hover:to-yellow-200 dark:hover:from-yellow-900 dark:hover:to-yellow-800 transition-all shadow-sm hover:shadow-md font-medium text-yellow-700 dark:text-yellow-300">
                        <SelectValue placeholder="Par page" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="5">5</SelectItem>
                        <SelectItem value="10">10</SelectItem>
                        <SelectItem value="20">20</SelectItem>
                        <SelectItem value="50">50</SelectItem>
                        <SelectItem value="100">100</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center gap-2 bg-white/80 dark:bg-slate-900/80 rounded-xl px-2 py-1.5 border border-slate-200 dark:border-slate-700 shadow-md">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 0 || loading}
                      className="h-9 px-5 font-semibold bg-gradient-to-r from-yellow-400 to-yellow-300 hover:from-yellow-500 hover:to-yellow-400 text-slate-900 border-0 disabled:from-slate-300 disabled:to-slate-400 dark:disabled:from-slate-700 dark:disabled:to-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg hover:scale-105 active:scale-95"
                    >
                      Précédent
                    </Button>
                    <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-br from-yellow-100 via-yellow-50 to-white dark:from-yellow-900/60 dark:via-yellow-800/40 dark:to-yellow-900/60 rounded-lg border-2 border-yellow-300 dark:border-yellow-700 shadow-sm">
                      <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Page</span>
                      <span className="text-lg font-bold text-yellow-700 dark:text-yellow-300 min-w-[24px] text-center">{currentPage + 1}</span>
                      <span className="text-sm font-medium text-slate-400 dark:text-slate-500">/</span>
                      <span className="text-lg font-semibold text-slate-700 dark:text-slate-300">{totalPages || 1}</span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage >= totalPages - 1 || loading}
                      className="h-9 px-5 font-semibold bg-gradient-to-r from-yellow-400 to-yellow-300 hover:from-yellow-500 hover:to-yellow-400 text-slate-900 border-0 disabled:from-slate-300 disabled:to-slate-400 dark:disabled:from-slate-700 dark:disabled:to-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg hover:scale-105 active:scale-95"
                    >
                      Suivant
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="bg-white dark:bg-slate-900 border-2 border-red-200 dark:border-red-800 shadow-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <AlertCircle className="h-5 w-5" />
              Confirmer la suppression
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base text-gray-700 dark:text-gray-300">
              Cette action est irréversible. Le produit sera définitivement supprimé.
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
    </TooltipProvider>
  )
}
