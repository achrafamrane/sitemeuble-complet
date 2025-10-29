"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useAppSelector, useAppDispatch } from "@/lib/hooks"
import { 
  fetchDeliveries,
  createDelivery,
  updateDelivery, 
  deleteDelivery,
  toggleDeliveryStatus,
  type Delivery 
} from "@/lib/features/deliveries/deliveriesSlice"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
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
import { Truck, Pencil, Trash2, Plus, RefreshCw, AlertCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function DeliveriesPage() {
  const dispatch = useAppDispatch()
  const { items: deliveries, loading, error } = useAppSelector((state) => state.deliveries)
  const { toast } = useToast()

  useEffect(() => {
    dispatch(fetchDeliveries())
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
  const [editingDelivery, setEditingDelivery] = useState<Delivery | null>(null)
  const [deliveryToDelete, setDeliveryToDelete] = useState<number | null>(null)

  const [formData, setFormData] = useState({
    name: "",
    code: "",
    description: "",
    estimatedDeliveryDays: "",
    freeDeliveryThreshold: "",
    baseFee: "",
    active: true,
  })

  const handleOpenDialog = (delivery?: Delivery) => {
    if (delivery) {
      setEditingDelivery(delivery)
      setFormData({
        name: delivery.name,
        code: delivery.code,
        description: delivery.description || "",
        estimatedDeliveryDays: delivery.estimatedDeliveryDays.toString(),
        freeDeliveryThreshold: delivery.freeDeliveryThreshold?.toString() || "",
        baseFee: delivery.baseFee?.toString() || "",
        active: delivery.active,
      })
    } else {
      setEditingDelivery(null)
      setFormData({
        name: "",
        code: "",
        description: "",
        estimatedDeliveryDays: "",
        freeDeliveryThreshold: "",
        baseFee: "",
        active: true,
      })
    }
    setIsDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const deliveryData = {
      name: formData.name,
      code: formData.code.toUpperCase(),
      description: formData.description || undefined,
      estimatedDeliveryDays: parseInt(formData.estimatedDeliveryDays),
      freeDeliveryThreshold: formData.freeDeliveryThreshold ? parseFloat(formData.freeDeliveryThreshold) : undefined,
      baseFee: formData.baseFee ? parseFloat(formData.baseFee) : undefined,
      active: formData.active,
    }

    try {
      if (editingDelivery) {
        await dispatch(updateDelivery({ id: editingDelivery.id, delivery: deliveryData })).unwrap()
        toast({
          title: "Entreprise de livraison mise à jour",
          description: "Les informations ont été mises à jour avec succès.",
        })
      } else {
        await dispatch(createDelivery(deliveryData)).unwrap()
        toast({
          title: "Entreprise de livraison ajoutée",
          description: "La nouvelle entreprise de livraison a été ajoutée avec succès.",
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
    if (deliveryToDelete) {
      try {
        await dispatch(deleteDelivery(deliveryToDelete)).unwrap()
        toast({
          title: "Entreprise supprimée",
          description: "L'entreprise de livraison a été supprimée avec succès.",
          variant: "destructive",
        })
        setIsDeleteDialogOpen(false)
        setDeliveryToDelete(null)
      } catch (error: any) {
        toast({
          title: "Erreur",
          description: error || "Impossible de supprimer l'entreprise.",
          variant: "destructive",
        })
      }
    }
  }

  const handleToggleStatus = async (id: number) => {
    try {
      await dispatch(toggleDeliveryStatus(id)).unwrap()
      toast({
        title: "Statut mis à jour",
        description: "Le statut de l'entreprise a été modifié.",
      })
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error || "Impossible de modifier le statut.",
        variant: "destructive",
      })
    }
  }

  const handleRefresh = () => {
    dispatch(fetchDeliveries())
  }

  const activeDeliveries = deliveries.filter((d) => d.active).length

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-balance">Entreprises de Livraison</h1>
          <p className="text-muted-foreground mt-1">Gérez les entreprises de livraison</p>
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
                Ajouter une entreprise
              </Button>
            </DialogTrigger>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Entreprises</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{deliveries.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Entreprises Actives</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeDeliveries}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Entreprises Inactives</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{deliveries.length - activeDeliveries}</div>
          </CardContent>
        </Card>
      </div>

      {/* Deliveries Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {loading && deliveries.length === 0 ? (
          <p className="col-span-full text-center text-muted-foreground py-8">Chargement...</p>
        ) : deliveries.length === 0 ? (
          <p className="col-span-full text-center text-muted-foreground py-8">Aucune entreprise de livraison trouvée</p>
        ) : (
          deliveries.map((delivery) => (
            <Card key={delivery.id} className="overflow-hidden">
              <div className={`h-2 ${delivery.active ? 'bg-green-600' : 'bg-gray-400'}`} />
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-xl flex items-center gap-2">
                      <Truck className="h-5 w-5" />
                      {delivery.name}
                    </CardTitle>
                    <CardDescription className="mt-1 font-mono text-xs">{delivery.code}</CardDescription>
                    {delivery.description && (
                      <CardDescription className="mt-2 text-sm">{delivery.description}</CardDescription>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Délai estimé</span>
                  <span className="text-sm font-medium">{delivery.estimatedDeliveryDays} jour(s)</span>
                </div>
                {delivery.baseFee && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Frais de base</span>
                    <span className="text-sm font-medium text-primary">{delivery.baseFee.toLocaleString()} DA</span>
                  </div>
                )}
                {delivery.freeDeliveryThreshold && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Livraison gratuite à partir de</span>
                    <span className="text-sm font-medium">{delivery.freeDeliveryThreshold.toLocaleString()} DA</span>
                  </div>
                )}
                <div className="pt-2">
                  {delivery.active ? (
                    <Badge className="bg-green-600">Active</Badge>
                  ) : (
                    <Badge variant="secondary">Inactive</Badge>
                  )}
                </div>
              </CardContent>
              <CardFooter className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 bg-transparent"
                  onClick={() => handleOpenDialog(delivery)}
                >
                  <Pencil className="h-4 w-4 mr-2" />
                  Modifier
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setDeliveryToDelete(delivery.id)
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

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingDelivery ? "Modifier l'entreprise" : "Ajouter une entreprise"}</DialogTitle>
            <DialogDescription>
              {editingDelivery ? "Modifiez les informations de l'entreprise de livraison" : "Ajoutez une nouvelle entreprise de livraison"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Nom de l'entreprise *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ex: Yalidine"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="code">Code *</Label>
                <Input
                  id="code"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  placeholder="Ex: YLD"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Description de l'entreprise de livraison"
                rows={3}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="estimatedDeliveryDays">Délai de livraison (jours) *</Label>
                <Input
                  id="estimatedDeliveryDays"
                  type="number"
                  min="1"
                  value={formData.estimatedDeliveryDays}
                  onChange={(e) => setFormData({ ...formData, estimatedDeliveryDays: e.target.value })}
                  placeholder="Ex: 3"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="baseFee">Frais de base (DA)</Label>
                <Input
                  id="baseFee"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.baseFee}
                  onChange={(e) => setFormData({ ...formData, baseFee: e.target.value })}
                  placeholder="Ex: 500"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="freeDeliveryThreshold">Seuil livraison gratuite (DA)</Label>
                <Input
                  id="freeDeliveryThreshold"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.freeDeliveryThreshold}
                  onChange={(e) => setFormData({ ...formData, freeDeliveryThreshold: e.target.value })}
                  placeholder="Ex: 10000"
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="active">Entreprise active</Label>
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
                {loading ? "..." : editingDelivery ? "Mettre à jour" : "Ajouter"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="bg-white dark:bg-slate-900 border-2 border-red-200 dark:border-red-800 shadow-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <AlertCircle className="h-5 w-5" />
              Confirmer la suppression
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base text-gray-700 dark:text-gray-300">
              Cette action est irréversible. L'entreprise de livraison sera définitivement supprimée.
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

