"use client"

import type React from "react"
import { useState, useEffect } from "react"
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
import { Plus, Pencil, Trash2, Search, Download, Loader2, RefreshCw, Upload, X, ImageIcon } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { ProductImageUploader, type ProductImageUploaderRef } from "@/components/product-image-uploader"
import { useRef } from "react"

export default function ProductsPage() {
  const dispatch = useAppDispatch()
  const { items: products, loading, error, totalElements, currentPage, pageSize } = useAppSelector((state) => state.products)
  const { items: categories } = useAppSelector((state) => state.categories)
  const { toast } = useToast()
  const imageUploaderRef = useRef<ProductImageUploaderRef>(null)
  const [deliveryCompanies, setDeliveryCompanies] = useState<DeliveryCompanyDTO[]>([])

  const [searchQuery, setSearchQuery] = useState("")
  const [filterStatus, setFilterStatus] = useState<string>("all")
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

  // Fetch products and categories on mount
  useEffect(() => {
    dispatch(fetchProducts({ page: 0, size: 100 }))
    dispatch(fetchCategories())
    loadDeliveryCompanies()
  }, [dispatch])

  const loadDeliveryCompanies = async () => {
    try {
      const companies = await getAllDeliveryCompanies()
      setDeliveryCompanies(companies)
    } catch (error) {
      console.error('Failed to load delivery companies:', error)
    }
  }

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

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase())
    
    let matchesStatus = true
    if (filterStatus === "active") {
      matchesStatus = product.active === true || product.inStock === true
    } else if (filterStatus === "inactive") {
      matchesStatus = product.active === false
    } else if (filterStatus === "out_of_stock") {
      matchesStatus = product.inStock === false
    }
    
    return matchesSearch && matchesStatus
  })

  const handleOpenDialog = (product?: Product) => {
    if (product) {
      setEditingProduct(product)
      setCreatedProductId(product.id)
      console.log('Editing product with ID:', product.id)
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
  }


  const handleSubmit = async (e: React.FormEvent) => {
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
        console.log('Product created successfully:', result)
        console.log('Product ID:', result.id)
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
  }


  const handleSaveAndClose = async () => {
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
    dispatch(fetchProducts({ page: 0, size: 100 }))
  }

  const handleDelete = async () => {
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
  }

  const handleToggleStatus = async (id: number) => {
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
  }

  const handleRefresh = () => {
    dispatch(fetchProducts({ page: 0, size: 100 }))
    toast({
      title: "Actualisation",
      description: "Les données ont été actualisées.",
    })
  }

  const exportToCSV = () => {
    const headers = ["ID", "Nom", "Catégorie", "Prix", "Prix Remise", "Prix Original", "Note", "Avis", "Matériau", "Dimensions", "Style", "Paiement", "Livraison", "Vedette", "En Stock", "Actif"]
    const rows = products.map((p) => [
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
  }

  const getStatusBadge = (product: Product) => {
    if (!product.inStock) {
      return <Badge variant="destructive">Rupture</Badge>
    }
    if (product.active === false) {
      return <Badge variant="secondary">Inactif</Badge>
    }
    return <Badge className="bg-green-600">Actif</Badge>
  }

  return (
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
                          <SelectContent>{categories.map((cat) => (<SelectItem key={cat.id} value={cat.slug}>{cat.name}</SelectItem>))}</SelectContent>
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
                            {deliveryCompanies.map((company) => (<SelectItem key={company.id} value={company.id!.toString()}>{company.name}</SelectItem>))}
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
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Total Produits</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalElements || products.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Produits Actifs</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {products.filter((p) => p.active !== false && p.inStock).length}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Rupture de Stock</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{products.filter((p) => !p.inStock).length}</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      {!loading && products.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Liste des produits</CardTitle>
            <CardDescription>Recherchez et filtrez vos produits</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-4 md:flex-row md:items-center mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Rechercher un produit..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-full md:w-[200px]">
                  <SelectValue placeholder="Filtrer par statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="active">Actif</SelectItem>
                  <SelectItem value="inactive">Inactif</SelectItem>
                  <SelectItem value="out_of_stock">Rupture</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Table */}
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nom</TableHead>
                    <TableHead>Catégorie</TableHead>
                    <TableHead>Prix</TableHead>
                    <TableHead>Prix Remise</TableHead>
                    <TableHead>Prix Original</TableHead>
                    <TableHead>Note</TableHead>
                    <TableHead>Avis</TableHead>
                    <TableHead>Matériau</TableHead>
                    <TableHead>Dimensions</TableHead>
                    <TableHead>Style</TableHead>
                    <TableHead>Paiement</TableHead>
                    <TableHead>Livraison</TableHead>
                    <TableHead>Vedette</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProducts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={15} className="text-center text-muted-foreground">
                        Aucun produit trouvé
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredProducts.map((product) => (
                      <TableRow key={product.id}>
                        <TableCell className="font-medium whitespace-nowrap">{product.name}</TableCell>
                        <TableCell className="whitespace-nowrap">{product.category}</TableCell>
                        <TableCell className="whitespace-nowrap">{product.price.toLocaleString()} DA</TableCell>
                        <TableCell className="whitespace-nowrap">{product.discountPrice ? `${product.discountPrice.toLocaleString()} DA` : '-'}</TableCell>
                        <TableCell className="whitespace-nowrap">{product.originalPrice ? `${product.originalPrice.toLocaleString()} DA` : '-'}</TableCell>
                        <TableCell className="whitespace-nowrap">{product.rating ? `${product.rating}/5` : '-'}</TableCell>
                        <TableCell className="whitespace-nowrap">{product.reviewCount || 0}</TableCell>
                        <TableCell className="whitespace-nowrap">{product.material || '-'}</TableCell>
                        <TableCell className="whitespace-nowrap">{product.dimensions || '-'}</TableCell>
                        <TableCell className="whitespace-nowrap">{product.style || '-'}</TableCell>
                        <TableCell className="whitespace-nowrap">
                          {product.conditionPaiement === 'APRES_LIVRAISON' ? 'Après' :
                           product.conditionPaiement === 'AVANT_LIVRAISON' ? 'Avant' :
                           product.conditionPaiement === 'SUR_COMMANDE' ? 'Sur commande' : '-'}
                        </TableCell>
                        <TableCell className="whitespace-nowrap">{product.deliveryCompany || '-'}</TableCell>
                        <TableCell className="whitespace-nowrap">{product.featured ? <Badge variant="outline">Oui</Badge> : '-'}</TableCell>
                        <TableCell className="whitespace-nowrap">
                          <div
                            className="cursor-pointer inline-block"
                            onClick={() => handleToggleStatus(product.id)}
                          >
                            {getStatusBadge(product)}
                          </div>
                        </TableCell>
                        <TableCell className="text-right whitespace-nowrap">
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(product)}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setProductToDelete(product.id)
                                setIsDeleteDialogOpen(true)
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {!loading && products.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Aucun produit trouvé. Commencez par en ajouter un.</p>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Êtes-vous sûr?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. Le produit sera définitivement supprimé.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
