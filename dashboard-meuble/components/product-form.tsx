import React, { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ProductImageUploader } from "@/components/product-image-uploader"
import type { Product } from "@/lib/features/products/productsSlice"
import { Loader2, Package, Palette } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface ProductFormProps {
  product?: Product | null
  categories: Array<{ id: number; name: string; slug: string }>
  onSubmit: (productData: any) => void
  onCancel: () => void
  loading?: boolean
}

export function ProductForm({ 
  product, 
  categories, 
  onSubmit, 
  onCancel, 
  loading = false 
}: ProductFormProps) {
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState<string>("details")
  const [uploadedImages, setUploadedImages] = useState<string[]>([])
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
  })

  // Initialize form data when editing a product
  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || "",
        description: product.description || "",
        category: product.category || "",
        price: product.price?.toString() || "",
        discountPrice: product.discountPrice?.toString() || "",
        originalPrice: product.originalPrice?.toString() || "",
        image: product.image || "",
        inStock: product.inStock !== undefined ? product.inStock : true,
        featured: product.featured || false,
        rating: product.rating?.toString() || "",
        reviewCount: product.reviewCount?.toString() || "",
        specifications: product.specifications || "",
        features: product.features ? product.features.join('\n') : "",
        dimensions: product.dimensions || "",
        material: product.material || "",
        doorsDrawers: product.doorsDrawers || "",
        wardrobeType: product.wardrobeType || "",
        additionalOptions: product.additionalOptions || "",
        style: product.style || "",
        storage: product.storage || "",
        idealUse: product.idealUse || "",
        conditionPaiement: product.conditionPaiement || "APRES_LIVRAISON",
      })
      
      // Set uploaded images if they exist
      if (product.images && product.images.length > 0) {
        setUploadedImages(product.images)
      } else if (product.image) {
        setUploadedImages([product.image])
      }
    }
  }, [product])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validation
    if (!formData.name.trim()) {
      toast({
        title: "Erreur",
        description: "Veuillez entrer un nom de produit",
        variant: "destructive",
      })
      return
    }
    
    if (!formData.category) {
      toast({
        title: "Erreur",
        description: "Veuillez sélectionner une catégorie",
        variant: "destructive",
      })
      return
    }
    
    if (!formData.price || Number.isNaN(parseFloat(formData.price))) {
      toast({
        title: "Erreur",
        description: "Veuillez entrer un prix valide",
        variant: "destructive",
      })
      return
    }
    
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
      active: true,
    }

    onSubmit(productData)
  }

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="details" className="flex items-center gap-2">
            <Package className="h-4 w-4" />
            Détails du produit
          </TabsTrigger>
          <TabsTrigger value="images" className="flex items-center gap-2">
            <Palette className="h-4 w-4" />
            Images {uploadedImages.length > 0 && `(${uploadedImages.length})`}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="space-y-4 mt-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Nom du produit *</Label>
                <Input 
                  id="name" 
                  value={formData.name} 
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })} 
                  required 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Catégorie *</Label>
                <Select 
                  value={formData.category} 
                  onValueChange={(value) => setFormData({ ...formData, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner une catégorie" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.slug}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
                rows={4}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="price">Prix (DA) *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="discountPrice">Prix de remise (DA)</Label>
                <Input
                  id="discountPrice"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.discountPrice}
                  onChange={(e) => setFormData({ ...formData, discountPrice: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="originalPrice">Prix original (DA)</Label>
                <Input
                  id="originalPrice"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.originalPrice}
                  onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="rating">Note (0-5)</Label>
                <Input
                  id="rating"
                  type="number"
                  step="0.1"
                  min="0"
                  max="5"
                  value={formData.rating}
                  onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reviewCount">Nombre d'avis</Label>
                <Input
                  id="reviewCount"
                  type="number"
                  min="0"
                  value={formData.reviewCount}
                  onChange={(e) => setFormData({ ...formData, reviewCount: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="features">Caractéristiques (une par ligne)</Label>
              <Textarea
                id="features"
                value={formData.features}
                onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                rows={3}
                placeholder="Ex:&#10;• Matériau: Bois&#10;• Couleur: Blanc&#10;• Dimensions: 200x100x75 cm"
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="dimensions">Dimensions</Label>
                <Input
                  id="dimensions"
                  value={formData.dimensions}
                  onChange={(e) => setFormData({ ...formData, dimensions: e.target.value })}
                  placeholder="L x l x H (cm)"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="material">Matériau</Label>
                <Input
                  id="material"
                  value={formData.material}
                  onChange={(e) => setFormData({ ...formData, material: e.target.value })}
                  placeholder="Bois, Métal, etc."
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="doorsDrawers">Portes/Tiroirs</Label>
                <Input
                  id="doorsDrawers"
                  value={formData.doorsDrawers}
                  onChange={(e) => setFormData({ ...formData, doorsDrawers: e.target.value })}
                  placeholder="2 portes, 3 tiroirs"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="wardrobeType">Type d'armoire</Label>
                <Input
                  id="wardrobeType"
                  value={formData.wardrobeType}
                  onChange={(e) => setFormData({ ...formData, wardrobeType: e.target.value })}
                  placeholder="Enfilade, Penderie, etc."
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="style">Style</Label>
                <Input
                  id="style"
                  value={formData.style}
                  onChange={(e) => setFormData({ ...formData, style: e.target.value })}
                  placeholder="Moderne, Classique, etc."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="storage">Rangement</Label>
                <Input
                  id="storage"
                  value={formData.storage}
                  onChange={(e) => setFormData({ ...formData, storage: e.target.value })}
                  placeholder="Étagères, Compartiments, etc."
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="idealUse">Usage idéal</Label>
              <Input
                id="idealUse"
                value={formData.idealUse}
                onChange={(e) => setFormData({ ...formData, idealUse: e.target.value })}
                placeholder="Chambre, Salon, Bureau, etc."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="specifications">Spécifications techniques</Label>
              <Textarea
                id="specifications"
                value={formData.specifications}
                onChange={(e) => setFormData({ ...formData, specifications: e.target.value })}
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="additionalOptions">Options supplémentaires</Label>
              <Input
                id="additionalOptions"
                value={formData.additionalOptions}
                onChange={(e) => setFormData({ ...formData, additionalOptions: e.target.value })}
                placeholder="Miroir, Poignées, etc."
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="conditionPaiement">Condition de paiement</Label>
                <Select
                  value={formData.conditionPaiement}
                  onValueChange={(value) => setFormData({ ...formData, conditionPaiement: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="APRES_LIVRAISON">Après livraison</SelectItem>
                    <SelectItem value="AVANT_LIVRAISON">Avant livraison</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <input
                id="inStock"
                type="checkbox"
                checked={formData.inStock}
                onChange={(e) => setFormData({ ...formData, inStock: e.target.checked })}
                className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
              />
              <Label htmlFor="inStock">En stock</Label>
            </div>

            <div className="flex items-center space-x-2">
              <input
                id="featured"
                type="checkbox"
                checked={formData.featured}
                onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
              />
              <Label htmlFor="featured">Produit en vedette</Label>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={onCancel}>
                Annuler
              </Button>
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {product ? "Mettre à jour" : "Créer le produit"}
              </Button>
            </div>
          </form>
        </TabsContent>

        <TabsContent value="images" className="space-y-4 mt-4">
          <ProductImageUploader 
            productId={product?.id || null} 
            onImagesChange={(images) => {
              setUploadedImages(images.map(img => img.imageUrl))
            }}
          />
          
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => setActiveTab("details")}>
              Retour aux détails
            </Button>
            <Button type="button" onClick={onCancel}>
              Terminer
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}