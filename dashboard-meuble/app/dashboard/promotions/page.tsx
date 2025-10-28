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
import { Plus, Pencil, Trash2, Tag, RefreshCw } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function PromotionsPage() {
  const dispatch = useAppDispatch()
  const { items: promotions, loading, error } = useAppSelector((state) => state.promotions)
  const { toast } = useToast()

  useEffect(() => {
    dispatch(fetchPromotions())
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
    scope: "ALL_PRODUCTS" as const,
    validFrom: "",
    validUntil: "",
    isActive: true,
    minOrderAmount: "",
  })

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
    }
    setIsDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const promotionData = {
      title: formData.title,
      description: formData.description,
      code: formData.code,
      discount: Number.parseFloat(formData.discount),
      type: formData.type,
      scope: formData.scope,
      validFrom: formData.validFrom,
      validUntil: formData.validUntil,
      isActive: formData.isActive,
      minOrderAmount: formData.minOrderAmount ? Number.parseFloat(formData.minOrderAmount) : undefined,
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
                <Select value={formData.scope} onValueChange={(value: any) => setFormData({ ...formData, scope: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL_PRODUCTS">Tous les produits</SelectItem>
                    <SelectItem value="CATEGORY">Catégorie</SelectItem>
                    <SelectItem value="PRODUCT">Produit</SelectItem>
                    <SelectItem value="PACK">Pack</SelectItem>
                  </SelectContent>
                </Select>
              </div>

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
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Promotions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{promotions.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Promotions Actives</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activePromotions}</div>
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
                    <CardDescription className="mt-1 text-xs font-mono">{promotion.code}</CardDescription>
                    <CardDescription className="mt-2">
                      {new Date(promotion.validFrom).toLocaleDateString("fr-FR")} -{" "}
                      {new Date(promotion.validUntil).toLocaleDateString("fr-FR")}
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
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Êtes-vous sûr?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. La promotion sera définitivement supprimée.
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
