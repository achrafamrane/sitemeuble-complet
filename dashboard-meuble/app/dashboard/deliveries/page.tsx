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
        name: delivery.name || "",
        code: delivery.code || "",
        description: delivery.description || "",
        estimatedDeliveryDays: delivery.estimatedDeliveryDays != null ? String(delivery.estimatedDeliveryDays) : "",
        freeDeliveryThreshold: delivery.freeDeliveryThreshold != null ? String(delivery.freeDeliveryThreshold) : "",
        baseFee: delivery.baseFee != null ? String(delivery.baseFee) : "",
        active: delivery.active !== undefined ? delivery.active : true,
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
      estimatedDeliveryDays: formData.estimatedDeliveryDays ? parseInt(formData.estimatedDeliveryDays) : 1,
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
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-balance">Entreprises de Livraison</h1>
          <p className="text-muted-foreground text-xs sm:text-sm mt-0.5">Gérez les entreprises de livraison</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <Button variant="outline" size="sm" onClick={handleRefresh} disabled={loading} className="flex-1 sm:flex-initial h-9 text-xs sm:text-sm">
            <RefreshCw className={`h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2 ${loading ? "animate-spin" : ""}`} />
            Actualiser
          </Button>
          <Button onClick={() => handleOpenDialog()} className="flex-1 sm:flex-initial h-9 text-xs sm:text-sm">
            <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
            Ajouter une entreprise
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        <Card className="p-3 sm:p-4">
          <CardHeader className="p-0 pb-1.5 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Total</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-lg sm:text-2xl font-bold">{deliveries.length}</div>
            <p className="text-[10px] sm:text-xs text-muted-foreground">Entreprises</p>
          </CardContent>
        </Card>
        <Card className="p-3 sm:p-4">
          <CardHeader className="p-0 pb-1.5 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium text-emerald-600">Actives</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-lg sm:text-2xl font-bold text-emerald-600">{activeDeliveries}</div>
            <p className="text-[10px] sm:text-xs text-muted-foreground">En service</p>
          </CardContent>
        </Card>
        <Card className="p-3 sm:p-4">
          <CardHeader className="p-0 pb-1.5 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium text-slate-500">Inactives</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-lg sm:text-2xl font-bold text-slate-500">{deliveries.length - activeDeliveries}</div>
            <p className="text-[10px] sm:text-xs text-muted-foreground">Désactivées</p>
          </CardContent>
        </Card>
      </div>

      {/* Deliveries Grid */}
      <div className="grid gap-3 sm:gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {loading && deliveries.length === 0 ? (
          <p className="col-span-full text-center text-muted-foreground py-8 text-sm">Chargement...</p>
        ) : deliveries.length === 0 ? (
          <p className="col-span-full text-center text-muted-foreground py-8 text-sm">Aucune entreprise de livraison trouvée</p>
        ) : (
          deliveries.map((delivery) => (
            <Card key={delivery.id} className="overflow-hidden flex flex-col justify-between border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
              <div>
                <div className={`h-1.5 ${delivery.active ? 'bg-green-600' : 'bg-gray-400'}`} />
                <CardHeader className="p-4 pb-2">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                        <Truck className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
                        <span className="truncate">{delivery.name}</span>
                      </CardTitle>
                      <CardDescription className="mt-1 font-mono text-xs font-semibold text-primary/80 bg-primary/10 inline-block px-2 py-0.5 rounded">
                        {delivery.code}
                      </CardDescription>
                      {delivery.description && (
                        <CardDescription className="mt-2 text-xs line-clamp-2">{delivery.description}</CardDescription>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-4 pt-1 space-y-2.5 text-xs sm:text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Délai estimé</span>
                    <span className="font-medium">
                      {delivery.estimatedDeliveryDays != null ? `${delivery.estimatedDeliveryDays} jour(s)` : '-'}
                    </span>
                  </div>
                  {delivery.baseFee != null && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Frais de base</span>
                      <span className="font-semibold text-primary">{delivery.baseFee.toLocaleString()} DA</span>
                    </div>
                  )}
                  {delivery.freeDeliveryThreshold != null && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Gratuit à partir de</span>
                      <span className="font-semibold text-emerald-600">{delivery.freeDeliveryThreshold.toLocaleString()} DA</span>
                    </div>
                  )}
                  <div className="pt-1">
                    {delivery.active ? (
                      <Badge className="bg-green-600 text-[11px]">Active</Badge>
                    ) : (
                      <Badge variant="secondary" className="text-[11px]">Inactive</Badge>
                    )}
                  </div>
                </CardContent>
              </div>
              <CardFooter className="p-3 sm:p-4 pt-2 border-t border-slate-100 dark:border-slate-800 flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 h-8 sm:h-9 text-xs sm:text-sm bg-transparent"
                  onClick={() => handleOpenDialog(delivery)}
                >
                  <Pencil className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
                  Modifier
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 sm:h-9 px-2.5 text-xs text-red-600 border-red-200 hover:bg-red-50 dark:hover:bg-red-950"
                  onClick={() => {
                    setDeliveryToDelete(delivery.id)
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

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="w-[95vw] sm:max-w-2xl max-h-[90vh] overflow-y-auto p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-lg sm:text-xl font-bold">
              {editingDelivery ? "Modifier l'entreprise" : "Ajouter une entreprise"}
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">
              {editingDelivery ? "Modifiez les informations de l'entreprise de livraison" : "Ajoutez une nouvelle entreprise de livraison"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="name" className="text-xs sm:text-sm">Nom de l'entreprise *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ex: Yalidine"
                  required
                  className="h-9 text-xs sm:text-sm"
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="code" className="text-xs sm:text-sm">Code *</Label>
                <Input
                  id="code"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  placeholder="Ex: YLD"
                  required
                  className="h-9 text-xs sm:text-sm font-mono uppercase"
                />
              </div>
            </div>

            <div className="space-y-1.5 sm:space-y-2">
              <Label htmlFor="description" className="text-xs sm:text-sm">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Description de l'entreprise de livraison"
                rows={3}
                className="text-xs sm:text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="estimatedDeliveryDays" className="text-xs sm:text-sm">Délai (jours) *</Label>
                <Input
                  id="estimatedDeliveryDays"
                  type="number"
                  min="1"
                  value={formData.estimatedDeliveryDays}
                  onChange={(e) => setFormData({ ...formData, estimatedDeliveryDays: e.target.value })}
                  placeholder="Ex: 3"
                  required
                  className="h-9 text-xs sm:text-sm"
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="baseFee" className="text-xs sm:text-sm">Frais de base (DA)</Label>
                <Input
                  id="baseFee"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.baseFee}
                  onChange={(e) => setFormData({ ...formData, baseFee: e.target.value })}
                  placeholder="Ex: 500"
                  className="h-9 text-xs sm:text-sm"
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="freeDeliveryThreshold" className="text-xs sm:text-sm">Gratuit à partir de (DA)</Label>
                <Input
                  id="freeDeliveryThreshold"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.freeDeliveryThreshold}
                  onChange={(e) => setFormData({ ...formData, freeDeliveryThreshold: e.target.value })}
                  placeholder="Ex: 10000"
                  className="h-9 text-xs sm:text-sm"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <Label htmlFor="active" className="text-xs sm:text-sm cursor-pointer">Entreprise active</Label>
              <Switch
                id="active"
                checked={formData.active}
                onCheckedChange={(checked) => setFormData({ ...formData, active: checked })}
              />
            </div>

            <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2 pt-2 sm:pt-4">
              <Button type="button" variant="outline" className="w-full sm:w-auto" onClick={() => setIsDialogOpen(false)}>
                Annuler
              </Button>
              <Button type="submit" className="w-full sm:w-auto" disabled={loading}>
                {loading ? "..." : editingDelivery ? "Mettre à jour" : "Ajouter"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="w-[95vw] sm:max-w-[450px] bg-white dark:bg-slate-900 border-2 border-red-200 dark:border-red-800 shadow-2xl p-4 sm:p-6">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-base sm:text-lg text-red-600 dark:text-red-400">
              <AlertCircle className="h-5 w-5" />
              Confirmer la suppression
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs sm:text-sm text-gray-700 dark:text-gray-300">
              Cette action est irréversible. L'entreprise de livraison sera définitivement supprimée.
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

