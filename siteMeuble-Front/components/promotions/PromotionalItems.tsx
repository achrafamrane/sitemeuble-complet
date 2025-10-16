"use client"

import { useState, useEffect } from "react"
import { useSelector, useDispatch } from "react-redux"
import { motion } from "framer-motion"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import type { RootState, AppDispatch } from "@/store/store"
// Data fetching is handled by parent component
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { ShoppingBag, Package, Tag, Clock, Gift } from "lucide-react"
import LoadingSpinner from "@/components/ui/LoadingSpinner"
import { fetchPromotions } from "@/store/slices/promotionsSlice"
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll"

interface PromotionalItemsProps {
  className?: string
  maxHeight?: string
  searchTerm?: string
}

export default function PromotionalItems({ 
  className = "",
  maxHeight = "h-96",
  searchTerm = ""
}: PromotionalItemsProps) {
  const { t, i18n } = useTranslation()
  const isRTL = i18n.language === "ar"
  const dispatch = useDispatch<AppDispatch>()
  
  const { items: products } = useSelector((state: RootState) => state.products)
  const { items: packs } = useSelector((state: RootState) => state.packs)
  const { items: promotions, loading, hasMore, currentPage } = useSelector((state: RootState) => state.promotions)
  
  const [activeTab, setActiveTab] = useState<"all" | "products" | "packs" | "promotions">("all")

  // Load more promotions when scrolling
  const handleLoadMore = () => {
    if (hasMore && !loading && activeTab === "promotions") {
      dispatch(fetchPromotions({ page: currentPage + 1, size: 10, reset: false }))
    }
  }

  // Set up infinite scroll
  const { loadingRef } = useInfiniteScroll({
    hasMore,
    loading,
    onLoadMore: handleLoadMore
  })

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString(isRTL ? "ar-DZ" : "fr-FR")
  }

  const isExpired = (dateString: string) => {
    return new Date(dateString) < new Date()
  }

  const isActive = (validFrom: string, validUntil: string) => {
    const now = new Date()
    const startDate = new Date(validFrom)
    const endDate = new Date(validUntil)
    return now >= startDate && now <= endDate
  }

  // Get products that are currently in promotion
  const promotionalProducts = products.filter(product => {
    const isInPromotion = promotions.some(promotion => {
      const isActivePromotion = promotion.isActive && 
        !isExpired(promotion.validUntil) &&
        isActive(promotion.validFrom, promotion.validUntil)
      
      const matchesScope = promotion.scope === "ALL_PRODUCTS" || 
        (promotion.scope === "SPECIFIC_PRODUCTS" && 
         promotion.applicableProducts?.some(p => p.id === product.id)) ||
        (promotion.scope === "SPECIFIC_CATEGORIES" && 
         promotion.applicableCategories?.some(c => c.name === product.category))
      
      const result = isActivePromotion && matchesScope
      
      
      return result
    })
    
    return isInPromotion
  })

  // Get packs that are currently in promotion
  const promotionalPacks = packs.filter(pack => {
    const isInPromotion = promotions.some(promotion => {
      const isActivePromotion = promotion.isActive && 
        !isExpired(promotion.validUntil) &&
        isActive(promotion.validFrom, promotion.validUntil)
      
      const matchesScope = promotion.scope === "ALL_PACKS"
      
      const result = isActivePromotion && matchesScope
      
      
      return result
    })
    
    return isInPromotion
  })

  const getPromotionForItem = (item: any, isPack: boolean = false) => {
    return promotions.find(promotion => 
      promotion.isActive && 
      !isExpired(promotion.validUntil) &&
      isActive(promotion.validFrom, promotion.validUntil) &&
      ((!isPack && (promotion.scope === "ALL_PRODUCTS" || 
        (promotion.scope === "SPECIFIC_PRODUCTS" && 
         promotion.applicableProducts?.some(p => p.id === item.id)) ||
        (promotion.scope === "SPECIFIC_CATEGORIES" && 
         promotion.applicableCategories?.some(c => c.name === item.category)))) ||
       (isPack && promotion.scope === "ALL_PACKS"))
    )
  }

  const calculateDiscountedPrice = (originalPrice: number, promotion: any) => {
    if (promotion.type === "PERCENTAGE") {
      return originalPrice * (1 - promotion.discount / 100)
    } else if (promotion.type === "FIXED") {
      return Math.max(0, originalPrice - promotion.discount)
    }
    return originalPrice
  }

  const getDiscountText = (promotion: any) => {
    if (promotion.type === "PERCENTAGE") {
      return `-${promotion.discount}%`
    } else if (promotion.type === "FIXED") {
      return `-${promotion.discount}DA`
    } else if (promotion.type === "SHIPPING") {
      return t("common.freeShipping")
    }
    return ""
  }

  // Create promotional items
  const promotionalItems = [
    ...promotionalProducts.map(item => ({ ...item, type: 'product' as const })),
    ...promotionalPacks.map(item => ({ ...item, type: 'pack' as const }))
  ]

  // If no promotions exist, show all products and packs as promotional items
  const fallbackItems = promotions.length === 0 ? [
    ...products.map(item => ({ ...item, type: 'product' as const })),
    ...packs.map(item => ({ ...item, type: 'pack' as const }))
  ] : []

  // Create promotion cards
  const promotionCards = promotions.map(promotion => ({
    ...promotion,
    type: 'promotion' as const,
    name: promotion.title,
    description: promotion.description,
    price: 0, // Promotions don't have prices
    image: promotion.image
  }))

  // Combine all items
  const allItems = promotions.length === 0 ? fallbackItems : [
    ...promotionalItems,
    ...promotionCards
  ]

  // Load initial data
  useEffect(() => {
    if (activeTab === "promotions" && promotions.length === 0) {
      dispatch(fetchPromotions({ page: 0, size: 10, reset: true }))
    }
  }, [dispatch, activeTab, promotions.length])


  // Filter by tab first
  let tabFilteredItems = activeTab === "all" ? allItems : 
                        activeTab === "products" ? allItems.filter(item => item.type === 'product') :
                        activeTab === "packs" ? allItems.filter(item => item.type === 'pack') :
                        allItems.filter(item => item.type === 'promotion')

  // Then filter by search term
  const filteredItems = searchTerm ? tabFilteredItems.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.description.toLowerCase().includes(searchTerm.toLowerCase())
  ) : tabFilteredItems

  // Show loading state only if no data is available yet
  if (products.length === 0 && packs.length === 0 && promotions.length === 0) {
    return (
      <div className={`flex items-center justify-center ${maxHeight} ${className}`}>
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (allItems.length === 0) {
    return (
      <div className={`flex flex-col items-center justify-center ${maxHeight} ${className}`}>
        <div className="text-gray-400 mb-4">
          <Tag className="w-16 h-16 mx-auto" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          {promotions.length === 0 ? "Aucune promotion disponible" : t("promotions.noPromotionalItems")}
        </h3>
        <p className="text-gray-600 text-center max-w-md">
          {promotions.length === 0 
            ? "Il n'y a actuellement aucune promotion active. Tous les produits et packs sont affichés ci-dessous."
            : t("promotions.noPromotionalItemsDesc")
          }
        </p>
        {promotions.length === 0 && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              💡 <strong>Info:</strong> Aucune promotion n'a été trouvée dans la base de données. 
              Vérifiez que le backend est configuré avec des promotions actives.
            </p>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className={`${className}`}>
      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit mb-6">
        <button
          onClick={() => setActiveTab("all")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
            activeTab === "all"
              ? "bg-white text-gray-900 shadow-sm"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          {t("promotions.allItems")} ({allItems.length})
        </button>
        <button
          onClick={() => setActiveTab("products")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
            activeTab === "products"
              ? "bg-white text-gray-900 shadow-sm"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          <ShoppingBag className="w-4 h-4 mr-2 inline" />
          {t("promotions.products")} ({promotionalProducts.length})
        </button>
        <button
          onClick={() => setActiveTab("packs")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
            activeTab === "packs"
              ? "bg-white text-gray-900 shadow-sm"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          <Package className="w-4 h-4 mr-2 inline" />
          {t("promotions.packs")} ({promotionalPacks.length})
        </button>
        <button
          onClick={() => setActiveTab("promotions")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
            activeTab === "promotions"
              ? "bg-white text-gray-900 shadow-sm"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          <Gift className="w-4 h-4 mr-2 inline" />
          {t("promotions.activePromotions")} ({promotions.length})
        </button>
      </div>

      {/* Scrollable Items */}
      <div className={`overflow-y-auto ${maxHeight} pr-2`}>
        <div className="space-y-4">
          {filteredItems.map((item, index) => {
            // Handle promotion cards differently
            if (item.type === 'promotion') {
              const promotion = item
              const isExpired = (dateString: string) => new Date(dateString) < new Date()
              const isActive = (validFrom: string, validUntil: string) => {
                const now = new Date()
                const startDate = new Date(validFrom)
                const endDate = new Date(validUntil)
                return now >= startDate && now <= endDate
              }

              return (
                <motion.div
                  key={`promotion-${item.id}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                >
                  <Card className="hover:shadow-lg transition-all duration-300">
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-4">
                        {/* Image */}
                        <div className="relative w-20 h-20 flex-shrink-0">
                          <img
                            src={item.image || "/placeholder.svg"}
                            alt={item.name}
                            className="w-full h-full object-cover rounded-lg"
                          />
                          <div className="absolute -top-2 -right-2 flex flex-col gap-1">
                            {promotion.type === "PERCENTAGE" && (
                              <Badge className="bg-red-500 text-white text-xs">
                                -{promotion.discount}%
                              </Badge>
                            )}
                            {promotion.type === "SHIPPING" && (
                              <Badge className="bg-green-500 text-white text-xs">{t("common.freeShipping")}</Badge>
                            )}
                            {promotion.type === "FIXED" && (
                              <Badge className="bg-blue-500 text-white text-xs">-{promotion.discount}DA</Badge>
                            )}
                          </div>
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h3 className="text-lg font-semibold text-gray-900 truncate">
                                {item.name}
                              </h3>
                              <p className="text-sm text-gray-600 line-clamp-2">
                                {item.description}
                              </p>
                              
                              {/* Status Badge */}
                              <div className="mt-2">
                                {isExpired(promotion.validUntil) ? (
                                  <Badge variant="destructive" className="text-xs">
                                    {t("promotions.expired")}
                                  </Badge>
                                ) : isActive(promotion.validFrom, promotion.validUntil) ? (
                                  <Badge className="bg-green-500 text-white text-xs">
                                    {t("promotions.active")}
                                  </Badge>
                                ) : (
                                  <Badge variant="secondary" className="text-xs">
                                    {t("promotions.comingSoon")}
                                  </Badge>
                                )}
                              </div>

                              {/* Date Information */}
                              <div className="mt-2 space-y-1">
                                <div className="flex items-center text-gray-500 text-xs">
                                  <Clock className="w-3 h-3 mr-1" />
                                  <span>{t("promotions.validUntil")} {formatDate(promotion.validUntil)}</span>
                                </div>
                                {promotion.minOrderAmount && (
                                  <div className="text-yellow-600 text-xs">
                                    {t("promotions.minOrder")}: {promotion.minOrderAmount.toLocaleString()}{t("common.currency")}
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Action Button */}
                            <div className="flex flex-col items-end space-y-2">
                              <Button asChild size="sm">
                                <Link href={promotion.scope === "ALL_PACKS" ? "/packs" : "/produits"}>
                                  <Gift className="w-4 h-4 mr-2" />
                                  {promotion.scope === "ALL_PACKS" ? t("promotions.viewPacks") : t("promotions.viewProducts")}
                                </Link>
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )
            }

            // Handle product/pack items
            const promotion = getPromotionForItem(item, item.type === 'pack')
            const discountedPrice = promotion ? calculateDiscountedPrice(item.price, promotion) : item.price
            const discountText = promotion ? getDiscountText(promotion) : ""

            return (
              <motion.div
                key={`${item.type}-${item.id}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <Card className="hover:shadow-lg transition-all duration-300">
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-4">
                      {/* Image */}
                      <div className="relative w-20 h-20 flex-shrink-0">
                        <img
                          src={item.image || "/placeholder.svg"}
                          alt={item.name}
                          className="w-full h-full object-cover rounded-lg"
                        />
                        {discountText && (
                          <Badge className="absolute -top-2 -right-2 bg-red-500 text-white text-xs">
                            {discountText}
                          </Badge>
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-900 truncate">
                              {item.name}
                            </h3>
                            <p className="text-sm text-gray-600 line-clamp-2">
                              {item.description}
                            </p>
                            
                            {/* Price */}
                            <div className="flex items-center space-x-2 mt-2">
                              <span className="text-lg font-bold text-gray-900">
                                {discountedPrice.toLocaleString()}{t("common.currency")}
                              </span>
                              {promotion && discountedPrice < item.price && (
                                <>
                                  <span className="text-sm text-gray-500 line-through">
                                    {item.price.toLocaleString()}{t("common.currency")}
                                  </span>
                                  <Badge variant="secondary" className="text-xs">
                                    {Math.round(((item.price - discountedPrice) / item.price) * 100)}% {t("common.off")}
                                  </Badge>
                                </>
                              )}
                            </div>

                            {/* Promotion Info */}
                            {promotion && (
                              <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                                <div className="flex items-center">
                                  <Clock className="w-3 h-3 mr-1" />
                                  <span>{t("promotions.validUntil")} {formatDate(promotion.validUntil)}</span>
                                </div>
                                {promotion.minOrderAmount && (
                                  <div className="text-yellow-600">
                                    {t("promotions.minOrder")}: {promotion.minOrderAmount.toLocaleString()}{t("common.currency")}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>

                          {/* Action Button */}
                          <div className="flex flex-col items-end space-y-2">
                            <Button asChild size="sm">
                              <Link href={item.type === 'pack' ? `/packs/${item.id}` : `/produits/${item.id}`}>
                                {item.type === 'pack' ? (
                                  <Package className="w-4 h-4 mr-2" />
                                ) : (
                                  <ShoppingBag className="w-4 h-4 mr-2" />
                                )}
                                {t("common.viewDetails")}
                              </Link>
                            </Button>
                            
                            {item.type === 'pack' && (
                              <Badge variant="outline" className="text-xs">
                                <Package className="w-3 h-3 mr-1" />
                                {t("promotions.pack")}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
          
          {/* Loading indicator for infinite scroll */}
          {activeTab === "promotions" && (
            <div ref={loadingRef} className="flex justify-center py-4">
              {loading ? (
                <LoadingSpinner size="sm" />
              ) : !hasMore && promotions.length > 0 ? (
                <p className="text-gray-500 text-sm">{t("common.noMoreItems")}</p>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
