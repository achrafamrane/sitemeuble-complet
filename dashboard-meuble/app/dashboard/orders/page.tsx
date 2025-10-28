"use client"
import { useState, useEffect } from "react"
import { useAppSelector, useAppDispatch } from "@/lib/hooks"
import { 
  fetchOrders,
  updateOrderStatus, 
  deleteOrder, 
  type Order 
} from "@/lib/features/orders/ordersSlice"
import { fetchProducts } from "@/lib/features/products/productsSlice"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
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
import { Search, Eye, Trash2, Download, RefreshCw } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function OrdersPage() {
  const dispatch = useAppDispatch()
  const { items: orders, loading, error } = useAppSelector((state) => state.orders)
  const { items: products } = useAppSelector((state) => state.products)
  const { toast } = useToast()

  useEffect(() => {
    dispatch(fetchOrders({ page: 0, size: 100 }))
    dispatch(fetchProducts({ page: 0, size: 100 }))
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

  const [searchQuery, setSearchQuery] = useState("")
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [filterPeriod, setFilterPeriod] = useState<string>("all")
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [orderToDelete, setOrderToDelete] = useState<string | null>(null)

  const [today, setToday] = useState("")
  const [thisMonth, setThisMonth] = useState("")

  useEffect(() => {
    setToday(new Date().toISOString().split("T")[0])
    setThisMonth(new Date().toISOString().slice(0, 7))
  }, [])

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.deliveryNom.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.deliveryPrenom.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.deliveryEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (order.orderNumber && order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesStatus = filterStatus === "all" || order.status === filterStatus
    const matchesPeriod =
      filterPeriod === "all" ||
      (filterPeriod === "today" && order.createdAt && order.createdAt.startsWith(today)) ||
      (filterPeriod === "month" && order.createdAt && order.createdAt.startsWith(thisMonth))
    return matchesSearch && matchesStatus && matchesPeriod
  })

  const todayOrders = orders.filter((o) => o.createdAt && o.createdAt.startsWith(today))
  const monthOrders = orders.filter((o) => o.createdAt && o.createdAt.startsWith(thisMonth))
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0)

  const handleStatusChange = async (orderId: number, newStatus: Order["status"]) => {
    try {
      await dispatch(updateOrderStatus({ id: orderId, status: newStatus })).unwrap()
      toast({
        title: "Statut mis à jour",
        description: "Le statut de la commande a été mis à jour.",
      })
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error || "Impossible de mettre à jour le statut.",
        variant: "destructive",
      })
    }
  }

  const handleDelete = async () => {
    if (orderToDelete) {
      try {
        await dispatch(deleteOrder(Number(orderToDelete))).unwrap()
        toast({
          title: "Commande supprimée",
          description: "La commande a été supprimée avec succès.",
          variant: "destructive",
        })
        setIsDeleteDialogOpen(false)
        setOrderToDelete(null)
      } catch (error: any) {
        toast({
          title: "Erreur",
          description: error || "Impossible de supprimer la commande.",
          variant: "destructive",
        })
      }
    }
  }

  const handleRefresh = () => {
    dispatch(fetchOrders({ page: 0, size: 100 }))
  }

  const exportToCSV = () => {
    const headers = ["ID", "Client", "Email", "Téléphone", "Total", "Statut", "Date", "Wilaya"]
    const rows = orders.map((o) => [
      o.orderNumber || o.id, 
      `${o.deliveryNom} ${o.deliveryPrenom}`, 
      o.deliveryEmail,
      o.deliveryTelephone,
      o.total, 
      o.status, 
      o.createdAt || '', 
      o.deliveryWilaya
    ])
    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n")
    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "commandes.csv"
    a.click()
    toast({
      title: "Export réussi",
      description: "Les commandes ont été exportées en CSV.",
    })
  }

  const getStatusBadge = (status: Order["status"]) => {
    switch (status) {
      case "PENDING":
        return <Badge variant="secondary">En attente</Badge>
      case "CONFIRMED":
        return <Badge className="bg-blue-600">Confirmée</Badge>
      case "PROCESSING":
        return <Badge className="bg-yellow-600">En traitement</Badge>
      case "SHIPPED":
        return <Badge className="bg-purple-600">Expédiée</Badge>
      case "DELIVERED":
        return <Badge className="bg-green-600">Livrée</Badge>
      case "CANCELLED":
        return <Badge variant="destructive">Annulée</Badge>
    }
  }

  const selectedOrderData = orders.find((o) => o.id === selectedOrder)

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-balance">Commandes</h1>
          <p className="text-muted-foreground mt-1">Gérez toutes vos commandes</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleRefresh} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Actualiser
          </Button>
          <Button variant="outline" onClick={exportToCSV}>
            <Download className="h-4 w-4 mr-2" />
            Exporter CSV
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Commandes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{orders.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Aujourd'hui</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayOrders.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Ce mois</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{monthOrders.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Revenu Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalRevenue.toLocaleString()} DA</div>
          </CardContent>
        </Card>
      </div>

      {/* Orders List */}
      <Card>
        <CardHeader>
          <CardTitle>Liste des commandes</CardTitle>
          <CardDescription>Recherchez et filtrez vos commandes</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 md:flex-row md:items-center mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Rechercher une commande..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="PENDING">En attente</SelectItem>
                <SelectItem value="CONFIRMED">Confirmée</SelectItem>
                <SelectItem value="PROCESSING">En traitement</SelectItem>
                <SelectItem value="SHIPPED">Expédiée</SelectItem>
                <SelectItem value="DELIVERED">Livrée</SelectItem>
                <SelectItem value="CANCELLED">Annulée</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterPeriod} onValueChange={setFilterPeriod}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Période" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les périodes</SelectItem>
                <SelectItem value="today">Aujourd'hui</SelectItem>
                <SelectItem value="month">Ce mois</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Wilaya</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading && filteredOrders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-muted-foreground">
                      Chargement...
                    </TableCell>
                  </TableRow>
                ) : filteredOrders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-muted-foreground">
                      Aucune commande trouvée
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">#{order.orderNumber || order.id}</TableCell>
                      <TableCell>{order.deliveryNom} {order.deliveryPrenom}</TableCell>
                      <TableCell>{order.deliveryEmail}</TableCell>
                      <TableCell>{order.total.toLocaleString()} DA</TableCell>
                      <TableCell>{order.deliveryWilaya}</TableCell>
                      <TableCell>{order.createdAt ? new Date(order.createdAt).toLocaleDateString("fr-FR") : '-'}</TableCell>
                      <TableCell>
                        <Select
                          value={order.status}
                          onValueChange={(value: Order["status"]) => handleStatusChange(order.id, value)}
                        >
                          <SelectTrigger className="w-[140px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="PENDING">En attente</SelectItem>
                            <SelectItem value="CONFIRMED">Confirmée</SelectItem>
                            <SelectItem value="PROCESSING">En traitement</SelectItem>
                            <SelectItem value="SHIPPED">Expédiée</SelectItem>
                            <SelectItem value="DELIVERED">Livrée</SelectItem>
                            <SelectItem value="CANCELLED">Annulée</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => setSelectedOrder(String(order.id))}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setOrderToDelete(String(order.id))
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

      {/* View Order Dialog */}
      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Détails de la commande #{selectedOrderData?.orderNumber || selectedOrder}</DialogTitle>
            <DialogDescription>Informations complètes de la commande</DialogDescription>
          </DialogHeader>
          {selectedOrderData && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium">Client</p>
                  <p className="text-sm mt-1">{selectedOrderData.deliveryNom} {selectedOrderData.deliveryPrenom}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Email</p>
                  <p className="text-sm mt-1">{selectedOrderData.deliveryEmail}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Téléphone</p>
                  <p className="text-sm mt-1">{selectedOrderData.deliveryTelephone}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Wilaya</p>
                  <p className="text-sm mt-1">{selectedOrderData.deliveryWilaya}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Commune</p>
                  <p className="text-sm mt-1">{selectedOrderData.deliveryCommune}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Adresse</p>
                  <p className="text-sm mt-1">{selectedOrderData.deliveryAdresse}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Date</p>
                  <p className="text-sm mt-1">{selectedOrderData.createdAt ? new Date(selectedOrderData.createdAt).toLocaleString("fr-FR") : '-'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Statut</p>
                  <div className="mt-1">{getStatusBadge(selectedOrderData.status)}</div>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium mb-2">Articles</p>
                <div className="border rounded-lg divide-y">
                  {selectedOrderData.items.map((item, index) => (
                    <div key={index} className="p-3 flex justify-between">
                      <div>
                        <p className="text-sm font-medium">{item.product.name}</p>
                        <p className="text-xs text-muted-foreground">Quantité: {item.quantity}</p>
                        {item.selectedColor && (
                          <p className="text-xs text-muted-foreground">Couleur: {item.selectedColor}</p>
                        )}
                      </div>
                      <p className="text-sm font-medium">{item.totalPrice.toLocaleString()} DA</p>
                    </div>
                  ))}
                </div>
              </div>
              {selectedOrderData.shippingCost && (
                <div className="flex justify-between items-center pt-2 border-t">
                  <p className="text-sm font-medium">Frais de livraison</p>
                  <p className="text-sm font-medium">{selectedOrderData.shippingCost.toLocaleString()} DA</p>
                </div>
              )}
              <div className="flex justify-between items-center pt-4 border-t">
                <p className="text-lg font-semibold">Total</p>
                <p className="text-2xl font-bold text-primary">{selectedOrderData.total.toLocaleString()} DA</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Êtes-vous sûr?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. La commande sera définitivement supprimée.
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

