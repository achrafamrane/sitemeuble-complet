"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useAppSelector, useAppDispatch } from "@/lib/hooks"
import {
  fetchAllActiveDeliveryPrices,
  createDeliveryPriceForProductAndWilaya,
  createDeliveryPriceForProductAndRegion,
  createDeliveryPriceForPackAndWilaya,
  createDeliveryPriceForPackAndRegion,
  updateDeliveryPrice,
  deleteDeliveryPrice,
  activateDeliveryPrice,
  deactivateDeliveryPrice,
  type DeliveryPrice,
} from "@/lib/features/delivery-prices/deliveryPricesSlice"
import { fetchProducts } from "@/lib/features/products/productsSlice"
import { fetchPacks } from "@/lib/features/packs/packsSlice"
import { getAllWilayas, type WilayaDTO } from "@/lib/api/wilayas"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
import { Plus, Pencil, Trash2, Search, Loader2, Power, Package, PackageOpen, MapPin, Globe, DollarSign } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

const REGIONS = [
  { value: "NORD", label: "Nord" },
  { value: "SUD", label: "Sud" },
  { value: "EST", label: "Est" },
  { value: "OUEST", label: "Ouest" },
]

export default function DeliveryPricesPage() {
  const dispatch = useAppDispatch()
  const { items: deliveryPrices, loading, error } = useAppSelector((state) => state.deliveryPrices)
  const { items: products } = useAppSelector((state) => state.products)
  const { items: packs } = useAppSelector((state) => state.packs)
  const { toast } = useToast()

  const [mounted, setMounted] = useState(false)
  const [wilayas, setWilayas] = useState<WilayaDTO[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [filterType, setFilterType] = useState<string>("all")
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [editingPrice, setEditingPrice] = useState<DeliveryPrice | null>(null)
  const [priceToDelete, setPriceToDelete] = useState<number | null>(null)

  const [formData, setFormData] = useState({
    itemType: "product",
    productId: "",
    packId: "",
    locationType: "wilaya",
    wilayaId: "",
    region: "",
    price: "",
    estimationMinDays: "",
    estimationMaxDays: "",
  })

  useEffect(() => {
    setMounted(true)
    dispatch(fetchAllActiveDeliveryPrices())
    dispatch(fetchProducts({ page: 0, size: 1000 }))
    dispatch(fetchPacks())
    loadWilayas()
  }, [dispatch])

  const loadWilayas = async () => {
    try {
      const wilayasData = await getAllWilayas()
      setWilayas(wilayasData)
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les wilayas",
        variant: "destructive",
      })
    }
  }

  const handleOpenDialog = (price?: DeliveryPrice) => {
    if (price) {
      setEditingPrice(price)
      setFormData({
        itemType: price.productId ? "product" : "pack",
        productId: price.productId?.toString() || "",
        packId: price.packId?.toString() || "",
        locationType: price.wilayaId ? "wilaya" : "region",
        wilayaId: price.wilayaId?.toString() || "",
        region: price.region || "",
        price: price.price.toString(),
        estimationMinDays: price.estimationMinDays?.toString() || "1",
        estimationMaxDays: price.estimationMaxDays?.toString() || "3",
      })
    } else {
      setEditingPrice(null)
      setFormData({
        itemType: "product",
        productId: "",
        packId: "",
        locationType: "wilaya",
        wilayaId: "",
        region: "",
        price: "",
        estimationMinDays: "1",
        estimationMaxDays: "3",
      })
    }
    setIsDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setIsDialogOpen(false)
    setEditingPrice(null)
    setFormData({
      itemType: "product",
      productId: "",
      packId: "",
      locationType: "wilaya",
      wilayaId: "",
      region: "",
      price: "",
      estimationMinDays: "1",
      estimationMaxDays: "3",
    })
  }

  const handleSubmit = async () => {
    try {
      const price = parseFloat(formData.price)
      if (isNaN(price) || price < 0) {
        toast({
          title: "Erreur",
          description: "Le prix doit être un nombre positif",
          variant: "destructive",
        })
        return
      }

      const estimationMinDays = formData.estimationMinDays ? parseInt(formData.estimationMinDays) : undefined
      const estimationMaxDays = formData.estimationMaxDays ? parseInt(formData.estimationMaxDays) : undefined

      if (estimationMinDays && estimationMaxDays && estimationMinDays > estimationMaxDays) {
        toast({
          title: "Erreur",
          description: "Le délai minimum ne peut pas être supérieur au délai maximum",
          variant: "destructive",
        })
        return
      }

      if (editingPrice) {
        await dispatch(updateDeliveryPrice({ 
          id: editingPrice.id, 
          price,
          estimationMinDays,
          estimationMaxDays
        })).unwrap()
        toast({
          title: "Succès",
          description: "Prix de livraison mis à jour avec succès",
        })
      } else {
        if (formData.itemType === "product") {
          const productId = parseInt(formData.productId)
          if (!productId) {
            toast({
              title: "Erreur",
              description: "Veuillez sélectionner un produit",
              variant: "destructive",
            })
            return
          }

          if (formData.locationType === "wilaya") {
            const wilayaId = parseInt(formData.wilayaId)
            if (!wilayaId) {
              toast({
                title: "Erreur",
                description: "Veuillez sélectionner une wilaya",
                variant: "destructive",
              })
              return
            }
            await dispatch(createDeliveryPriceForProductAndWilaya({ productId, wilayaId, price, estimationMinDays, estimationMaxDays })).unwrap()
          } else {
            if (!formData.region) {
              toast({
                title: "Erreur",
                description: "Veuillez sélectionner une région",
                variant: "destructive",
              })
              return
            }
            await dispatch(createDeliveryPriceForProductAndRegion({ productId, region: formData.region, price, estimationMinDays, estimationMaxDays })).unwrap()
          }
        } else {
          const packId = parseInt(formData.packId)
          if (!packId) {
            toast({
              title: "Erreur",
              description: "Veuillez sélectionner un pack",
              variant: "destructive",
            })
            return
          }

          if (formData.locationType === "wilaya") {
            const wilayaId = parseInt(formData.wilayaId)
            if (!wilayaId) {
              toast({
                title: "Erreur",
                description: "Veuillez sélectionner une wilaya",
                variant: "destructive",
              })
              return
            }
            await dispatch(createDeliveryPriceForPackAndWilaya({ packId, wilayaId, price, estimationMinDays, estimationMaxDays })).unwrap()
          } else {
            if (!formData.region) {
              toast({
                title: "Erreur",
                description: "Veuillez sélectionner une région",
                variant: "destructive",
              })
              return
            }
            await dispatch(createDeliveryPriceForPackAndRegion({ packId, region: formData.region, price, estimationMinDays, estimationMaxDays })).unwrap()
          }
        }

        toast({
          title: "Succès",
          description: "Prix de livraison créé avec succès",
        })
      }

      handleCloseDialog()
      dispatch(fetchAllActiveDeliveryPrices())
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Une erreur est survenue",
        variant: "destructive",
      })
    }
  }

  const handleDelete = async () => {
    if (!priceToDelete) return

    try {
      await dispatch(deleteDeliveryPrice(priceToDelete)).unwrap()
      toast({
        title: "Succès",
        description: "Prix de livraison supprimé avec succès",
      })
      setIsDeleteDialogOpen(false)
      setPriceToDelete(null)
      dispatch(fetchAllActiveDeliveryPrices())
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Impossible de supprimer le prix",
        variant: "destructive",
      })
    }
  }

  const handleToggleStatus = async (id: number, currentStatus: boolean) => {
    try {
      if (currentStatus) {
        await dispatch(deactivateDeliveryPrice(id)).unwrap()
        toast({
          title: "Succès",
          description: "Prix de livraison désactivé",
        })
      } else {
        await dispatch(activateDeliveryPrice(id)).unwrap()
        toast({
          title: "Succès",
          description: "Prix de livraison activé",
        })
      }
      dispatch(fetchAllActiveDeliveryPrices())
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Impossible de changer le statut",
        variant: "destructive",
      })
    }
  }

  const filteredPrices = deliveryPrices.filter((price) => {
    const matchesSearch =
      !searchQuery ||
      price.productName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      price.packName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      price.wilayaName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      price.region?.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesType =
      filterType === "all" ||
      (filterType === "product" && price.productId) ||
      (filterType === "pack" && price.packId)

    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "active" && price.active) ||
      (filterStatus === "inactive" && !price.active)

    return matchesSearch && matchesType && matchesStatus
  })

  const stats = {
    total: deliveryPrices.length,
    active: deliveryPrices.filter((p) => p.active).length,
    products: deliveryPrices.filter((p) => p.productId).length,
    packs: deliveryPrices.filter((p) => p.packId).length,
  }

  if (!mounted) {
    return null
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Prix de livraison</h1>
          <p className="text-muted-foreground">Gérer les prix de livraison par produit/pack et localisation</p>
        </div>
        <Button onClick={() => handleOpenDialog()}>
          <Plus className="mr-2 h-4 w-4" />
          Nouveau Prix
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">Prix configurés</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Actifs</CardTitle>
            <Power className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.active}</div>
            <p className="text-xs text-muted-foreground">Prix actifs</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Produits</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.products}</div>
            <p className="text-xs text-muted-foreground">Prix pour produits</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Packs</CardTitle>
            <PackageOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.packs}</div>
            <p className="text-xs text-muted-foreground">Prix pour packs</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Liste des prix de livraison</CardTitle>
          <CardDescription>Tous les prix de livraison configurés</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex flex-col gap-4 md:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Rechercher par produit, pack ou localisation..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les types</SelectItem>
                <SelectItem value="product">Produits</SelectItem>
                <SelectItem value="pack">Packs</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="active">Actifs</SelectItem>
                <SelectItem value="inactive">Inactifs</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : filteredPrices.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">Aucun prix de livraison trouvé</div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>Produit/Pack</TableHead>
                    <TableHead>Localisation</TableHead>
                    <TableHead>Prix (DA)</TableHead>
                    <TableHead>Délai (jours)</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPrices.map((price) => (
                    <TableRow key={price.id}>
                      <TableCell>
                        {price.productId ? (
                          <Badge variant="outline" className="gap-1">
                            <Package className="h-3 w-3" />
                            Produit
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="gap-1">
                            <PackageOpen className="h-3 w-3" />
                            Pack
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="font-medium">
                        {price.productName || price.packName}
                      </TableCell>
                      <TableCell>
                        {price.wilayaId ? (
                          <div className="flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-muted-foreground" />
                            <span>{price.wilayaName} ({price.wilayaCode})</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1">
                            <Globe className="h-3 w-3 text-muted-foreground" />
                            <span>{price.region}</span>
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="font-semibold">{price.price.toFixed(2)} DA</TableCell>
                      <TableCell>
                        <span className="text-sm text-muted-foreground">
                          {price.estimationMinDays || 1} - {price.estimationMaxDays || 3} jours
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant={price.active ? "default" : "secondary"}>
                          {price.active ? "Actif" : "Inactif"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleToggleStatus(price.id, price.active)}
                          >
                            <Power className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleOpenDialog(price)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setPriceToDelete(price.id)
                              setIsDeleteDialogOpen(true)
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{editingPrice ? "Modifier le prix" : "Nouveau prix de livraison"}</DialogTitle>
            <DialogDescription>
              {editingPrice
                ? "Modifier le prix de livraison"
                : "Configurer un nouveau prix de livraison"}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {!editingPrice && (
              <>
                <div className="grid gap-2">
                  <Label htmlFor="itemType">Type d'article</Label>
                  <Select
                    value={formData.itemType}
                    onValueChange={(value) => setFormData({ ...formData, itemType: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner le type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="product">Produit</SelectItem>
                      <SelectItem value="pack">Pack</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {formData.itemType === "product" ? (
                  <div className="grid gap-2">
                    <Label htmlFor="productId">Produit</Label>
                    <Select
                      value={formData.productId}
                      onValueChange={(value) => setFormData({ ...formData, productId: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un produit" />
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
                ) : (
                  <div className="grid gap-2">
                    <Label htmlFor="packId">Pack</Label>
                    <Select
                      value={formData.packId}
                      onValueChange={(value) => setFormData({ ...formData, packId: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un pack" />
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

                <div className="grid gap-2">
                  <Label htmlFor="locationType">Type de localisation</Label>
                  <Select
                    value={formData.locationType}
                    onValueChange={(value) => setFormData({ ...formData, locationType: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner le type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="wilaya">Wilaya</SelectItem>
                      <SelectItem value="region">Région</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {formData.locationType === "wilaya" ? (
                  <div className="grid gap-2">
                    <Label htmlFor="wilayaId">Wilaya</Label>
                    <Select
                      value={formData.wilayaId}
                      onValueChange={(value) => setFormData({ ...formData, wilayaId: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner une wilaya" />
                      </SelectTrigger>
                      <SelectContent>
                        {wilayas.map((wilaya) => (
                          <SelectItem key={wilaya.id} value={wilaya.id.toString()}>
                            {wilaya.code} - {wilaya.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ) : (
                  <div className="grid gap-2">
                    <Label htmlFor="region">Région</Label>
                    <Select
                      value={formData.region}
                      onValueChange={(value) => setFormData({ ...formData, region: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner une région" />
                      </SelectTrigger>
                      <SelectContent>
                        {REGIONS.map((region) => (
                          <SelectItem key={region.value} value={region.value}>
                            {region.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </>
            )}

            <div className="grid gap-2">
              <Label htmlFor="price">Prix de livraison (DA)</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="estimationMinDays">Délai minimum (jours)</Label>
                <Input
                  id="estimationMinDays"
                  type="number"
                  min="1"
                  placeholder="1"
                  value={formData.estimationMinDays}
                  onChange={(e) => setFormData({ ...formData, estimationMinDays: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="estimationMaxDays">Délai maximum (jours)</Label>
                <Input
                  id="estimationMaxDays"
                  type="number"
                  min="1"
                  placeholder="3"
                  value={formData.estimationMaxDays}
                  onChange={(e) => setFormData({ ...formData, estimationMaxDays: e.target.value })}
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={handleCloseDialog}>
              Annuler
            </Button>
            <Button onClick={handleSubmit} disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editingPrice ? "Mettre à jour" : "Créer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer ce prix de livraison ? Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Supprimer</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

