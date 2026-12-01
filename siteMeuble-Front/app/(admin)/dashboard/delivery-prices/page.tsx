"use client"

import type React from "react"
import { useState, useEffect, useMemo, useCallback, useRef } from "react"
import { useAppSelector, useAppDispatch } from "@/lib/hooks"
import { store } from "@/lib/store"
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
import { Plus, Pencil, Trash2, Search, Loader2, Power, Package, PackageOpen, MapPin, Globe, DollarSign, AlertCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { getProductsWithoutDeliveryPrices, getPacksWithoutDeliveryPrices, type ItemWithoutPrice } from "@/lib/api/delivery-prices"

const REGIONS = [
  { value: "NORD", label: "Nord" },
  { value: "SUD", label: "Sud" },
  { value: "EST", label: "Est" },
  { value: "OUEST", label: "Ouest" },
]

export default function DeliveryPricesPage() {
  const dispatch = useAppDispatch()
  const { 
    items: deliveryPrices, 
    loading, 
    error, 
    totalElements, 
    totalPages, 
    currentPage, 
    pageSize 
  } = useAppSelector((state) => state.deliveryPrices)
  const { items: products } = useAppSelector((state) => state.products)
  const { items: packs } = useAppSelector((state) => state.packs)
  const { toast } = useToast()

  const [wilayas, setWilayas] = useState<WilayaDTO[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("")
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const wilayasLoadedRef = useRef(false)
  const [filterType, setFilterType] = useState<string>("all")
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [filterMissingPrices, setFilterMissingPrices] = useState<string>("all")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [editingPrice, setEditingPrice] = useState<DeliveryPrice | null>(null)
  const [priceToDelete, setPriceToDelete] = useState<number | null>(null)
  const [productsWithoutPrices, setProductsWithoutPrices] = useState<ItemWithoutPrice[]>([])
  const [packsWithoutPrices, setPacksWithoutPrices] = useState<ItemWithoutPrice[]>([])
  const [loadingMissingItems, setLoadingMissingItems] = useState(false)
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(10)
  const [initialLoad, setInitialLoad] = useState(true)
  const [mounted, setMounted] = useState(false)

  const [formData, setFormData] = useState({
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

  useEffect(() => {
    setMounted(true)
  }, [])

  // Load wilayas with localStorage caching (only once)
  useEffect(() => {
    if (wilayasLoadedRef.current) return
    wilayasLoadedRef.current = true
    
    const loadWilayas = async () => {
      // Check localStorage cache first
      const cachedWilayas = localStorage.getItem('wilayas_cache')
      const cacheTimestamp = localStorage.getItem('wilayas_cache_timestamp')
      const CACHE_DURATION = 24 * 60 * 60 * 1000 // 24 hours
      
      if (cachedWilayas && cacheTimestamp) {
        const age = Date.now() - parseInt(cacheTimestamp, 10)
        if (age < CACHE_DURATION) {
          try {
            setWilayas(JSON.parse(cachedWilayas))
            return
          } catch {
            // Invalid cache, continue to fetch
          }
        }
      }
      
      try {
        const wilayasData = await getAllWilayas()
        setWilayas(wilayasData)
        // Cache the data
        localStorage.setItem('wilayas_cache', JSON.stringify(wilayasData))
        localStorage.setItem('wilayas_cache_timestamp', Date.now().toString())
      } catch {
        toast({
          title: "Erreur",
          description: "Impossible de charger les wilayas",
          variant: "destructive",
        })
      }
    }
    
    loadWilayas()
  }, [toast])

  // Load missing items only when filter is active
  useEffect(() => {
    if (filterMissingPrices !== "missing") {
      setProductsWithoutPrices([])
      setPacksWithoutPrices([])
      return
    }

    const loadMissingItems = async () => {
      setLoadingMissingItems(true)
      try {
        const [productsData, packsData] = await Promise.all([
          getProductsWithoutDeliveryPrices(),
          getPacksWithoutDeliveryPrices(),
        ])
        setProductsWithoutPrices(productsData)
        setPacksWithoutPrices(packsData)
      } catch (error) {
        // Silently handle error
      } finally {
        setLoadingMissingItems(false)
      }
    }
    
    loadMissingItems()
  }, [filterMissingPrices])

  // Debounce search query to avoid excessive filtering
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current)
    }
    
    searchTimeoutRef.current = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery)
    }, 300) // 300ms debounce
    
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current)
      }
    }
  }, [searchQuery])

  // Load main data - optimized to check Redux state first
  useEffect(() => {
    const loadData = async () => {
      // Check if products and packs are already in Redux state
      const state = store.getState()
      const hasProducts = state.products.items.length > 0
      const hasPacks = state.packs.items.length > 0
      
      // Only fetch if not already loaded or if we need fresh data
      const promises: Promise<any>[] = [
        dispatch(fetchAllActiveDeliveryPrices({ page, size }))
      ]
      
      // Only fetch products if not in state or if we need more (for dropdown)
      if (!hasProducts) {
        promises.push(dispatch(fetchProducts({ page: 0, size: 50 }))) // Reduced to 50 for dropdown
      }
      
      // Only fetch packs if not in state
      if (!hasPacks) {
        promises.push(dispatch(fetchPacks()))
      }
      
      await Promise.all(promises)
      setInitialLoad(false)
    }
    
    if (mounted) {
      loadData()
    }
  }, [dispatch, page, size, mounted])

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
        // Vérifier si les clés (produit/pack et localisation) ont changé
        const keysChanged = 
          (editingPrice.productId?.toString() !== formData.productId) ||
          (editingPrice.packId?.toString() !== formData.packId) ||
          (editingPrice.wilayaId?.toString() !== formData.wilayaId) ||
          (editingPrice.region !== formData.region)

        if (keysChanged) {
          // Si les clés ont changé, supprimer l'ancien et créer un nouveau
          if (!editingPrice.id) {
            throw new Error("ID de prix de livraison manquant")
          }
          await dispatch(deleteDeliveryPrice(editingPrice.id)).unwrap()
          
          // Créer le nouveau prix
          if (formData.itemType === "product") {
            const productId = parseInt(formData.productId)
            if (formData.locationType === "wilaya") {
              const wilayaId = parseInt(formData.wilayaId)
              await dispatch(createDeliveryPriceForProductAndWilaya({ productId, wilayaId, price, estimationMinDays, estimationMaxDays })).unwrap()
            } else {
              await dispatch(createDeliveryPriceForProductAndRegion({ productId, region: formData.region, price, estimationMinDays, estimationMaxDays })).unwrap()
            }
          } else {
            const packId = parseInt(formData.packId)
            if (formData.locationType === "wilaya") {
              const wilayaId = parseInt(formData.wilayaId)
              await dispatch(createDeliveryPriceForPackAndWilaya({ packId, wilayaId, price, estimationMinDays, estimationMaxDays })).unwrap()
            } else {
              await dispatch(createDeliveryPriceForPackAndRegion({ packId, region: formData.region, price, estimationMinDays, estimationMaxDays })).unwrap()
            }
          }
        } else {
          // Sinon, simple mise à jour du prix et des délais
          if (!editingPrice.id) {
            throw new Error("ID de prix de livraison manquant")
          }
          await dispatch(updateDeliveryPrice({ 
            id: editingPrice.id, 
            price,
            estimationMinDays,
            estimationMaxDays
          })).unwrap()
        }
        
        toast({
          title: "Succès",
          description: "Prix de livraison mis à jour avec succès",
          variant: "default",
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
          variant: "default",
        })
      }

      handleCloseDialog()
      await dispatch(fetchAllActiveDeliveryPrices({ page, size }))
      // Reload missing items only if filter is active
      if (filterMissingPrices === "missing") {
        try {
          const [productsData, packsData] = await Promise.all([
            getProductsWithoutDeliveryPrices(),
            getPacksWithoutDeliveryPrices(),
          ])
          setProductsWithoutPrices(productsData)
          setPacksWithoutPrices(packsData)
        } catch {
          // Silently handle error
        }
      }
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
        variant: "default",
      })
      setIsDeleteDialogOpen(false)
      setPriceToDelete(null)
      await dispatch(fetchAllActiveDeliveryPrices({ page, size }))
      // Reload missing items only if filter is active
      if (filterMissingPrices === "missing") {
        try {
          const [productsData, packsData] = await Promise.all([
            getProductsWithoutDeliveryPrices(),
            getPacksWithoutDeliveryPrices(),
          ])
          setProductsWithoutPrices(productsData)
          setPacksWithoutPrices(packsData)
        } catch {
          // Silently handle error
        }
      }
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
          variant: "default",
        })
      } else {
        await dispatch(activateDeliveryPrice(id)).unwrap()
        toast({
          title: "Succès",
          description: "Prix de livraison activé",
          variant: "default",
        })
      }
      await dispatch(fetchAllActiveDeliveryPrices({ page, size }))
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Impossible de changer le statut",
        variant: "destructive",
      })
    }
  }

  const handlePageChange = (newPage: number) => {
    setPage(newPage)
  }

  const handlePageSizeChange = (newSize: number) => {
    setSize(newSize)
    setPage(0)
  }

  // Memoize filtered prices to prevent unnecessary recalculations
  // Use debouncedSearchQuery for better performance
  const filteredPrices = useMemo(() => {
    if (!deliveryPrices.length) return []
    
    const searchLower = debouncedSearchQuery.toLowerCase()
    
    return deliveryPrices.filter((price) => {
      // Early return for search filter if query exists
      if (searchLower) {
        const matchesSearch =
          price.productName?.toLowerCase().includes(searchLower) ||
          price.packName?.toLowerCase().includes(searchLower) ||
          price.wilayaName?.toLowerCase().includes(searchLower) ||
          price.region?.toLowerCase().includes(searchLower) ||
          price.wilayaCode?.toLowerCase().includes(searchLower)
        
        if (!matchesSearch) return false
      }

      // Type filter
      if (filterType !== "all") {
        if (filterType === "product" && !price.productId) return false
        if (filterType === "pack" && !price.packId) return false
      }

      // Status filter
      if (filterStatus !== "all") {
        if (filterStatus === "active" && !price.active) return false
        if (filterStatus === "inactive" && price.active) return false
      }

      return true
    })
  }, [deliveryPrices, debouncedSearchQuery, filterType, filterStatus])

  const missingItemsCount = useMemo(() => 
    productsWithoutPrices.length + packsWithoutPrices.length,
    [productsWithoutPrices.length, packsWithoutPrices.length]
  )

  // Memoize stats calculations
  const stats = useMemo(() => ({
    total: deliveryPrices.length,
    active: deliveryPrices.filter((p) => p.active).length,
    products: deliveryPrices.filter((p) => p.productId).length,
    packs: deliveryPrices.filter((p) => p.packId).length,
  }), [deliveryPrices])

  const isLoading = loading || initialLoad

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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Prix de livraison</h1>
          <p className="text-muted-foreground text-xs sm:text-sm mt-0.5">Gérer les prix de livraison par produit/pack et localisation</p>
        </div>
        <Button onClick={() => handleOpenDialog()} className="w-full sm:w-auto h-9 bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-semibold shadow-sm">
          <Plus className="mr-2 h-4 w-4" />
          Nouveau Prix
        </Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-4">
        <Card className="overflow-hidden border-blue-100 dark:border-blue-900/50 hover:border-blue-300 transition-all hover:shadow-md group">
          <div className="h-1 bg-gradient-to-r from-blue-500 to-indigo-600" />
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] sm:text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Total</p>
                <h3 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  {stats.total}
                </h3>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 shadow-sm group-hover:scale-105 transition-all">
                <DollarSign className="h-4 w-4 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-green-100 dark:border-green-900/50 hover:border-green-300 transition-all hover:shadow-md group">
          <div className="h-1 bg-gradient-to-r from-green-500 to-emerald-600" />
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] sm:text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Actifs</p>
                <h3 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                  {stats.active}
                </h3>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 shadow-sm group-hover:scale-105 transition-all">
                <Power className="h-4 w-4 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-purple-100 dark:border-purple-900/50 hover:border-purple-300 transition-all hover:shadow-md group">
          <div className="h-1 bg-gradient-to-r from-purple-500 to-violet-600" />
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] sm:text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Produits</p>
                <h3 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-purple-600 to-violet-600 bg-clip-text text-transparent">
                  {stats.products}
                </h3>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500 to-violet-600 shadow-sm group-hover:scale-105 transition-all">
                <Package className="h-4 w-4 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-indigo-100 dark:border-indigo-900/50 hover:border-indigo-300 transition-all hover:shadow-md group">
          <div className="h-1 bg-gradient-to-r from-indigo-500 to-blue-600" />
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] sm:text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Packs</p>
                <h3 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
                  {stats.packs}
                </h3>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-indigo-500 to-blue-600 shadow-sm group-hover:scale-105 transition-all">
                <PackageOpen className="h-4 w-4 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-2 sm:col-span-1 overflow-hidden border-orange-100 dark:border-orange-900/50 hover:border-orange-300 transition-all hover:shadow-md group">
          <div className="h-1 bg-gradient-to-r from-orange-500 to-red-600" />
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] sm:text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Sans Prix</p>
                <h3 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                  {missingItemsCount}
                </h3>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 shadow-sm group-hover:scale-105 transition-all">
                <AlertCircle className="h-4 w-4 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-none shadow-xl bg-gradient-to-br from-background via-background to-primary/5">
        <CardHeader className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-b border-primary/10 backdrop-blur-sm p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Liste des prix de livraison
              </CardTitle>
              <CardDescription className="mt-0.5 text-xs text-muted-foreground/70">
                Prix de livraison configurés
              </CardDescription>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 bg-primary/5 rounded-full border border-primary/20 text-xs sm:text-sm w-fit">
              <span className="font-bold text-primary text-base sm:text-lg">{totalElements}</span>
              <span className="text-muted-foreground">prix</span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0 bg-gradient-to-b from-transparent to-muted/20">
          <div className="p-3.5 sm:p-6">
            <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Rechercher par produit, pack ou localisation..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 h-10 w-full"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full md:w-auto">
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger className="w-full h-10">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les types</SelectItem>
                    <SelectItem value="product">Produits</SelectItem>
                    <SelectItem value="pack">Packs</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-full h-10">
                    <SelectValue placeholder="Statut" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les statuts</SelectItem>
                    <SelectItem value="active">Actifs</SelectItem>
                    <SelectItem value="inactive">Inactifs</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterMissingPrices} onValueChange={setFilterMissingPrices}>
                  <SelectTrigger className="w-full h-10">
                    <SelectValue placeholder="Articles" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les articles</SelectItem>
                    <SelectItem value="missing">Sans prix ({missingItemsCount})</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

          {filterMissingPrices === "missing" && (
            <div className="mb-4 space-y-4">
              {productsWithoutPrices.length > 0 && (
                <div className="rounded-lg border border-orange-200 bg-orange-50 p-4 dark:bg-orange-950 dark:border-orange-900">
                  <div className="mb-2 flex items-center gap-2">
                    <Package className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                    <h3 className="font-semibold text-orange-900 dark:text-orange-100">
                      Produits sans prix de livraison ({productsWithoutPrices.length})
                    </h3>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {productsWithoutPrices.map((product) => (
                      <div
                        key={product.id}
                        className="flex items-center justify-between rounded-md border border-orange-300 bg-white p-2 dark:bg-orange-900 dark:border-orange-800"
                      >
                        <span className="text-sm text-orange-900 dark:text-orange-100">{product.name}</span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setFormData({
                              ...formData,
                              itemType: "product",
                              productId: product.id.toString(),
                            })
                            handleOpenDialog()
                          }}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {packsWithoutPrices.length > 0 && (
                <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 dark:bg-blue-950 dark:border-blue-900">
                  <div className="mb-2 flex items-center gap-2">
                    <PackageOpen className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    <h3 className="font-semibold text-blue-900 dark:text-blue-100">
                      Packs sans prix de livraison ({packsWithoutPrices.length})
                    </h3>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {packsWithoutPrices.map((pack) => (
                      <div
                        key={pack.id}
                        className="flex items-center justify-between rounded-md border border-blue-300 bg-white p-2 dark:bg-blue-900 dark:border-blue-800"
                      >
                        <span className="text-sm text-blue-900 dark:text-blue-100">{pack.name}</span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setFormData({
                              ...formData,
                              itemType: "pack",
                              packId: pack.id.toString(),
                            })
                            handleOpenDialog()
                          }}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {productsWithoutPrices.length === 0 && packsWithoutPrices.length === 0 && (
                <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-center dark:bg-green-950 dark:border-green-900">
                  <p className="text-sm text-green-700 dark:text-green-300">
                    ✓ Tous les produits et packs ont des prix de livraison configurés
                  </p>
                </div>
              )}
            </div>
          )}

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16 space-y-4">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Chargement des prix...</p>
            </div>
          ) : filteredPrices.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 space-y-4">
              <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
                <Search className="h-8 w-8 text-muted-foreground" />
              </div>
              <div className="text-center">
                <p className="font-medium">Aucun prix de livraison trouvé</p>
                <p className="text-sm text-muted-foreground mt-1">Commencez par en ajouter un</p>
              </div>
            </div>
          ) : (
            <>
              {/* Mobile Card List (shown on < md screens) */}
              <div className="grid grid-cols-1 gap-3 md:hidden">
                {filteredPrices.map((price) => (
                  <div
                    key={`mobile-price-${price.id}`}
                    className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 shadow-sm hover:shadow-md transition-shadow space-y-3"
                  >
                    {/* Top: Type badge + Status badge */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {price.productId ? (
                          <Badge variant="outline" className="gap-1 font-medium bg-gradient-to-r from-purple-50 to-violet-50 dark:from-purple-950/50 dark:to-violet-950/50 border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 text-xs">
                            <Package className="h-3 w-3" />
                            Produit
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="gap-1 font-medium bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/50 dark:to-indigo-950/50 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs">
                            <PackageOpen className="h-3 w-3" />
                            Pack
                          </Badge>
                        )}
                      </div>
                      <div 
                        className="cursor-pointer" 
                        onClick={() => price.id && handleToggleStatus(price.id, price.active)}
                        title="Cliquer pour changer le statut"
                      >
                        <Badge 
                          variant={price.active ? "default" : "secondary"}
                          className={price.active ? "font-bold text-xs px-2.5 py-0.5 bg-gradient-to-r from-green-600 to-emerald-600" : "font-bold text-xs px-2.5 py-0.5 bg-gradient-to-r from-slate-500 to-slate-600 text-white"}
                        >
                          {price.active ? "Actif" : "Inactif"}
                        </Badge>
                      </div>
                    </div>

                    {/* Item Name */}
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm sm:text-base line-clamp-2">
                        {price.productName || price.packName}
                      </h4>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        {price.wilayaId ? (
                          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-xs font-medium text-slate-700 dark:text-slate-300">
                            <MapPin className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                            <span>{price.wilayaName} ({price.wilayaCode})</span>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-emerald-100 dark:bg-emerald-900/30 rounded text-xs font-medium text-emerald-700 dark:text-emerald-300">
                            <Globe className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                            <span>Région: {price.region}</span>
                          </div>
                        )}

                        {price.estimationMinDays && price.estimationMaxDays ? (
                          <div className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-50 dark:bg-amber-950/40 rounded border border-amber-200 dark:border-amber-800 text-xs font-bold text-amber-700 dark:text-amber-300">
                            {price.estimationMinDays} - {price.estimationMaxDays} jours
                          </div>
                        ) : null}
                      </div>
                    </div>

                    {/* Price & Actions */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                      <span className="font-bold text-base sm:text-lg bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                        {price.price.toFixed(2)} DA
                      </span>

                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => price.id && handleToggleStatus(price.id, price.active)}
                          disabled={!price.id}
                          className="h-8 px-2 text-xs hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-950"
                          title="Activer / Désactiver"
                        >
                          <Power className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenDialog(price)}
                          className="h-8 px-2.5 text-xs text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950"
                        >
                          <Pencil className="h-3.5 w-3.5 mr-1" />
                          Modifier
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            if (price.id) {
                              setPriceToDelete(price.id)
                              setIsDeleteDialogOpen(true)
                            }
                          }}
                          disabled={!price.id}
                          className="h-8 px-2 text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table View (hidden on < md screens) */}
              <div className="hidden md:block overflow-x-auto bg-gradient-to-br from-white via-blue-50/20 to-indigo-50/30 dark:from-slate-950 dark:via-blue-950/20 dark:to-indigo-950/30 backdrop-blur-sm rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gradient-to-r from-yellow-400 via-yellow-200 to-white hover:from-yellow-500 hover:via-yellow-300 hover:to-yellow-50 border-0 shadow-lg">
                    <TableHead className="font-bold text-slate-900 h-12">Type</TableHead>
                    <TableHead className="font-bold text-slate-900">Produit/Pack</TableHead>
                    <TableHead className="font-bold text-slate-900">Localisation</TableHead>
                    <TableHead className="font-bold text-slate-900">Prix (DA)</TableHead>
                    <TableHead className="font-bold text-slate-900">Délai (jours)</TableHead>
                    <TableHead className="font-bold text-slate-900">Statut</TableHead>
                    <TableHead className="text-right font-bold text-slate-900">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPrices.map((price, index) => (
                    <TableRow 
                      key={price.id}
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
                      <TableCell className="py-4">
                        {price.productId ? (
                          <Badge variant="outline" className="gap-1 font-medium bg-gradient-to-r from-purple-50 to-violet-50 dark:from-purple-950/50 dark:to-violet-950/50 border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 shadow-sm">
                            <Package className="h-3 w-3" />
                            Produit
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="gap-1 font-medium bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/50 dark:to-indigo-950/50 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 shadow-sm">
                            <PackageOpen className="h-3 w-3" />
                            Pack
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="font-bold text-foreground py-4">
                        {price.productName || price.packName}
                      </TableCell>
                      <TableCell className="py-4">
                        {price.wilayaId ? (
                          <div className="inline-flex items-center gap-2 px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-md">
                            <MapPin className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                            <span className="font-medium text-slate-700 dark:text-slate-300">{price.wilayaName} ({price.wilayaCode})</span>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-2 px-2 py-1 bg-emerald-100 dark:bg-emerald-900/30 rounded-md">
                            <Globe className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                            <span className="font-medium text-emerald-700 dark:text-emerald-300">{price.region}</span>
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="font-bold text-lg bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent py-4">
                        {price.price.toFixed(2)} DA
                      </TableCell>
                      <TableCell className="py-4">
                        {price.estimationMinDays && price.estimationMaxDays ? (
                          <div className="inline-flex items-center gap-1 px-2 py-1 bg-amber-100 dark:bg-amber-900/30 rounded-md border border-amber-200 dark:border-amber-800">
                            <span className="text-sm font-bold text-amber-700 dark:text-amber-300">
                              {price.estimationMinDays} - {price.estimationMaxDays} jours
                            </span>
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground italic">Non défini</span>
                        )}
                      </TableCell>
                      <TableCell className="py-4">
                        <Badge 
                          variant={price.active ? "default" : "secondary"}
                          className={price.active ? "font-bold shadow-md px-3 py-1 bg-gradient-to-r from-green-600 to-emerald-600" : "font-bold shadow-md px-3 py-1 bg-gradient-to-r from-slate-500 to-slate-600 text-white"}
                        >
                          {price.active ? "Actif" : "Inactif"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right py-4">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => price.id && handleToggleStatus(price.id, price.active)}
                            disabled={!price.id}
                            className="h-9 w-9 rounded-lg hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-950 dark:hover:text-amber-400 transition-all"
                          >
                            <Power className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleOpenDialog(price)}
                            className="h-9 w-9 rounded-lg hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-950 dark:hover:text-blue-400 transition-all"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              if (price.id) {
                                setPriceToDelete(price.id)
                                setIsDeleteDialogOpen(true)
                              }
                            }}
                            disabled={!price.id}
                            className="h-9 w-9 rounded-lg hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950 dark:hover:text-red-400 transition-all"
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
            </>
          )}

          {filterMissingPrices === "all" && (
            <div className="border-t border-primary/10 bg-gradient-to-r from-slate-50 via-blue-50/30 to-indigo-50/20 dark:from-slate-900 dark:via-blue-950/30 dark:to-indigo-950/20 backdrop-blur-sm p-3.5 sm:px-6 sm:py-5 mt-4 sm:mt-6 rounded-lg">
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
                  <span className="text-muted-foreground">prix</span>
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
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center gap-1.5 sm:gap-2 bg-white/80 dark:bg-slate-900/80 rounded-xl px-2 py-1.5 border border-slate-200 dark:border-slate-700 shadow-md">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 0 || isLoading}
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
                      disabled={currentPage >= totalPages - 1 || isLoading}
                      className="h-8 sm:h-9 px-3 sm:px-5 text-xs sm:text-sm font-semibold bg-gradient-to-r from-yellow-400 to-yellow-300 hover:from-yellow-500 hover:to-yellow-400 text-slate-900 border-0 disabled:from-slate-300 disabled:to-slate-400 dark:disabled:from-slate-700 dark:disabled:to-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-all shadow-md active:scale-95"
                    >
                      Suivant
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
          </div>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="w-[95vw] sm:max-w-2xl max-h-[90vh] overflow-y-auto p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-lg sm:text-xl font-bold">{editingPrice ? "Modifier le prix" : "Nouveau prix de livraison"}</DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">
              {editingPrice
                ? "Modifier le prix de livraison"
                : "Configurer un nouveau prix de livraison"}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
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

          <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2 pt-2 sm:pt-4">
            <Button variant="outline" className="w-full sm:w-auto" onClick={handleCloseDialog}>
              Annuler
            </Button>
            <Button className="w-full sm:w-auto" onClick={handleSubmit} disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editingPrice ? "Mettre à jour" : "Créer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="w-[95vw] sm:max-w-[500px] bg-white dark:bg-slate-900 border-2 border-red-200 dark:border-red-800 shadow-2xl p-4 sm:p-6">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-base sm:text-lg text-red-600 dark:text-red-400">
              <AlertCircle className="h-5 w-5" />
              Confirmer la suppression
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs sm:text-sm text-gray-700 dark:text-gray-300">
              Cette action est irréversible. Le prix de livraison sera définitivement supprimé.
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

