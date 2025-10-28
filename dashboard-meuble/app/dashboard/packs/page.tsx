"use client"

import type React from "react"
import { useState } from "react"
import { useAppSelector, useAppDispatch } from "@/lib/hooks"
import { addPack, updatePack, deletePack, type Pack } from "@/lib/features/packs/packsSlice"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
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
import { Plus, Pencil, Trash2, Package } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function PacksPage() {
  const dispatch = useAppDispatch()
  const packs = useAppSelector((state) => state.packs.items)
  const products = useAppSelector((state) => state.products.items)
  const { toast } = useToast()

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [editingPack, setEditingPack] = useState<Pack | null>(null)
  const [packToDelete, setPackToDelete] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    productIds: [] as string[],
  })

  const handleOpenDialog = (pack?: Pack) => {
    if (pack) {
      setEditingPack(pack)
      setFormData({
        name: pack.name,
        description: pack.description,
        price: pack.price.toString(),
        productIds: pack.productIds,
      })
    } else {
      setEditingPack(null)
      setFormData({
        name: "",
        description: "",
        price: "",
        productIds: [],
      })
    }
    setIsDialogOpen(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const packData = {
      name: formData.name,
      description: formData.description,
      price: Number.parseFloat(formData.price),
      productIds: formData.productIds,
    }

    if (editingPack) {
      dispatch(updatePack({ ...packData, id: editingPack.id, createdAt: editingPack.createdAt }))
      toast({
        title: "Pack mis à jour",
        description: "Le pack a été mis à jour avec succès.",
      })
    } else {
      dispatch(addPack(packData))
      toast({
        title: "Pack ajouté",
        description: "Le nouveau pack a été ajouté avec succès.",
      })
    }

    setIsDialogOpen(false)
  }

  const handleDelete = () => {
    if (packToDelete) {
      dispatch(deletePack(packToDelete))
      toast({
        title: "Pack supprimé",
        description: "Le pack a été supprimé avec succès.",
        variant: "destructive",
      })
      setIsDeleteDialogOpen(false)
      setPackToDelete(null)
    }
  }

  const toggleProduct = (productId: string) => {
    setFormData((prev) => ({
      ...prev,
      productIds: prev.productIds.includes(productId)
        ? prev.productIds.filter((id) => id !== productId)
        : [...prev.productIds, productId],
    }))
  }

  const getPackProducts = (productIds: string[]) => {
    return products.filter((p) => productIds.includes(p.id))
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-balance">Packs</h1>
          <p className="text-muted-foreground mt-1">Créez des offres groupées de produits</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="h-4 w-4 mr-2" />
              Créer un pack
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingPack ? "Modifier le pack" : "Créer un pack"}</DialogTitle>
              <DialogDescription>
                {editingPack ? "Modifiez les informations du pack" : "Créez un nouveau pack de produits"}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nom du pack *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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

              <div className="space-y-2">
                <Label htmlFor="price">Prix du pack (DA) *</Label>
                <Input
                  id="price"
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Produits inclus *</Label>
                <div className="border rounded-lg p-4 space-y-3 max-h-60 overflow-y-auto">
                  {products.map((product) => (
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
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">{formData.productIds.length} produit(s) sélectionné(s)</p>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Annuler
                </Button>
                <Button type="submit">{editingPack ? "Mettre à jour" : "Créer"}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Total Packs</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{packs.length}</div>
        </CardContent>
      </Card>

      {/* Packs Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {packs.map((pack) => {
          const packProducts = getPackProducts(pack.productIds)
          return (
            <Card key={pack.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-xl">{pack.name}</CardTitle>
                    <CardDescription className="mt-1">{pack.description}</CardDescription>
                  </div>
                  <Package className="h-5 w-5 text-muted-foreground" />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-2xl font-bold text-primary">{pack.price.toLocaleString()} DA</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Produits inclus:</p>
                  <div className="space-y-1">
                    {packProducts.map((product) => (
                      <div key={product.id} className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {product.name}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 bg-transparent"
                  onClick={() => handleOpenDialog(pack)}
                >
                  <Pencil className="h-4 w-4 mr-2" />
                  Modifier
                </Button>
                <Button
                  variant="outline"
                  size="sm"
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

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Êtes-vous sûr?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. Le pack sera définitivement supprimé.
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
