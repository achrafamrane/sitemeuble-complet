"use client"

import { useEffect, useState, Suspense } from "react"
import { useSelector, useDispatch } from "react-redux"
import { useRouter, useSearchParams } from "next/navigation"
import { useTranslation } from "@/hooks/useTranslation"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ShoppingBag, Package, CheckCircle, Clock, MapPin, Search, Phone, Mail, Download } from "lucide-react"
import type { RootState, AppDispatch } from "@/store/store"
import { fetchOrders, fetchOrdersByEmail, fetchOrdersByPhone, clearOrders } from "@/store/slices/ordersSlice"
import Image from "next/image"
import Link from "next/link"
import LoadingSpinner from "@/components/ui/LoadingSpinner"
import { getImageUrl } from "@/lib/utils"
import { useWilayas } from "@/hooks/useWilayas"
import { deliveryPriceService } from "@/lib/deliveryPriceService"

import type { Order } from "@/store/slices/ordersSlice"

function OrdersPageContent() {
  const dispatch = useDispatch<AppDispatch>()
  const router = useRouter()
  const searchParams = useSearchParams()
  const { t, i18n } = useTranslation()
  const isRTL = i18n.language === "ar"
  const { items: orders, loading, error, pagination } = useSelector((state: RootState) => state.orders)
  const { wilayas, loadWilayas, findWilayaByName, findWilayaByCode } = useWilayas()
  
  // Get URL parameters
  const emailParam = searchParams.get('email')
  const phoneParam = searchParams.get('phone')
  
  const [searchType, setSearchType] = useState<'email' | 'phone'>(emailParam ? 'email' : 'phone')
  const [searchValue, setSearchValue] = useState(emailParam || phoneParam || '')
  const [searchError, setSearchError] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(0)
  const [hasSearched, setHasSearched] = useState(false)
  // Store delivery estimation days for each order
  const [orderDeliveryEstimations, setOrderDeliveryEstimations] = useState<Record<string, { minDays: number | null; maxDays: number | null; loading: boolean }>>({})
  
  // Helper function to get wilaya and commune names
  const getWilayaAndCommuneNames = (wilayaValue: string, communeValue: string) => {
    let wilayaName = wilayaValue || "N/A"
    let communeName = communeValue || "N/A"
    
    if (wilayaValue && wilayas.length > 0) {
      // Try to find wilaya by code first
      let wilaya = findWilayaByCode(wilayaValue)
      if (!wilaya) {
        // Try to find by name
        wilaya = findWilayaByName(wilayaValue)
      }
      
      if (wilaya) {
        // Get the actual wilaya name
        wilayaName = wilaya.name
        
        // Verify commune exists in wilaya's communes list
        if (communeValue && wilaya.communes && wilaya.communes.length > 0) {
          // Check if commune exists in the list (case insensitive)
          const foundCommune = wilaya.communes.find(c => c.toLowerCase() === communeValue.toLowerCase())
          if (foundCommune) {
            // Use the exact commune name from the list (to preserve casing)
            communeName = foundCommune
          }
        }
      }
    }
    
    return { wilayaName, communeName }
  }

  const handleSearch = () => {
    setCurrentPage(0)
    
    if (!searchValue.trim()) {
      // If no search value, do NOT display all orders!
      // Require email or phone number to protect customer order privacy.
      setSearchError(
        searchType === 'email'
          ? (t("orders.enterEmail") as string || "Veuillez saisir votre adresse email")
          : (t("orders.enterPhone") as string || "Veuillez saisir votre numéro de téléphone")
      )
      setHasSearched(false)
      dispatch(clearOrders())
      return
    }

    setSearchError(null)
    setHasSearched(true)
    if (searchType === 'email') {
      dispatch(fetchOrdersByEmail({ email: searchValue.trim(), page: 0, size: 5 }))
    } else {
      const cleanPhone = searchValue.trim().replace(/\D/g, '')
      dispatch(fetchOrdersByPhone({ phone: cleanPhone || searchValue.trim(), page: 0, size: 5 }))
    }
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    
    if (hasSearched && searchValue.trim()) {
      if (searchType === 'email') {
        dispatch(fetchOrdersByEmail({ email: searchValue.trim(), page, size: 5 }))
      } else {
        const cleanPhone = searchValue.trim().replace(/\D/g, '')
        dispatch(fetchOrdersByPhone({ phone: cleanPhone || searchValue.trim(), page, size: 5 }))
      }
    }
  }

  const handleClearSearch = () => {
    setSearchValue('')
    setSearchError(null)
    setHasSearched(false)
    setCurrentPage(0)
    setOrderDeliveryEstimations({}) // Clear delivery estimations
    dispatch(clearOrders()) // Clear orders from state
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setSearchValue(value)
    if (searchError) {
      setSearchError(null)
    }
    
    // If input becomes empty and we have searched before, clear the results
    if (!value.trim() && hasSearched) {
      setHasSearched(false)
      dispatch(clearOrders())
    }
  }

  const handleDownloadPdf = async () => {
    if (!searchValue.trim()) return
    
    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8089/api'
      const endpoint = searchType === 'email' 
        ? `${API_BASE_URL}/orders/pdf/email/${encodeURIComponent(searchValue.trim())}`
        : `${API_BASE_URL}/orders/pdf/phone/${encodeURIComponent(searchValue.trim())}`
      
      const response = await fetch(endpoint)
      
      if (!response.ok) {
        throw new Error('Erreur lors du téléchargement du PDF')
      }
      
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `commandes_${searchValue.trim()}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      
    } catch (error) {
      // You could add a toast notification here
    }
  }

  // Function to reset all page state
  const resetPageState = () => {
    dispatch(clearOrders())
    setSearchValue('')
    setSearchError(null)
    setHasSearched(false)
    setCurrentPage(0)
    setOrderDeliveryEstimations({})
  }

  // Load wilayas on component mount
  useEffect(() => {
    loadWilayas()
  }, [loadWilayas])

  // Calculate delivery days for orders when they are loaded
  useEffect(() => {
    if (orders.length > 0 && wilayas.length > 0) {
      orders.forEach((order) => {
        // Get wilaya - try to find by code first (if it's a code), then by name
        let wilaya = wilayas.find(w => w.code === order.address.wilaya)
        if (!wilaya) {
          wilaya = findWilayaByName(order.address.wilaya)
        }
        if (!wilaya || !wilaya.code) {
          return
        }

        // Get product IDs and pack IDs from order items
        const productIds = order.items
          .map(item => {
            const rawId = item.product?.id || item.productId
            if (rawId) {
              try {
                return parseInt(rawId.toString())
              } catch {
                return null
              }
            }
            return null
          })
          .filter((id): id is number => id !== null)

        const packIds = order.items
          .map(item => {
            const rawId = item.pack?.id || item.packId
            if (rawId) {
              try {
                return parseInt(rawId.toString())
              } catch {
                return null
              }
            }
            return null
          })
          .filter((id): id is number => id !== null)

        // Skip if no products or packs found
        if (productIds.length === 0 && packIds.length === 0) {
          return
        }

        // Check if we already have estimation for this order (using functional update to avoid dependency)
        setOrderDeliveryEstimations(prev => {
          // Skip if we already have valid estimation for this order (not loading and has values)
          if (prev[order.id] && !prev[order.id].loading && prev[order.id].minDays != null && prev[order.id].maxDays != null) {
            return prev
          }

          // Skip if already loading
          if (prev[order.id] && prev[order.id].loading) {
            return prev
          }

          // Mark as loading
          const newState = {
            ...prev,
            [order.id]: { minDays: null, maxDays: null, loading: true }
          }

          // Calculate delivery cost and estimation days (with both products and packs)
          deliveryPriceService
            .calculateDeliveryCost(wilaya.code, productIds, packIds)
            .then((response) => {
              setOrderDeliveryEstimations(current => ({
                ...current,
                [order.id]: {
                  minDays: response.estimationMinDays ?? null,
                  maxDays: response.estimationMaxDays ?? null,
                  loading: false
                }
              }))
            })
            .catch(() => {
              // On error, retry once after a short delay
              setTimeout(() => {
                setOrderDeliveryEstimations(current => {
                  // Only retry if still no valid data
                  if (!current[order.id] || (current[order.id].minDays == null && current[order.id].maxDays == null)) {
                    deliveryPriceService
                      .calculateDeliveryCost(wilaya.code, productIds, packIds)
                      .then((response) => {
                        setOrderDeliveryEstimations(update => ({
                          ...update,
                          [order.id]: {
                            minDays: response.estimationMinDays ?? null,
                            maxDays: response.estimationMaxDays ?? null,
                            loading: false
                          }
                        }))
                      })
                      .catch(() => {
                        setOrderDeliveryEstimations(update => ({
                          ...update,
                          [order.id]: { minDays: null, maxDays: null, loading: false }
                        }))
                      })
                    return {
                      ...current,
                      [order.id]: { minDays: null, maxDays: null, loading: true }
                    }
                  }
                  return current
                })
              }, 1000)
              
              setOrderDeliveryEstimations(current => ({
                ...current,
                [order.id]: { minDays: null, maxDays: null, loading: false }
              }))
            })

          return newState
        })
      })
    }
  }, [orders, wilayas, findWilayaByName])

  // Handle URL parameters on mount
  useEffect(() => {
    // If URL has email or phone parameter, perform search automatically
    if (emailParam) {
      setSearchType('email')
      setSearchValue(emailParam)
      setHasSearched(true)
      dispatch(fetchOrdersByEmail({ email: emailParam, page: 0, size: 5 }))
    } else if (phoneParam) {
      setSearchType('phone')
      setSearchValue(phoneParam)
      setHasSearched(true)
      // Clean phone number (remove non-digits) to match backend format
      const cleanPhone = phoneParam.replace(/\D/g, '')
      dispatch(fetchOrdersByPhone({ phone: cleanPhone, page: 0, size: 5 }))
    } else {
      // No URL parameters, reset to clean state
      resetPageState()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [emailParam, phoneParam, dispatch]) // Run when URL params change

  // Cleanup when component unmounts (when navigating away)
  useEffect(() => {
    return () => {
      // Clear orders when leaving the page
      dispatch(clearOrders())
    }
  }, [dispatch])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  const isEmptyState = error && (
    error.includes("404") || 
    error.includes("No orders") || 
    orders.length === 0
  )

  if (error && !isEmptyState) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center py-16 px-4"
        >
          <div className="bg-red-50 border border-red-200 rounded-2xl p-8 max-w-md mx-auto shadow-lg">
            <div className="text-red-400 mb-4">
              <Package className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-2xl font-semibold text-red-900 mb-3">
              Erreur de connexion
            </h3>
            <p className="text-red-700 mb-4">
              Impossible de charger les commandes. Veuillez vérifier votre connexion internet.
            </p>
            <Button 
              onClick={() => window.location.reload()} 
              className="bg-red-500 hover:bg-red-600 text-white"
            >
              Réessayer
            </Button>
          </div>
        </motion.div>
      </div>
    )
  }

  // Show search instructions when page loads (no orders fetched yet)
  if (!loading && orders.length === 0 && !hasSearched) {
    return (
      <div className="min-h-screen bg-gray-50 py-12" dir={isRTL ? "rtl" : "ltr"}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center mx-auto mb-4 shadow-sm">
              <Search className="w-8 h-8" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
              {t("orders.searchOrders") as string}
            </h2>
            <p className="text-gray-600 mb-6 max-w-md mx-auto text-sm sm:text-base">
              {t("orders.enterEmailOrPhone") as string}
            </p>
            
            {/* Search Form */}
            <Card className="max-w-md mx-auto shadow-md border-gray-200 rounded-2xl overflow-hidden">
              <CardContent className="p-6">
                <div className="space-y-4">
                  {/* Search Type Selection */}
                  <div className="flex gap-3 justify-center">
                    <Button
                      variant={searchType === 'email' ? 'default' : 'outline'}
                      onClick={() => setSearchType('email')}
                      className="flex-1 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2"
                    >
                      <Mail className="w-4 h-4" />
                      <span>{t("orders.searchByEmail") as string}</span>
                    </Button>
                    <Button
                      variant={searchType === 'phone' ? 'default' : 'outline'}
                      onClick={() => setSearchType('phone')}
                      className="flex-1 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2"
                    >
                      <Phone className="w-4 h-4" />
                      <span>{t("orders.searchByPhone") as string}</span>
                    </Button>
                  </div>
                  
                  {/* Search Input */}
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <Input
                        type={searchType === 'email' ? 'email' : 'tel'}
                        placeholder={
                          searchType === 'email' 
                            ? (t("orders.enterEmail") as string)
                            : (t("orders.enterPhone") as string)
                        }
                        value={searchValue}
                        onChange={handleInputChange}
                        onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                        className="w-full rounded-xl h-11 text-sm"
                        dir={searchValue ? "ltr" : (isRTL ? "rtl" : "ltr")}
                      />
                    </div>
                    <Button 
                      onClick={handleSearch} 
                      disabled={loading || !searchValue.trim()}
                      title={t("orders.searchOrders") as string}
                      className="rounded-xl h-11 px-4 font-bold flex items-center gap-1.5"
                    >
                      {loading ? (
                        <LoadingSpinner size="sm" />
                      ) : (
                        <>
                          <Search className="w-4 h-4" />
                          <span className="hidden sm:inline">{t("common.search") as string || "بحث"}</span>
                        </>
                      )}
                    </Button>
                  </div>
                  
                  {searchError && (
                    <p className="text-sm text-red-600 font-medium text-center">{searchError}</p>
                  )}
                  
                  {/* Help message */}
                  <div className="p-3 bg-amber-50/70 border border-amber-200/60 rounded-xl text-start">
                    <div className="flex items-center gap-2.5">
                      <Search className="w-4 h-4 text-amber-600 shrink-0" />
                      <p className="text-xs text-amber-900 leading-relaxed">
                        {t("orders.enterEmailOrPhone") as string}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12" dir={isRTL ? "rtl" : "ltr"}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
            {t("orders.myOrders") as string}
          </h1>
          <p className="text-gray-600 mb-6 text-sm sm:text-base">
            {t("orders.trackOrders") as string}
          </p>
          
          {/* Search Form */}
          <Card className="mb-6 shadow-sm border-gray-200 rounded-2xl">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg sm:text-xl font-bold">
                <Search className="w-5 h-5 text-amber-500" />
                <span>{t("orders.searchOrders") as string}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Search Type Selection */}
                <div className="flex gap-3 flex-wrap">
                  <Button
                    variant={searchType === 'email' ? 'default' : 'outline'}
                    onClick={() => setSearchType('email')}
                    size="sm"
                    className="rounded-xl flex items-center gap-2"
                  >
                    <Mail className="w-4 h-4" />
                    <span>{t("orders.searchByEmail") as string}</span>
                  </Button>
                  <Button
                    variant={searchType === 'phone' ? 'default' : 'outline'}
                    onClick={() => setSearchType('phone')}
                    size="sm"
                    className="rounded-xl flex items-center gap-2"
                  >
                    <Phone className="w-4 h-4" />
                    <span>{t("orders.searchByPhone") as string}</span>
                  </Button>
                </div>
                
                {/* Search Input */}
                <div className="flex gap-2">
                  <div className="flex-1">
                    <Label htmlFor="searchValue" className="sr-only">
                      {searchType === 'email' ? t("orders.email") as string : t("orders.phone") as string}
                    </Label>
                    <Input
                      id="searchValue"
                      type={searchType === 'email' ? 'email' : 'tel'}
                      placeholder={
                        searchType === 'email' 
                          ? (t("orders.enterEmail") as string)
                          : (t("orders.enterPhone") as string)
                      }
                      value={searchValue}
                      onChange={handleInputChange}
                      onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                      className="w-full rounded-xl h-11"
                      dir={searchValue ? "ltr" : (isRTL ? "rtl" : "ltr")}
                    />
                  </div>
                  <Button 
                    onClick={handleSearch} 
                    disabled={loading || !searchValue.trim()}
                    title={t("orders.searchOrders") as string}
                    className="rounded-xl h-11 px-4 font-bold flex items-center gap-1.5"
                  >
                    {loading ? (
                      <LoadingSpinner size="sm" />
                    ) : (
                      <>
                        <Search className="w-4 h-4" />
                        <span className="hidden sm:inline">{t("common.search") as string || "بحث"}</span>
                      </>
                    )}
                  </Button>
                  {hasSearched && (
                    <Button variant="outline" onClick={handleClearSearch} className="rounded-xl h-11 px-3">
                      {t("orders.clear") as string}
                    </Button>
                  )}
                </div>
                
                {searchError && (
                  <p className="text-sm text-red-600 font-medium">{searchError}</p>
                )}
                
                {/* Help message when search is empty */}
                {!searchValue.trim() && (
                  <div className="mt-3 p-3 bg-amber-50/70 border border-amber-200/60 rounded-xl text-start">
                    <div className="flex items-center gap-2.5">
                      <Search className="w-4 h-4 text-amber-600 shrink-0" />
                      <p className="text-xs text-amber-900">
                        {t("orders.enterEmailOrPhone") as string}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <div className="space-y-6">
          {/* Orders List */}
          {orders.length === 0 && !loading ? (
            <Card className="text-center py-12 border-dashed border-2 border-gray-200 rounded-2xl bg-white">
              <CardContent>
                <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4 text-slate-400">
                  <Package className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {hasSearched 
                    ? (t("orders.noOrdersFound") as string)
                    : (t("orders.noOrdersAvailable") as string)
                  }
                </h3>
                <p className="text-gray-600 mb-6 max-w-md mx-auto text-sm">
                  {hasSearched 
                    ? (t("orders.tryDifferentSearch") as string)
                    : (t("orders.noOrdersDescription") as string)
                  }
                </p>
                {hasSearched && (
                  <div className="space-y-3">
                    <p className="text-xs text-gray-500">
                      {t("orders.searchInstructions") as string}
                    </p>
                    <div className="flex justify-center gap-3 flex-wrap">
                      <Button 
                        variant="outline" 
                        onClick={() => setSearchType('email')}
                        className={`rounded-xl flex items-center gap-2 ${searchType === 'email' ? 'bg-amber-50 border-amber-300 text-amber-900' : ''}`}
                      >
                        <Mail className="w-4 h-4" />
                        <span>{t("orders.searchByEmail") as string}</span>
                      </Button>
                      <Button 
                        variant="outline" 
                        onClick={() => setSearchType('phone')}
                        className={`rounded-xl flex items-center gap-2 ${searchType === 'phone' ? 'bg-amber-50 border-amber-300 text-amber-900' : ''}`}
                      >
                        <Phone className="w-4 h-4" />
                        <span>{t("orders.searchByPhone") as string}</span>
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            orders.map((order) => {
              const { wilayaName, communeName } = getWilayaAndCommuneNames(
                order.address?.wilaya,
                order.address?.commune
              )
              const shipping = Number(order.shippingCost || 0)
              const total = Number(order.total || 0)
              const subtotal = Math.max(0, total - shipping)
              const estimation = orderDeliveryEstimations[order.id]
              
              // Direct localized text fallbacks to guarantee 100% Arabic & French rendering
              const currency = isRTL ? "د.ج" : "DA"
              const txtTotal = isRTL ? "المجموع" : "Total"
              const txtOrderDetails = isRTL ? "تفاصيل الطلب" : "Détails de la commande"
              const txtPack = isRTL ? "باقة" : "Pack"
              const txtProduct = isRTL ? "منتج" : "Produit"
              const txtColor = isRTL ? "اللون" : "Couleur"
              const txtQuantity = isRTL ? "الكمية" : "Qté"
              const txtDeliveryInfo = isRTL ? "معلومات التوصيل" : "Informations de livraison"
              const txtEstimatedTime = isRTL ? "مدة التوصيل المقدرة :" : "Délai estimé :"
              const txtDays = isRTL ? "أيام" : "jours"
              const txtItemsSubtotal = isRTL ? "المجموع الفرعي للمنتجات :" : "Sous-total articles :"
              const txtShippingFee = isRTL ? "مصاريف التوصيل :" : "Frais de livraison :"
              const txtFreeShipping = isRTL ? "مجاني" : "Gratuite"
              const txtTotalAmount = isRTL ? "المجموع الإجمالي :" : "Total TTC :"

              const getStatusBadge = (status: string) => {
                const s = (status || '').toLowerCase()
                switch (s) {
                  case 'confirmed':
                    return { label: isRTL ? 'مؤكدة' : 'Confirmée', cls: 'bg-blue-100 text-blue-800 border-blue-200' }
                  case 'delivered':
                    return { label: isRTL ? 'تم التوصيل' : 'Livrée', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' }
                  case 'shipped':
                    return { label: isRTL ? 'تم الشحن' : 'Expédiée', cls: 'bg-indigo-100 text-indigo-800 border-indigo-200' }
                  case 'cancelled':
                    return { label: isRTL ? 'ملغاة' : 'Annulée', cls: 'bg-rose-100 text-rose-800 border-rose-200' }
                  case 'pending':
                  default:
                    return { label: isRTL ? 'قيد الانتظار' : 'En attente', cls: 'bg-amber-100 text-amber-800 border-amber-200' }
                }
              }

              const statusBadge = getStatusBadge(order.status)

              return (
                <Card key={order.id} className="shadow-sm hover:shadow-md transition-shadow border border-gray-200 overflow-hidden rounded-2xl bg-white">
                  {/* Card Header: Order Number, Date, Status */}
                  <div className="bg-slate-50 border-b border-gray-200 px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
                        <Package className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-gray-900 text-base" dir="ltr">
                            #{order.orderNumber}
                          </span>
                          <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border ${statusBadge.cls}`}>
                            {statusBadge.label}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {new Date(order.createdAt).toLocaleDateString(isRTL ? "ar-DZ" : "fr-FR", {
                            day: '2-digit',
                            month: 'long',
                            year: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>
                    
                    <div className="text-start sm:text-end">
                      <span className="text-xs text-gray-500 block mb-0.5">{txtTotal}</span>
                      <span className="text-lg sm:text-xl font-black text-gray-900">
                        {total.toLocaleString(isRTL ? "ar-DZ" : "fr-FR")} {currency}
                      </span>
                    </div>
                  </div>

                  <CardContent className="p-5 sm:p-6 space-y-6">
                    {/* Items Section: Compact, Clean List */}
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
                        {txtOrderDetails} ({order.items?.length || 0})
                      </h4>
                      <div className="divide-y divide-gray-100 border border-gray-100 rounded-xl overflow-hidden bg-gray-50/50">
                        {order.items?.map((item, index) => {
                          const isPack = !!item.pack || !!item.packId
                          const itemName = isPack 
                            ? (item.pack?.name || item.packName || txtPack) 
                            : (item.product?.name || item.productName || txtProduct)
                          const rawImage = isPack 
                            ? (item.pack?.image || item.packImage) 
                            : (item.product?.image || item.productImage)
                          const itemImage = getImageUrl(rawImage)
                          const itemPrice = isPack 
                            ? (item.pack?.packPrice || (item as any).unitPrice || 0) 
                            : (item.product?.price || (item as any).unitPrice || 0)
                          const itemTotal = (itemPrice || 0) * (item.quantity || 1)

                          return (
                            <div key={index} className="p-3 sm:p-4 flex items-center justify-between gap-4 bg-white">
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="w-14 h-14 rounded-xl overflow-hidden border border-gray-200 bg-gray-50 flex-shrink-0 relative">
                                  <Image
                                    src={itemImage}
                                    alt={itemName}
                                    fill
                                    className="object-cover"
                                    onError={(e) => {
                                      const target = e.currentTarget as any
                                      if (target && !target.src?.includes('placeholder.svg')) {
                                        target.src = '/placeholder.svg'
                                      }
                                    }}
                                  />
                                </div>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <h5 className="font-semibold text-gray-900 text-sm truncate">
                                      {itemName}
                                    </h5>
                                    {isPack && (
                                      <span className="text-[10px] bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-medium">
                                        {txtPack}
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-xs text-gray-500 mt-1 flex flex-wrap gap-2">
                                    {item.selectedColor && (
                                      <span>
                                        {txtColor} : <strong className="text-gray-700">{item.selectedColor}</strong>
                                      </span>
                                    )}
                                    <span>
                                      {txtQuantity} : <strong className="text-gray-700">{item.quantity}</strong>
                                    </span>
                                    <span>
                                      × {Number(itemPrice).toLocaleString(isRTL ? "ar-DZ" : "fr-FR")} {currency}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <div className="text-end flex-shrink-0">
                                <span className="font-bold text-gray-900 text-sm">
                                  {Number(itemTotal).toLocaleString(isRTL ? "ar-DZ" : "fr-FR")} {currency}
                                </span>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    {/* Footer Info: 2 Columns for Delivery & Pricing */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-100">
                      {/* Customer & Delivery Info */}
                      <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-xs">
                        <div className="flex items-center gap-2 text-gray-900 font-semibold mb-1">
                          <MapPin className="w-4 h-4 text-amber-500" />
                          <span>{txtDeliveryInfo}</span>
                        </div>
                        <p className="text-gray-700">
                          <strong className="text-gray-900">{order.address?.nom} {order.address?.prenom}</strong>
                          {order.address?.telephone && <span dir="ltr"> • {order.address.telephone}</span>}
                        </p>
                        <p className="text-gray-600">
                          {communeName}, {wilayaName}
                          {order.address?.adresse ? ` (${order.address.adresse})` : ''}
                        </p>
                        {estimation && !estimation.loading && estimation.minDays != null && (
                          <p className="text-emerald-700 font-medium">
                            {txtEstimatedTime}{" "}
                            {estimation.minDays === estimation.maxDays
                              ? `${estimation.minDays} ${txtDays}`
                              : isRTL
                              ? `من ${estimation.minDays} إلى ${estimation.maxDays} ${txtDays}`
                              : `${estimation.minDays}-${estimation.maxDays} ${txtDays}`}
                          </p>
                        )}
                      </div>

                      {/* Price Breakdown */}
                      <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-xs">
                        <div className="flex justify-between items-center text-gray-600">
                          <span>{txtItemsSubtotal}</span>
                          <span className="font-semibold text-gray-800">
                            {subtotal.toLocaleString(isRTL ? "ar-DZ" : "fr-FR")} {currency}
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-gray-600">
                          <span>{txtShippingFee}</span>
                          <span className="font-semibold text-gray-800">
                            {shipping > 0 
                              ? `${shipping.toLocaleString(isRTL ? "ar-DZ" : "fr-FR")} ${currency}` 
                              : txtFreeShipping}
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-sm font-bold text-gray-900 pt-2 border-t border-gray-200">
                          <span>{txtTotalAmount}</span>
                          <span className="text-amber-600 font-extrabold text-base">
                            {total.toLocaleString(isRTL ? "ar-DZ" : "fr-FR")} {currency}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })
          )}
          
          {/* PDF Download Button */}
          {orders.length > 0 && hasSearched && searchValue.trim() && (
            <Card className="mb-6 rounded-2xl shadow-sm border-gray-200">
              <CardContent className="p-4">
                <div className="flex justify-center">
                  <Button 
                    onClick={handleDownloadPdf}
                    disabled={loading}
                    variant="outline"
                    className="flex items-center gap-2 rounded-xl"
                    title={t("orders.downloadOrdersPdf") as string}
                  >
                    <Download className="w-4 h-4" />
                    <span>{t("orders.downloadPdf") as string}</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
          
          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <Card className="mt-6 rounded-2xl shadow-sm border-gray-200">
              <CardContent className="py-4">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-sm text-gray-600">
                    {t("orders.showing") as string} {orders.length} {t("orders.of") as string} {pagination.totalElements} {t("orders.orders") as string}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={!pagination.hasPrevious || loading}
                      className="rounded-xl"
                    >
                      {t("orders.previous") as string}
                    </Button>
                    
                    <div className="flex items-center gap-1">
                      {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                        const page = Math.max(0, Math.min(pagination.totalPages - 5, currentPage - 2)) + i
                        if (page >= pagination.totalPages) return null
                        
                        return (
                          <Button
                            key={page}
                            variant={page === currentPage ? "default" : "outline"}
                            size="sm"
                            onClick={() => handlePageChange(page)}
                            disabled={loading}
                            className="w-8 h-8 p-0 rounded-lg text-xs font-bold"
                          >
                            {page + 1}
                          </Button>
                        )
                      })}
                    </div>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={!pagination.hasNext || loading}
                      className="rounded-xl"
                    >
                      {t("orders.next") as string}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

export default function OrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <LoadingSpinner size="lg" />
        </div>
      }
    >
      <OrdersPageContent />
    </Suspense>
  )
}
