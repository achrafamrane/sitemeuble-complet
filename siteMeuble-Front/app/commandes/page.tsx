"use client"

import { useEffect, useState } from "react"
import { useSelector, useDispatch } from "react-redux"
import { useRouter } from "next/navigation"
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

import type { Order } from "@/store/slices/ordersSlice"

export default function OrdersPage() {
  const dispatch = useDispatch<AppDispatch>()
  const router = useRouter()
  const { t, i18n } = useTranslation()
  const isRTL = i18n.language === "ar"
  const { items: orders, loading, error, pagination } = useSelector((state: RootState) => state.orders)
  
  const [searchType, setSearchType] = useState<'email' | 'phone'>('email')
  const [searchValue, setSearchValue] = useState('')
  const [currentPage, setCurrentPage] = useState(0)
  const [hasSearched, setHasSearched] = useState(false)

  const handleSearch = () => {
    setCurrentPage(0)
    
    if (!searchValue.trim()) {
      // If no search value, show all orders
      setHasSearched(true) // Mark as searched so we show results instead of search form
      dispatch(fetchOrders({ page: 0, size: 10 }))
    } else {
      // If search value provided, search by email or phone
      setHasSearched(true)
      if (searchType === 'email') {
        dispatch(fetchOrdersByEmail({ email: searchValue.trim(), page: 0, size: 5 }))
      } else {
        dispatch(fetchOrdersByPhone({ phone: searchValue.trim(), page: 0, size: 5 }))
      }
    }
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    
    if (hasSearched) {
      if (searchValue.trim()) {
        // Search with specific email or phone
        if (searchType === 'email') {
          dispatch(fetchOrdersByEmail({ email: searchValue.trim(), page, size: 5 }))
        } else {
          dispatch(fetchOrdersByPhone({ phone: searchValue.trim(), page, size: 5 }))
        }
      } else {
        // Show all orders with pagination
        dispatch(fetchOrders({ page, size: 10 }))
      }
    }
  }

  const handleClearSearch = () => {
    setSearchValue('')
    setHasSearched(false)
    setCurrentPage(0)
    dispatch(clearOrders()) // Clear orders from state
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setSearchValue(value)
    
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
      console.error('Error downloading PDF:', error)
      // You could add a toast notification here
    }
  }

  // Function to reset all page state
  const resetPageState = () => {
    dispatch(clearOrders())
    setSearchValue('')
    setHasSearched(false)
    setCurrentPage(0)
  }

  // Reset page state when component mounts (when returning to page)
  useEffect(() => {
    // Always reset the page to clean state when component mounts
    resetPageState()
  }, []) // Empty dependency array - only run on mount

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
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">
              {t("orders.searchOrders") as string as string}
            </h2>
            <p className="text-gray-600 mb-6">
              {t("orders.enterEmailOrPhone") as string as string}
            </p>
            
            {/* Search Form */}
            <Card className="max-w-md mx-auto">
              <CardContent className="p-6">
                <div className="space-y-4">
                  {/* Search Type Selection */}
                  <div className="flex gap-4 justify-center">
                    <Button
                      variant={searchType === 'email' ? 'default' : 'outline'}
                      onClick={() => setSearchType('email')}
                      className="flex items-center"
                    >
                      <Mail className={`w-4 h-4 ${isRTL ? "ml-2" : "mr-2"}`} />
                      {t("orders.searchByEmail") as string as string}
                    </Button>
                    <Button
                      variant={searchType === 'phone' ? 'default' : 'outline'}
                      onClick={() => setSearchType('phone')}
                      className="flex items-center"
                    >
                      <Phone className={`w-4 h-4 ${isRTL ? "ml-2" : "mr-2"}`} />
                      {t("orders.searchByPhone") as string as string}
                    </Button>
                  </div>
                  
                  {/* Search Input */}
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <Input
                        type={searchType === 'email' ? 'email' : 'tel'}
                        placeholder={
                          searchType === 'email' 
                            ? (t("orders.enterEmail") as string as string)
                            : (t("orders.enterPhone") as string as string)
                        }
                        value={searchValue}
                        onChange={handleInputChange}
                        onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                        className="w-full"
                      />
                    </div>
                    <Button 
                      onClick={handleSearch} 
                      disabled={loading}
                      title={!searchValue.trim() ? (t("orders.showAllOrders") as string as string) : (t("orders.searchOrders") as string as string)}
                    >
                      <Search className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  {/* Help message */}
                  <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <Search className="w-5 h-5 text-blue-400" />
                      </div>
                      <div className={`ml-3 ${isRTL ? 'mr-3 ml-0' : ''}`}>
                        <p className="text-sm text-blue-700">
                          {t("orders.showAllOrders") as string as string} - {t("orders.enterEmailOrPhone") as string as string}
                        </p>
                      </div>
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
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {t("orders.myOrders") as string as string}
          </h1>
          <p className="text-gray-600 mb-6">
            {t("orders.trackOrders") as string as string}
          </p>
          
          {/* Search Form */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Search className={`w-5 h-5 ${isRTL ? "ml-2" : "mr-2"}`} />
                {t("orders.searchOrders") as string as string}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Search Type Selection */}
                <div className="flex gap-4">
                  <Button
                    variant={searchType === 'email' ? 'default' : 'outline'}
                    onClick={() => setSearchType('email')}
                    className="flex items-center"
                  >
                    <Mail className={`w-4 h-4 ${isRTL ? "ml-2" : "mr-2"}`} />
                    {t("orders.searchByEmail") as string as string}
                  </Button>
                  <Button
                    variant={searchType === 'phone' ? 'default' : 'outline'}
                    onClick={() => setSearchType('phone')}
                    className="flex items-center"
                  >
                    <Phone className={`w-4 h-4 ${isRTL ? "ml-2" : "mr-2"}`} />
                    {t("orders.searchByPhone") as string as string}
                  </Button>
                </div>
                
                {/* Search Input */}
                <div className="flex gap-2">
                  <div className="flex-1">
                    <Label htmlFor="searchValue" className="sr-only">
                      {searchType === 'email' ? t("orders.email") as string as string : t("orders.phone") as string as string}
                    </Label>
                    <Input
                      id="searchValue"
                      type={searchType === 'email' ? 'email' : 'tel'}
                      placeholder={
                        searchType === 'email' 
                          ? (t("orders.enterEmail") as string as string)
                          : (t("orders.enterPhone") as string as string)
                      }
                      value={searchValue}
                      onChange={handleInputChange}
                      onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                      className="w-full"
                    />
                  </div>
                  <Button 
                    onClick={handleSearch} 
                    disabled={loading}
                    title={!searchValue.trim() ? (t("orders.showAllOrders") as string as string) : (t("orders.searchOrders") as string as string)}
                  >
                    <Search className="w-4 h-4" />
                  </Button>
                  {hasSearched && (
                    <Button variant="outline" onClick={handleClearSearch}>
                      {t("orders.clear") as string as string}
                    </Button>
                  )}
                </div>
                
                {/* Help message when search is empty */}
                {!searchValue.trim() && (
                  <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <Search className="w-5 h-5 text-blue-400" />
                      </div>
                      <div className={`ml-3 ${isRTL ? 'mr-3 ml-0' : ''}`}>
                        <p className="text-sm text-blue-700">
                          {t("orders.showAllOrders") as string as string} - {t("orders.enterEmailOrPhone") as string as string}
                        </p>
                      </div>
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
            <Card className="text-center py-12">
              <CardContent>
                <Package className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {hasSearched 
                    ? (t("orders.noOrdersFound") as string as string)
                    : (t("orders.noOrdersAvailable") as string as string)
                  }
                </h3>
                <p className="text-gray-600 mb-4">
                  {hasSearched 
                    ? (t("orders.tryDifferentSearch") as string as string)
                    : (t("orders.noOrdersDescription") as string as string)
                  }
                </p>
                {hasSearched && (
                  <div className="space-y-2">
                    <p className="text-sm text-gray-500">
                      {t("orders.searchInstructions") as string as string}
                    </p>
                    <div className="flex justify-center space-x-4">
                      <Button 
                        variant="outline" 
                        onClick={() => setSearchType('email')}
                        className={searchType === 'email' ? 'bg-blue-50 border-blue-200' : ''}
                      >
                        <Mail className={`w-4 h-4 ${isRTL ? "ml-2" : "mr-2"}`} />
                        {t("orders.searchByEmail") as string as string}
                      </Button>
                      <Button 
                        variant="outline" 
                        onClick={() => setSearchType('phone')}
                        className={searchType === 'phone' ? 'bg-blue-50 border-blue-200' : ''}
                      >
                        <Phone className={`w-4 h-4 ${isRTL ? "ml-2" : "mr-2"}`} />
                        {t("orders.searchByPhone") as string as string}
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            orders.map((order) => (
            <Card key={order.id} className="shadow-lg border-0 overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-yellow-400 to-yellow-500">
                <CardTitle className="flex items-center justify-between">
                  <div className={`flex items-center ${isRTL ? "flex-row-reverse" : ""}`}>
                    <Package className={`w-5 h-5 ${isRTL ? "ml-2" : "mr-2"}`} />
                    {t("orders.order") as string as string} #{order.orderNumber}
                  </div>
                  <span className="text-sm font-normal">
                    {new Date(order.createdAt).toLocaleDateString(isRTL ? "ar-DZ" : "fr-FR")}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-6">
                  {/* Order Items with Detailed Product Information */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      {t("orders.orderDetails") as string as string}
                    </h3>
                    {order.items.map((item, index) => (
                      <div
                        key={`${item.product.id}-${index}`}
                        className="bg-gray-50 rounded-lg p-4 border border-gray-200"
                      >
                        <div className={`flex items-start ${isRTL ? "flex-row-reverse" : ""} space-x-4`}>
                          {/* Product Image */}
                          <div className="flex-shrink-0">
                            <Image
                              src={item.product.image || "/placeholder.svg"}
                              alt={item.product.name}
                              width={100}
                              height={100}
                              className="rounded-lg object-cover border border-gray-200"
                            />
                          </div>
                          
                          {/* Product Details */}
                          <div className={`flex-1 ${isRTL ? "mr-4" : "ml-4"}`}>
                            <div className="space-y-2">
                              <h4 className="font-semibold text-gray-900 text-lg">
                                {item.product.name}
                              </h4>
                              
                              {item.product.description && (
                                <p className="text-sm text-gray-600 line-clamp-2">
                                  {item.product.description}
                                </p>
                              )}
                              
                              {item.product.category && (
                                <div className="flex items-center space-x-2">
                                  <span className="text-xs text-gray-500">
                                    {t("common.category") as string as string}:
                                  </span>
                                  <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                                    {item.product.category}
                                  </span>
                                </div>
                              )}
                              
                              <div className="flex items-center space-x-4 text-sm text-gray-600">
                                <span>
                                  {t("common.quantity") as string as string}: <span className="font-medium">{item.quantity}</span>
                                </span>
                                <span>
                                  {t("common.price") as string as string}: <span className="font-medium">
                                    {item.product.price.toLocaleString(isRTL ? "ar-DZ" : "fr-FR")} DA
                                  </span>
                                </span>
                              </div>
                              
                              {item.selectedColor && (
                                <div className="flex items-center space-x-2 mt-2">
                                  <span className="text-sm text-gray-600">
                                    {t("common.selectedColor") as string as string}:
                                  </span>
                                  <span className="text-sm text-gray-600 font-medium">
                                    {item.selectedColor}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                          
                          {/* Price and Total */}
                          <div className={`flex flex-col items-end ${isRTL ? "ml-4" : "mr-4"} space-y-2`}>
                            <div className="text-right">
                              <p className="text-sm text-gray-500">
                                {t("common.total") as string as string}
                              </p>
                              <p className="text-xl font-bold text-gray-900">
                                {((item.product.price || 0) * item.quantity).toLocaleString(isRTL ? "ar-DZ" : "fr-FR")} DA
                              </p>
                            </div>
                            
                            {item.product.inStock !== undefined && (
                              <div className="flex items-center space-x-1">
                                <div className={`w-2 h-2 rounded-full ${item.product.inStock ? 'bg-green-500' : 'bg-red-500'}`}></div>
                                <span className="text-xs text-gray-500">
                                  {item.product.inStock ? (t("common.inStock") as string as string) : (t("common.outOfStock") as string as string)}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Order Summary */}
                  <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                    <h4 className="font-semibold text-gray-900 mb-3">
                      {t("orders.orderSummary") as string as string}
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">
                            {t("orders.orderTotal") as string as string}:
                          </span>
                          <span className="font-semibold text-lg">
                            {order.total.toLocaleString(isRTL ? "ar-DZ" : "fr-FR")} DA
                          </span>
                        </div>
                        {order.shippingCost > 0 && (
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">
                              {t("common.shipping") as string as string}:
                            </span>
                            <span className="font-medium">
                              {order.shippingCost.toLocaleString(isRTL ? "ar-DZ" : "fr-FR")} DA
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between text-lg font-bold border-t pt-2">
                          <span>
                            {t("orders.total") as string as string}:
                          </span>
                          <span className="text-blue-600">
                            {(order.total + order.shippingCost).toLocaleString(isRTL ? "ar-DZ" : "fr-FR")} DA
                          </span>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">
                            {t("orders.orderNumber") as string as string}:
                          </span>
                          <span className="font-mono text-sm">
                            {order.orderNumber}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">
                            {t("orders.deliveryDays") as string as string}:
                          </span>
                          <span className="font-medium text-green-600">
                            {order.deliveryDays} {t("orders.workingDays") as string as string}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">
                            {t("orders.orderDate") as string as string}:
                          </span>
                          <span className="text-sm">
                            {new Date(order.createdAt).toLocaleDateString(isRTL ? "ar-DZ" : "fr-FR")}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">
                            {t("orders.orderStatus") as string as string}:
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                            order.status === 'confirmed' ? 'bg-blue-100 text-blue-800' :
                            order.status === 'shipped' ? 'bg-purple-100 text-purple-800' :
                            order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {order.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Delivery Information */}
                  <div className="border-t pt-4 mt-4">
                    <h4 className="font-semibold text-gray-900 mb-3">
                      {t("orders.deliveryInfo") as string as string}
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className={`flex items-center ${isRTL ? "flex-row-reverse" : ""}`}>
                        <CheckCircle className={`w-5 h-5 text-green-500 ${isRTL ? "ml-2" : "mr-2"}`} />
                        <span className="text-sm text-gray-600">
                          {order.status}
                        </span>
                      </div>
                      <div className={`flex items-center ${isRTL ? "flex-row-reverse" : ""}`}>
                        <Clock className={`w-5 h-5 text-blue-500 ${isRTL ? "ml-2" : "mr-2"}`} />
                        {/* <span className="text-sm text-gray-600">
                          {t("orderForm.deliveryTime") as string}
                        </span> */}
                      </div>
                      <div className={`flex items-center ${isRTL ? "flex-row-reverse" : ""}`}>
                        <MapPin className={`w-5 h-5 text-yellow-500 ${isRTL ? "ml-2" : "mr-2"}`} />
                        <span className="text-sm text-gray-600">
                          {`${order.address.commune}, ${order.address.wilaya}`}
                        </span>
                      </div>
                    </div>
                    
                    {/* Customer Information */}
                    <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                      <h5 className="font-medium text-gray-900 mb-2">
                        {t("orders.customerInfo") as string as string}
                      </h5>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600">
                        <div>
                          <span className="font-medium">{t("common.name") as string as string}:</span> {order.address.nom} {order.address.prenom}
                        </div>
                        <div>
                          <span className="font-medium">{t("common.email") as string as string}:</span> {order.address.email}
                        </div>
                        <div>
                          <span className="font-medium">{t("common.phone") as string as string}:</span> {order.address.telephone}
                        </div>
                        <div>
                          <span className="font-medium">{t("common.address") as string as string}:</span> {order.address.adresse}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            ))
          )}
          
          {/* PDF Download Button */}
          {orders.length > 0 && hasSearched && searchValue.trim() && (
            <Card className="mb-6">
              <CardContent className="p-4">
                <div className="flex justify-center">
                  <Button 
                    onClick={handleDownloadPdf}
                    disabled={loading}
                    variant="outline"
                    className="flex items-center"
                    title={t("orders.downloadOrdersPdf") as string as string}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    {t("orders.downloadPdf") as string as string}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
          
          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <Card className="mt-6">
              <CardContent className="py-4">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-600">
                    {t("orders.showing") as string as string} {orders.length} {t("orders.of") as string as string} {pagination.totalElements} {t("orders.orders") as string as string}
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={!pagination.hasPrevious || loading}
                    >
                      {t("orders.previous") as string as string}
                    </Button>
                    
                    <div className="flex items-center space-x-1">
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
                            className="w-8 h-8 p-0"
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
                    >
                      {t("orders.next") as string as string}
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
