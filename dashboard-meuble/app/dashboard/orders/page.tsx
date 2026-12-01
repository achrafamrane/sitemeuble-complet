"use client"
import { useState, useEffect, useMemo } from "react"
import { useAppSelector, useAppDispatch } from "@/lib/hooks"
import { 
  fetchOrders,
  fetchOrdersByStatus,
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
import { Search, Eye, Trash2, Download, RefreshCw, Loader2, ShoppingCart, Clock, CalendarDays, DollarSign, AlertCircle, FileText, MessageCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { downloadOrdersPdfByEmail, downloadOrdersPdfByPhone, downloadOrderPdf, downloadOrdersReportPdf } from "@/lib/api/orders"
import { useOrderNotifications } from "@/hooks/useOrderNotifications"

export default function OrdersPage() {
  const dispatch = useAppDispatch()
  const { 
    items: orders, 
    loading, 
    error, 
    totalPages, 
    currentPage, 
    totalElements,
    pageSize 
  } = useAppSelector((state) => state.orders)
  const { items: products } = useAppSelector((state) => state.products)
  const { toast } = useToast()
  
  // Enable WebSocket notifications for real-time order updates
  const { isConnected } = useOrderNotifications(true)

  const [mounted, setMounted] = useState(false)
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(10)
  const [searchQuery, setSearchQuery] = useState("")
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("")
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [filterPeriod, setFilterPeriod] = useState<string>("all")
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [orderToDelete, setOrderToDelete] = useState<string | null>(null)
  const [today, setToday] = useState("")
  const [thisMonth, setThisMonth] = useState("")
  const [loadingPdf, setLoadingPdf] = useState<{ type: 'email' | 'phone' | 'single' | 'report'; value: string } | null>(null)

  useEffect(() => {
    setMounted(true)
    setToday(new Date().toISOString().split("T")[0])
    setThisMonth(new Date().toISOString().slice(0, 7))
  }, [])

  // Debounce search query to avoid too many API calls
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery)
      setPage(0) // Reset to first page when search changes
    }, 300) // 300ms debounce
    
    return () => clearTimeout(timeoutId)
  }, [searchQuery])

  // Fetch orders when page, size, filterStatus, or debouncedSearchQuery changes
  useEffect(() => {
    if (!mounted) return
    const searchParam = debouncedSearchQuery.trim() || undefined
    const statusParam = filterStatus === "all" ? undefined : filterStatus
    dispatch(fetchOrders({ page, size, search: searchParam, status: statusParam }))
  }, [dispatch, page, size, filterStatus, debouncedSearchQuery, mounted])

  // Fetch products once - only if not already loaded
  useEffect(() => {
    // Only fetch if products list is empty to avoid redundant calls
    if (products.length === 0) {
      dispatch(fetchProducts({ page: 0, size: 100 }))
    }
  }, [dispatch, products.length])

  useEffect(() => {
    if (error) {
      toast({
        title: "Erreur",
        description: error,
        variant: "destructive",
      })
    }
  }, [error, toast])

  // Client-side filtering for period only (search and status are handled server-side) - memoized
  const filteredOrders = useMemo(() => 
    orders.filter((order) => {
      const matchesPeriod =
        filterPeriod === "all" ||
        (filterPeriod === "today" && order.createdAt && order.createdAt.startsWith(today)) ||
        (filterPeriod === "month" && order.createdAt && order.createdAt.startsWith(thisMonth))
      return matchesPeriod
    }),
    [orders, filterPeriod, today, thisMonth]
  )

  // For stats, we need all orders - memoized
  const todayOrders = useMemo(() => 
    orders.filter((o) => o.createdAt && o.createdAt.startsWith(today)),
    [orders, today]
  )
  const monthOrders = useMemo(() => 
    orders.filter((o) => o.createdAt && o.createdAt.startsWith(thisMonth)),
    [orders, thisMonth]
  )
  const totalRevenue = useMemo(() => 
    orders.reduce((sum, o) => sum + o.total, 0),
    [orders]
  )

  const handleStatusChange = async (orderId: number, newStatus: Order["status"]) => {
    try {
      await dispatch(updateOrderStatus({ id: orderId, status: newStatus })).unwrap()
      toast({
        title: "Statut mis à jour",
        description: "Le statut de la commande a été mis à jour.",
      })
      // Refresh current page after status update
      const searchParam = debouncedSearchQuery.trim() || undefined
      const statusParam = filterStatus === "all" ? undefined : filterStatus
      dispatch(fetchOrders({ page, size, search: searchParam, status: statusParam }))
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error || "Impossible de mettre à jour le statut.",
        variant: "destructive",
      })
    }
  }

  const openWhatsAppChat = (order: Order) => {
    const phone = order.deliveryTelephone || (order as any).telephone || ""
    let cleanPhone = phone.replace(/\D/g, "")
    if (cleanPhone.startsWith("0") && cleanPhone.length === 10) {
      cleanPhone = "213" + cleanPhone.substring(1)
    }
    if (!cleanPhone) {
      toast({
        title: "Numéro manquant",
        description: "Le client n'a pas renseigné de numéro de téléphone valide.",
        variant: "destructive",
      })
      return
    }
    const customerName = `${order.deliveryPrenom || ""} ${order.deliveryNom || ""}`.trim() || "Client"
    const message = `Bonjour ${customerName},\nConcernant votre commande #${order.orderNumber || order.id} chez Amrane Meuble (${order.total.toLocaleString()} DA) :\n`
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`
    window.open(url, "_blank")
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
        // Refresh current page after deletion
        const searchParam = debouncedSearchQuery.trim() || undefined
        const statusParam = filterStatus === "all" ? undefined : filterStatus
        dispatch(fetchOrders({ page, size, search: searchParam, status: statusParam }))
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
    const searchParam = debouncedSearchQuery.trim() || undefined
    const statusParam = filterStatus === "all" ? undefined : filterStatus
    dispatch(fetchOrders({ page, size, search: searchParam, status: statusParam }))
    toast({
      title: "Actualisation",
      description: "Les données ont été actualisées.",
    })
  }

  const handlePageChange = (newPage: number) => {
    setPage(newPage)
  }

  const handlePageSizeChange = (newSize: number) => {
    setSize(newSize)
    setPage(0)
  }

  const handleFilterStatusChange = (value: string) => {
    setFilterStatus(value)
    setPage(0) // Reset to first page when filter changes
  }

  // Handle search change
  const handleSearchChange = (value: string) => {
    setSearchQuery(value)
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
      o.deliveryWilayaName || o.deliveryWilaya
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

  const handleDownloadPdfByEmail = async (email: string) => {
    if (!email) {
      toast({
        title: "Erreur",
        description: "Email non disponible pour cette commande.",
        variant: "destructive",
      })
      return
    }

    setLoadingPdf({ type: 'email', value: email })
    try {
      const blob = await downloadOrdersPdfByEmail(email)
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `commandes_${email}.pdf`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      toast({
        title: "PDF téléchargé",
        description: "Le PDF des commandes a été téléchargé.",
      })
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error?.message || "Impossible de générer le PDF.",
        variant: "destructive",
      })
    } finally {
      setLoadingPdf(null)
    }
  }

  const handleDownloadPdfByPhone = async (phone: string) => {
    if (!phone) {
      toast({
        title: "Erreur",
        description: "Téléphone non disponible pour cette commande.",
        variant: "destructive",
      })
      return
    }

    setLoadingPdf({ type: 'phone', value: phone })
    try {
      const blob = await downloadOrdersPdfByPhone(phone)
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `commandes_${phone}.pdf`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      toast({
        title: "PDF téléchargé",
        description: "Le PDF des commandes a été téléchargé.",
      })
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error?.message || "Impossible de générer le PDF.",
        variant: "destructive",
      })
    } finally {
      setLoadingPdf(null)
    }
  }

  const handleDownloadSingleOrderPdf = async (order: any) => {
    if (!order?.id) return

    setLoadingPdf({ type: 'single', value: String(order.id) })
    try {
      const blob = await downloadOrderPdf(order.id, order.orderNumber)
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `bon_de_commande_${order.orderNumber || order.id}.pdf`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      toast({
        title: "PDF téléchargé",
        description: `Le bon de commande ${order.orderNumber || order.id} a été téléchargé avec succès.`,
      })
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error?.message || "Impossible de générer le bon de commande PDF.",
        variant: "destructive",
      })
    } finally {
      setLoadingPdf(null)
    }
  }

  const handleDownloadReportPdf = async () => {
    setLoadingPdf({ type: 'report', value: 'all' })
    try {
      const blob = await downloadOrdersReportPdf(filterStatus, searchQuery)
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = "rapport_commandes.pdf"
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      toast({
        title: "Rapport PDF téléchargé",
        description: "Le rapport consolidé des commandes a été généré avec succès.",
      })
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error?.message || "Impossible de générer le rapport PDF.",
        variant: "destructive",
      })
    } finally {
      setLoadingPdf(null)
    }
  }

  const getStatusBadge = (status: Order["status"]) => {
    switch (status) {
      case "PENDING":
        return <Badge variant="secondary" className="font-bold shadow-md px-3 py-1 bg-gradient-to-r from-slate-500 to-slate-600 text-white">En attente</Badge>
      case "CONFIRMED":
        return <Badge className="font-bold shadow-md px-3 py-1 bg-gradient-to-r from-blue-600 to-indigo-600">Confirmée</Badge>
      case "CANCELLED":
        return <Badge variant="destructive" className="font-bold shadow-md px-3 py-1 bg-gradient-to-r from-red-600 to-rose-600">Annulée</Badge>
      default:
        // For any other status, show a generic badge
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const selectedOrderData = orders.find((o) => String(o.id) === selectedOrder)

  // Prevent hydration mismatch by not rendering until mounted on client
  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-balance">Commandes</h1>
          <p className="text-muted-foreground text-xs sm:text-sm mt-0.5">Gérez toutes vos commandes</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <Button variant="outline" size="sm" onClick={handleRefresh} disabled={loading} className="flex-1 sm:flex-initial text-xs sm:text-sm h-9">
            <RefreshCw className={`h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2 ${loading ? "animate-spin" : ""}`} />
            Actualiser
          </Button>
          <Button variant="outline" size="sm" onClick={exportToCSV} className="flex-1 sm:flex-initial text-xs sm:text-sm h-9">
            <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
            CSV
          </Button>
          <Button
            variant="default"
            size="sm"
            className="w-full sm:w-auto flex-1 sm:flex-initial text-xs sm:text-sm h-9 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white shadow-md"
            onClick={handleDownloadReportPdf}
            disabled={loadingPdf?.type === 'report'}
          >
            {loadingPdf?.type === 'report' ? (
              <Loader2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2 animate-spin" />
            ) : (
              <FileText className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
            )}
            Rapport PDF
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        <Card className="overflow-hidden border-blue-100 dark:border-blue-900/50 hover:border-blue-300 transition-all hover:shadow-md group">
          <div className="h-1 bg-gradient-to-r from-blue-500 to-indigo-600" />
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] sm:text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Total</p>
                <h3 className="text-lg sm:text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  {orders.length}
                </h3>
              </div>
              <div className="p-1.5 sm:p-2 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 shadow-sm group-hover:scale-105 transition-all">
                <ShoppingCart className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="overflow-hidden border-green-100 dark:border-green-900/50 hover:border-green-300 transition-all hover:shadow-md group">
          <div className="h-1 bg-gradient-to-r from-green-500 to-emerald-600" />
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] sm:text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Aujourd'hui</p>
                <h3 className="text-lg sm:text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                  {todayOrders.length}
                </h3>
              </div>
              <div className="p-1.5 sm:p-2 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 shadow-sm group-hover:scale-105 transition-all">
                <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="overflow-hidden border-purple-100 dark:border-purple-900/50 hover:border-purple-300 transition-all hover:shadow-md group">
          <div className="h-1 bg-gradient-to-r from-purple-500 to-violet-600" />
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] sm:text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Ce mois</p>
                <h3 className="text-lg sm:text-2xl font-bold bg-gradient-to-r from-purple-600 to-violet-600 bg-clip-text text-transparent">
                  {monthOrders.length}
                </h3>
              </div>
              <div className="p-1.5 sm:p-2 rounded-lg bg-gradient-to-br from-purple-500 to-violet-600 shadow-sm group-hover:scale-105 transition-all">
                <CalendarDays className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="overflow-hidden border-amber-100 dark:border-amber-900/50 hover:border-amber-300 transition-all hover:shadow-md group">
          <div className="h-1 bg-gradient-to-r from-amber-500 to-orange-600" />
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] sm:text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Revenu Total</p>
                <h3 className="text-lg sm:text-2xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                  {totalRevenue.toLocaleString()} DA
                </h3>
              </div>
              <div className="p-1.5 sm:p-2 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 shadow-sm group-hover:scale-105 transition-all">
                <DollarSign className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Orders List */}
      <Card className="border-none shadow-xl bg-gradient-to-br from-background via-background to-primary/5">
        <CardHeader className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-b border-primary/10 backdrop-blur-sm p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Liste des commandes
              </CardTitle>
              <CardDescription className="mt-1 text-xs text-muted-foreground/70">
                Recherchez et filtrez vos commandes
              </CardDescription>
            </div>
            <div className="flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-primary/5 rounded-full border border-primary/20">
              <span className="font-bold text-primary text-base sm:text-lg">{totalElements}</span>
              <span className="text-xs sm:text-sm text-muted-foreground">commande{totalElements > 1 ? 's' : ''}</span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0 bg-gradient-to-b from-transparent to-muted/20">
          <div className="p-3.5 sm:p-6">
            <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-4 mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Rechercher par nom, email, téléphone, wilaya, commune..."
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="pl-9 text-xs sm:text-sm h-9 sm:h-10"
                />
              </div>
              <div className="grid grid-cols-2 sm:flex gap-2 sm:gap-3">
                <Select value={filterStatus} onValueChange={handleFilterStatusChange}>
                  <SelectTrigger className="w-full sm:w-[160px] text-xs sm:text-sm h-9 sm:h-10">
                    <SelectValue placeholder="Statut" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous statuts</SelectItem>
                    <SelectItem value="PENDING">En attente</SelectItem>
                    <SelectItem value="CONFIRMED">Confirmée</SelectItem>
                    <SelectItem value="CANCELLED">Annulée</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterPeriod} onValueChange={setFilterPeriod}>
                  <SelectTrigger className="w-full sm:w-[160px] text-xs sm:text-sm h-9 sm:h-10">
                    <SelectValue placeholder="Période" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes périodes</SelectItem>
                    <SelectItem value="today">Aujourd'hui</SelectItem>
                    <SelectItem value="month">Ce mois</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

          {/* Mobile Cards View */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {loading && filteredOrders.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground text-sm">
                Chargement des commandes...
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground text-sm">
                Aucune commande trouvée
              </div>
            ) : (
              filteredOrders.map((order) => (
                <div
                  key={`mobile-order-${order.id}`}
                  className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 shadow-sm space-y-3"
                >
                  {/* Top Bar: Order ID + Status Select */}
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
                    <span className="font-bold text-primary text-sm sm:text-base">
                      #{order.orderNumber || order.id}
                    </span>
                    <Select
                      value={order.status}
                      onValueChange={(value: Order["status"]) => handleStatusChange(order.id, value)}
                    >
                      <SelectTrigger className="w-[125px] h-8 text-xs border-blue-200 dark:border-blue-800 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 font-medium">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PENDING">En attente</SelectItem>
                        <SelectItem value="CONFIRMED">Confirmée</SelectItem>
                        <SelectItem value="CANCELLED">Annulée</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Client Info */}
                  <div className="space-y-1">
                    <p className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
                      {order.deliveryNom} {order.deliveryPrenom}
                    </p>
                    {order.deliveryTelephone && (
                      <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 font-mono">
                        <a href={`tel:${order.deliveryTelephone}`} className="hover:underline">
                          {order.deliveryTelephone}
                        </a>
                      </div>
                    )}
                    {order.deliveryEmail && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {order.deliveryEmail}
                      </p>
                    )}
                  </div>

                  {/* Wilaya, Date & Total */}
                  <div className="flex items-center justify-between gap-2 bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-lg text-xs">
                    <div>
                      <Badge variant="outline" className="font-medium text-[11px] bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800">
                        {order.deliveryWilayaName || order.deliveryWilaya || "Wilaya"}
                      </Badge>
                      <p className="text-[11px] text-muted-foreground mt-1">
                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString("fr-FR") : '-'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] text-muted-foreground font-medium">Montant total</p>
                      <p className="font-bold text-base bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                        {order.total.toLocaleString()} DA
                      </p>
                    </div>
                  </div>

                  {/* Actions buttons */}
                  <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-slate-100 dark:border-slate-800">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedOrder(String(order.id))}
                      className="flex-1 h-8 text-xs gap-1 text-blue-600 border-blue-200 hover:bg-blue-50 dark:hover:bg-blue-950"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Détails
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownloadSingleOrderPdf(order)}
                      disabled={loadingPdf?.type === 'single' && loadingPdf?.value === String(order.id)}
                      className="flex-1 h-8 text-xs gap-1 text-amber-700 border-amber-200 hover:bg-amber-50 dark:hover:bg-amber-950"
                    >
                      {loadingPdf?.type === 'single' && loadingPdf?.value === String(order.id) ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <FileText className="h-3.5 w-3.5 text-amber-600" />
                      )}
                      Bon PDF
                    </Button>
                    {(order.deliveryTelephone || (order as any).telephone) && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openWhatsAppChat(order)}
                        className="h-8 px-2.5 text-xs text-emerald-600 border-emerald-200 hover:bg-emerald-50 dark:hover:bg-emerald-950"
                        title="WhatsApp"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setOrderToDelete(String(order.id))
                        setIsDeleteDialogOpen(true)
                      }}
                      className="h-8 px-2.5 text-xs text-red-600 border-red-200 hover:bg-red-50 dark:hover:bg-red-950"
                      title="Supprimer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto bg-gradient-to-br from-white via-blue-50/20 to-indigo-50/30 dark:from-slate-950 dark:via-blue-950/20 dark:to-indigo-950/30 backdrop-blur-sm rounded-lg">
            <Table>
              <TableHeader>
                <TableRow className="bg-gradient-to-r from-yellow-400 via-yellow-200 to-white hover:from-yellow-500 hover:via-yellow-300 hover:to-yellow-50 border-0 shadow-lg">
                  <TableHead className="font-bold text-slate-900 h-12">ID</TableHead>
                  <TableHead className="font-bold text-slate-900">Client</TableHead>
                  <TableHead className="font-bold text-slate-900">Email</TableHead>
                  <TableHead className="font-bold text-slate-900">Téléphone</TableHead>
                  <TableHead className="font-bold text-slate-900">Total</TableHead>
                  <TableHead className="font-bold text-slate-900">Wilaya</TableHead>
                  <TableHead className="font-bold text-slate-900">Date</TableHead>
                  <TableHead className="font-bold text-slate-900">Statut</TableHead>
                  <TableHead className="text-right font-bold text-slate-900">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading && filteredOrders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center text-muted-foreground h-32">
                      Chargement...
                    </TableCell>
                  </TableRow>
                ) : filteredOrders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center text-muted-foreground h-32">
                      Aucune commande trouvée
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredOrders.map((order, index) => (
                    <TableRow 
                      key={order.id}
                      className={`
                        hover:bg-gradient-to-r hover:from-blue-50 hover:via-indigo-50/50 hover:to-purple-50/30 
                        dark:hover:from-blue-950/30 dark:hover:via-indigo-950/20 dark:hover:to-purple-950/10
                        transition-all duration-300 group 
                        border-b border-slate-200/60 dark:border-slate-700/60
                        hover:border-blue-300 dark:hover:border-blue-700
                        hover:shadow-md hover:shadow-blue-100/50 dark:hover:shadow-blue-900/20
                        ${index % 2 === 0 ? 'bg-white dark:bg-slate-900' : 'bg-slate-50/50 dark:bg-slate-900/50'}
                      `}
                    >
                      <TableCell className="font-bold text-primary py-4">#{order.orderNumber || order.id}</TableCell>
                      <TableCell className="font-semibold py-4">{order.deliveryNom} {order.deliveryPrenom}</TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-400 py-4">{order.deliveryEmail}</TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-400 py-4 font-mono">
                        {order.deliveryTelephone || '-'}
                      </TableCell>
                      <TableCell className="font-bold text-lg bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent py-4">
                        {order.total.toLocaleString()} DA
                      </TableCell>
                      <TableCell className="py-4">
                        <Badge variant="outline" className="font-medium bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/50 dark:to-indigo-950/50 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 shadow-sm">
                          {order.deliveryWilayaName || order.deliveryWilaya}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-slate-700 dark:text-slate-300 py-4">
                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString("fr-FR") : '-'}
                      </TableCell>
                      <TableCell className="py-4">
                        <Select
                          value={order.status}
                          onValueChange={(value: Order["status"]) => handleStatusChange(order.id, value)}
                        >
                          <SelectTrigger className="w-[140px] border-blue-200 dark:border-blue-800 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 hover:from-blue-100 hover:to-indigo-100 dark:hover:from-blue-900 dark:hover:to-indigo-900 transition-all shadow-sm font-medium">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="PENDING">En attente</SelectItem>
                            <SelectItem value="CONFIRMED">Confirmée</SelectItem>
                            <SelectItem value="CANCELLED">Annulée</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-right py-4">
                        <div className="flex justify-end gap-1">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => setSelectedOrder(String(order.id))}
                            className="h-9 w-9 rounded-lg hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-950 dark:hover:text-blue-400 transition-all"
                            title="Voir les détails"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDownloadSingleOrderPdf(order)}
                            disabled={loadingPdf?.type === 'single' && loadingPdf?.value === String(order.id)}
                            className="h-9 w-9 rounded-lg hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-950 dark:hover:text-amber-400 transition-all"
                            title={`Télécharger Bon de Commande PDF (${order.orderNumber || order.id})`}
                          >
                            {loadingPdf?.type === 'single' && loadingPdf?.value === String(order.id) ? (
                              <Loader2 className="h-4 w-4 animate-spin text-amber-600" />
                            ) : (
                              <FileText className="h-4 w-4 text-amber-600" />
                            )}
                          </Button>
                          {order.deliveryEmail && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDownloadPdfByEmail(order.deliveryEmail)}
                              disabled={loadingPdf?.type === 'email' && loadingPdf?.value === order.deliveryEmail}
                              className="h-9 w-9 rounded-lg hover:bg-green-50 hover:text-green-600 dark:hover:bg-green-950 dark:hover:text-green-400 transition-all"
                              title={`Télécharger PDF de toutes les commandes pour ${order.deliveryEmail}`}
                            >
                              {loadingPdf?.type === 'email' && loadingPdf?.value === order.deliveryEmail ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Download className="h-4 w-4" />
                              )}
                            </Button>
                          )}
                          {order.deliveryTelephone && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDownloadPdfByPhone(order.deliveryTelephone)}
                              disabled={loadingPdf?.type === 'phone' && loadingPdf?.value === order.deliveryTelephone}
                              className="h-9 w-9 rounded-lg hover:bg-green-50 hover:text-green-600 dark:hover:bg-green-950 dark:hover:text-green-400 transition-all"
                              title={`Télécharger PDF de toutes les commandes pour ${order.deliveryTelephone}`}
                            >
                              {loadingPdf?.type === 'phone' && loadingPdf?.value === order.deliveryTelephone ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Download className="h-4 w-4" />
                              )}
                            </Button>
                          )}
                          {(order.deliveryTelephone || (order as any).telephone) && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => openWhatsAppChat(order)}
                              className="h-9 w-9 rounded-lg hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-emerald-950 dark:hover:text-emerald-400 transition-all"
                              title={`Contacter le client sur WhatsApp (${order.deliveryTelephone || (order as any).telephone})`}
                            >
                              <MessageCircle className="h-4 w-4 text-emerald-600" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setOrderToDelete(String(order.id))
                              setIsDeleteDialogOpen(true)
                            }}
                            className="h-9 w-9 rounded-lg hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950 dark:hover:text-red-400 transition-all"
                            title="Supprimer"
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
          
          {/* Pagination Controls */}
          <div className="border-t border-primary/10 bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 dark:from-slate-900 dark:via-blue-950/30 dark:to-indigo-950/20 backdrop-blur-sm p-3.5 sm:px-6 sm:py-5 mt-4 rounded-lg">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 sm:gap-2 text-xs sm:text-sm">
                <span className="text-muted-foreground">Affichage</span>
                <div className="px-2.5 sm:px-3 py-1 bg-gradient-to-r from-yellow-100 to-yellow-50 dark:from-yellow-900/50 dark:to-yellow-800/50 rounded-full border border-yellow-200 dark:border-yellow-800 shadow-sm">
                  <span className="font-bold text-yellow-700 dark:text-yellow-300">
                    {currentPage * pageSize + 1} - {Math.min((currentPage + 1) * pageSize, totalElements)}
                  </span>
                </div>
                <span className="text-muted-foreground">sur</span>
                <div className="px-2.5 sm:px-3 py-1 bg-gradient-to-r from-yellow-100 to-yellow-50 dark:from-yellow-900/50 dark:to-yellow-800/50 rounded-full border border-yellow-200 dark:border-yellow-800 shadow-sm">
                  <span className="font-bold text-yellow-700 dark:text-yellow-300">{totalElements}</span>
                </div>
                <span className="text-muted-foreground">commandes</span>
              </div>
              <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2 sm:gap-3 w-full sm:w-auto">
                <div className="flex items-center gap-1.5 sm:gap-2 bg-white/80 dark:bg-slate-900/80 rounded-xl px-2.5 sm:px-3 py-1.5 border border-slate-200 dark:border-slate-700 shadow-sm">
                  <span className="text-xs sm:text-sm text-muted-foreground whitespace-nowrap">Par page:</span>
                  <Select value={size.toString()} onValueChange={(value) => handlePageSizeChange(Number(value))}>
                    <SelectTrigger className="w-[68px] sm:w-[75px] h-8 text-xs sm:text-sm border-yellow-200 dark:border-yellow-800 bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-yellow-950 dark:to-yellow-900 hover:from-yellow-100 hover:to-yellow-200 dark:hover:from-yellow-900 dark:hover:to-yellow-800 transition-all shadow-sm font-medium text-yellow-700 dark:text-yellow-300">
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
                <div className="flex items-center gap-1.5 sm:gap-2 bg-white/80 dark:bg-slate-900/80 rounded-xl px-2 py-1.5 border border-slate-200 dark:border-slate-700 shadow-md">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 0 || loading}
                    className="h-8 sm:h-9 px-3 sm:px-5 text-xs sm:text-sm font-semibold bg-gradient-to-r from-yellow-400 to-yellow-300 hover:from-yellow-500 hover:to-yellow-400 text-slate-900 border-0 disabled:from-slate-300 disabled:to-slate-400 dark:disabled:from-slate-700 dark:disabled:to-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-all shadow-md active:scale-95"
                  >
                    Précédent
                  </Button>
                  <div className="flex items-center gap-1.5 px-2.5 sm:px-4 py-1 sm:py-2 bg-gradient-to-br from-yellow-100 via-yellow-50 to-white dark:from-yellow-900/60 dark:via-yellow-800/40 dark:to-yellow-900/60 rounded-lg border-2 border-yellow-300 dark:border-yellow-700 shadow-sm text-xs sm:text-sm">
                    <span className="font-medium text-slate-600 dark:text-slate-400">Page</span>
                    <span className="text-sm sm:text-lg font-bold text-yellow-700 dark:text-yellow-300 min-w-[18px] text-center">{currentPage + 1}</span>
                    <span className="font-medium text-slate-400 dark:text-slate-500">/</span>
                    <span className="text-sm sm:text-lg font-semibold text-slate-700 dark:text-slate-300">{totalPages || 1}</span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage >= totalPages - 1 || loading}
                    className="h-8 sm:h-9 px-3 sm:px-5 text-xs sm:text-sm font-semibold bg-gradient-to-r from-yellow-400 to-yellow-300 hover:from-yellow-500 hover:to-yellow-400 text-slate-900 border-0 disabled:from-slate-300 disabled:to-slate-400 dark:disabled:from-slate-700 dark:disabled:to-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-all shadow-md active:scale-95"
                  >
                    Suivant
                  </Button>
                </div>
              </div>
            </div>
          </div>
          </div>
        </CardContent>
      </Card>

      {/* View Order Dialog */}
      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="w-[95vw] sm:max-w-3xl max-h-[90vh] overflow-y-auto p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-lg sm:text-xl font-bold">
              Détails de la commande #{selectedOrderData?.orderNumber || selectedOrder}
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">
              Informations complètes de la commande
            </DialogDescription>
          </DialogHeader>
          {selectedOrderData && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 bg-slate-50 dark:bg-slate-800/50 p-3 sm:p-4 rounded-xl">
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-semibold">Client</p>
                  <p className="text-sm font-medium mt-0.5">{selectedOrderData.deliveryNom} {selectedOrderData.deliveryPrenom}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-semibold">Email</p>
                  <p className="text-sm font-medium mt-0.5 truncate">{selectedOrderData.deliveryEmail || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-semibold">Téléphone</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <p className="text-sm font-medium font-mono">{selectedOrderData.deliveryTelephone || '-'}</p>
                    {selectedOrderData.deliveryTelephone && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-emerald-600"
                        onClick={() => openWhatsAppChat(selectedOrderData)}
                        title="WhatsApp"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-semibold">Wilaya</p>
                  <p className="text-sm font-medium mt-0.5">{selectedOrderData.deliveryWilayaName || selectedOrderData.deliveryWilaya}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-semibold">Commune</p>
                  <p className="text-sm font-medium mt-0.5">{selectedOrderData.deliveryCommune || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-semibold">Adresse</p>
                  <p className="text-sm font-medium mt-0.5">{selectedOrderData.deliveryAdresse || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-semibold">Date</p>
                  <p className="text-sm font-medium mt-0.5">{selectedOrderData.createdAt ? new Date(selectedOrderData.createdAt).toLocaleString("fr-FR") : '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-semibold">Statut</p>
                  <div className="mt-1">{getStatusBadge(selectedOrderData.status)}</div>
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold mb-2">Articles commandés ({selectedOrderData.items.length})</p>
                <div className="border border-slate-200 dark:border-slate-800 rounded-lg divide-y divide-slate-200 dark:divide-slate-800 overflow-hidden">
                  {selectedOrderData.items.map((item, index) => {
                    const isProduct = !!item.product
                    const isPack = !!item.pack
                    const itemName = isProduct ? item.product!.name : (isPack ? item.pack!.name : 'Article inconnu')
                    const itemImage = isProduct ? item.product!.image : (isPack ? item.pack!.image : null)
                    
                    return (
                      <div key={index} className="p-3 sm:p-4 flex items-start gap-3 sm:gap-4 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                        {/* Product/Pack Image */}
                        {itemImage && !itemImage.includes('placeholder.svg') ? (
                          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700 flex-shrink-0 border border-slate-200 dark:border-slate-700 shadow-sm">
                            <img 
                              src={itemImage} 
                              alt={itemName}
                              className="h-full w-full object-cover"
                              onError={(e) => {
                                e.currentTarget.onerror = null
                                e.currentTarget.src = '/placeholder.svg'
                              }}
                            />
                          </div>
                        ) : (
                          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700 flex-shrink-0 border border-slate-200 dark:border-slate-700 flex items-center justify-center">
                            <ShoppingCart className="h-6 w-6 text-slate-400" />
                          </div>
                        )}
                        
                        {/* Item Details */}
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1 sm:gap-2">
                            <div className="flex-1">
                              <p className="text-sm font-medium line-clamp-2">{itemName}</p>
                              <div className="flex items-center gap-2 mt-1">
                                {isProduct && (
                                  <span className="text-[11px] px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300">
                                    Produit
                                  </span>
                                )}
                                {isPack && (
                                  <span className="text-[11px] px-2 py-0.5 rounded bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300">
                                    Pack
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground mt-1">Quantité: <span className="font-semibold text-slate-800 dark:text-slate-200">{item.quantity}</span></p>
                              {item.selectedColor && (
                                <p className="text-xs text-muted-foreground">Couleur: {item.selectedColor}</p>
                              )}
                              {isProduct && item.product!.category && (
                                <p className="text-xs text-muted-foreground">Catégorie: {item.product!.category}</p>
                              )}
                            </div>
                            <div className="text-left sm:text-right mt-1 sm:mt-0">
                              <p className="text-sm font-semibold text-green-600 dark:text-green-400">
                                {item.totalPrice.toLocaleString()} DA
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {item.unitPrice.toLocaleString()} DA × {item.quantity}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
              {selectedOrderData.shippingCost && (
                <div className="flex justify-between items-center pt-2 border-t">
                  <p className="text-sm font-medium">Frais de livraison</p>
                  <p className="text-sm font-medium">{selectedOrderData.shippingCost.toLocaleString()} DA</p>
                </div>
              )}
              <div className="flex justify-between items-center pt-3 border-t">
                <p className="text-base sm:text-lg font-semibold">Total</p>
                <p className="text-xl sm:text-2xl font-bold text-primary">{selectedOrderData.total.toLocaleString()} DA</p>
              </div>
              <div className="pt-2">
                <Button
                  className="w-full bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-semibold py-2.5 shadow-md hover:shadow-lg transition-all text-xs sm:text-sm"
                  onClick={() => handleDownloadSingleOrderPdf(selectedOrderData)}
                  disabled={loadingPdf?.type === 'single' && loadingPdf?.value === String(selectedOrderData.id)}
                >
                  {loadingPdf?.type === 'single' && loadingPdf?.value === String(selectedOrderData.id) ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <FileText className="h-4 w-4 mr-2" />
                  )}
                  Télécharger le Bon de Commande (PDF)
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="w-[95vw] sm:max-w-[500px] bg-white dark:bg-slate-900 border-2 border-red-200 dark:border-red-800 shadow-2xl p-4 sm:p-6">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-base sm:text-lg text-red-600 dark:text-red-400">
              <AlertCircle className="h-5 w-5" />
              Confirmer la suppression
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs sm:text-sm text-gray-700 dark:text-gray-300">
              Cette action est irréversible. La commande sera définitivement supprimée.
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

