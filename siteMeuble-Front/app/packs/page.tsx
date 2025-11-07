"use client"

import { useEffect, useState, useCallback, useMemo } from "react"
import { useDispatch, useSelector } from "react-redux"
import { motion } from "framer-motion"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { useSearchParams } from "next/navigation"
import type { RootState, AppDispatch } from "@/store/store"
import { fetchPromotions } from "@/store/slices/promotionsSlice"
import { fetchPacks, fetchPacksByPromotionId, type Pack } from "@/store/slices/packsSlice"
import type { Product } from "@/store/slices/productsSlice"
import { fetchProducts } from "@/store/slices/productsSlice"
import LoadingSpinner from "@/components/ui/LoadingSpinner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Search, Package, Star, ShoppingCart, Eye, X, Gift, Clock, Percent } from "lucide-react"
import DeliveryCompanyDisplay from "@/components/ui/DeliveryCompanyDisplay"
import { PACKS_COLORS, PACKS_TW_CLASSES } from "@/lib/packsColors"
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll"
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel"
import type { CarouselApi } from "@/components/ui/carousel"

export default function PacksPage() {
  const { t, i18n } = useTranslation()
  const isRTL = i18n.language === "ar"
  const dispatch = useDispatch<AppDispatch>()
  const searchParams = useSearchParams()
  const { items: packs, loading, error, hasMore, currentPage } = useSelector((state: RootState) => state.packs)
  const { items: promotions } = useSelector((state: RootState) => state.promotions)
  const allProducts = useSelector((state: RootState) => state.products.items)
  const [searchTerm, setSearchTerm] = useState("")
  
  // Get promotion from URL parameter
  const promotionId = searchParams.get('promotionId')
  const selectedPromotion = promotionId ? promotions.find(p => p.id === promotionId) : null

  useEffect(() => {
    // Fetch promotions if not loaded (needed for filtering)
    if (promotions.length === 0) {
      dispatch(fetchPromotions({ page: 0, size: 100, reset: true }))
    }
  }, [dispatch, promotions.length])

  useEffect(() => {
    // If we have a promotionId in URL, wait for promotions to load first
    if (promotionId && promotions.length === 0) {
      return // Wait for promotions to load
    }
    
    // If we have a promotionId, fetch packs using the promotion endpoint
    if (promotionId) {
      dispatch(fetchPacksByPromotionId(promotionId))
    } else {
      // Otherwise, fetch packs normally
      dispatch(fetchPacks({ page: 0, size: 10, reset: true }))
    }
  }, [dispatch, promotionId, promotions.length])

  // Fetch products to display their images in pack cards
  useEffect(() => {
    if (allProducts.length === 0) {
      dispatch(fetchProducts({ page: 0, size: 1000, reset: true }))
    }
  }, [dispatch, allProducts.length])

  const handleLoadMore = useCallback(() => {
    // Avoid duplicate loads while loading
    if (loading) return
    dispatch(fetchPacks({ page: currentPage + 1, size: 10, reset: false }))
  }, [dispatch, currentPage, loading])

  const { loadingRef } = useInfiniteScroll({
    hasMore,
    loading,
    onLoadMore: handleLoadMore,
    threshold: 300,
  })

  // Countdown Timer Hook for promotion - moved outside component to avoid hooks violation
  const useCountdown = (targetDate: string | undefined) => {
    const [timeLeft, setTimeLeft] = useState({
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      total: 0
    })

    useEffect(() => {
      if (!targetDate) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, total: 0 })
        return
      }
      
      const calculateTimeLeft = () => {
        const now = new Date().getTime()
        const target = new Date(targetDate).getTime()
        const difference = target - now

        if (difference > 0) {
          setTimeLeft({
            days: Math.floor(difference / (1000 * 60 * 60 * 24)),
            hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
            minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
            seconds: Math.floor((difference % (1000 * 60)) / 1000),
            total: difference
          })
        } else {
          setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, total: 0 })
        }
      }

      calculateTimeLeft()
      const interval = setInterval(calculateTimeLeft, 1000)

      return () => clearInterval(interval)
    }, [targetDate])

    return timeLeft
  }

  // Calculate countdown once at component level (not inside map)
  const promotionEndDate = selectedPromotion?.validUntil
  const timeLeft = useCountdown(promotionEndDate)
  const isPromotionEnding = timeLeft.total > 0 && timeLeft.total < 24 * 60 * 60 * 1000 // Less than 24 hours

  // Pack Card Component - defined before use
  function PackCardComponent({ 
    pack, 
    index, 
    hasActivePromotion, 
    displayPrice, 
    timeLeft, 
    isPromotionEnding,
    selectedPromotion,
    allProducts,
    isCompact = false
  }: { 
    pack: Pack
    index: number
    hasActivePromotion: boolean
    displayPrice: number
    timeLeft: ReturnType<typeof useCountdown>
    isPromotionEnding: boolean
    selectedPromotion: typeof selectedPromotion
    allProducts: Product[]
    isCompact?: boolean
  }) {
    const { t, i18n } = useTranslation()
    const isRTL = i18n.language === "ar"
    
    return (
      <motion.div
        key={pack.id}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -1 }}
        className={`${PACKS_TW_CLASSES.bgCard} ${isCompact ? 'rounded-xl' : 'rounded-2xl'} ${PACKS_TW_CLASSES.shadowCard} overflow-hidden hover:${PACKS_TW_CLASSES.shadowCardHover} transition-all duration-300 ${isPromotionEnding && !isCompact ? 'ring-2 ring-red-500 ring-opacity-50' : ''}`}
      >
        <div className={`relative overflow-hidden ${isCompact ? 'h-48' : 'h-64'}`}>
          {(() => {
            try {
              const productImages = (pack.products || [])
                .flatMap((productNameOrId) => {
                  // Try to find by ID first, then by name (backend sends product names)
                  const product = allProducts.find(
                    (pr) => pr.id === productNameOrId || pr.name === productNameOrId
                  )
                  if (!product) return [] as string[]
                  const images = Array.isArray(product.images) && product.images.length > 0 ? product.images : []
                  const fallback = product.image ? [product.image] : []
                  return [...images, ...fallback]
                })
                .filter((url): url is string => Boolean(url))

              const imagesToShow = productImages.length > 0 ? productImages : [pack.image || "/placeholder.svg"]

              return (
                <PackImageCarousel imageUrls={imagesToShow} />
              )
            } catch (error) {
              console.error("Error loading pack images:", error)
              return (
                <PackImageCarousel imageUrls={[pack.image || "/placeholder.svg"]} />
              )
            }
          })()}
          
          {/* Promotion Badge - Top Left (like product cards) */}
          {hasActivePromotion && (
            <Badge className={`absolute ${isCompact ? 'top-2 left-2' : 'top-4 left-4'} z-20 bg-red-500 hover:bg-red-600 ${isCompact ? 'text-xs' : 'text-sm'}`}>
              {pack.promotionType === "PERCENTAGE" && pack.promotionDiscount
                ? `-${pack.promotionDiscount}%`
                : pack.promotionAmount
                ? `-${pack.promotionAmount}DA`
                : `-${Math.round(((pack.packPrice - displayPrice) / pack.packPrice) * 100)}%`
              }
            </Badge>
          )}
          
          {/* Savings Badge - Only show if no promotion badge */}
          {!hasActivePromotion && pack.savings && (
            <div className={`absolute ${isCompact ? 'top-2 left-2' : 'top-4 left-4'}`}>
              <Badge className={`${PACKS_TW_CLASSES.badgeSavings} font-bold ${isCompact ? 'text-sm px-2 py-0.5' : 'text-lg px-3 py-1'}`}>
                {t("common.youSave")} {(pack.savings || 0).toLocaleString(isRTL ? "ar-DZ" : "fr-FR")} DA
              </Badge>
            </div>
          )}
          
          {!pack.isAvailable && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <Badge variant="destructive" className={`${PACKS_TW_CLASSES.badgeUnavailable} text-lg px-4 py-2`}>
                {t("common.outOfStock")}
              </Badge>
            </div>
          )}
          
          {/* Countdown Timer Overlay - Show when promotion is ending (only in compact mode if ending soon) */}
          {hasActivePromotion && timeLeft && timeLeft.total > 0 && (!isCompact || isPromotionEnding) && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: isCompact ? 0.1 : index * 0.1 + 0.3 }}
              className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent ${isCompact ? 'p-2' : 'p-3'} z-10`}
            >
              <div className="flex items-center justify-center gap-2 text-white">
                <Clock className={`${isCompact ? 'w-3 h-3' : 'w-4 h-4'}`} />
                <div className={`flex items-center gap-1 ${isCompact ? 'gap-1' : 'gap-1.5'} ${isCompact ? 'text-[10px]' : 'text-xs'} font-semibold`}>
                  {timeLeft.days > 0 && !isCompact && (
                    <span className="bg-white/20 px-2 py-1 rounded backdrop-blur-sm">
                      {timeLeft.days}j
                    </span>
                  )}
                  <span className="bg-white/20 px-2 py-1 rounded backdrop-blur-sm">
                    {String(timeLeft.hours).padStart(2, '0')}h
                  </span>
                  <span className="bg-white/20 px-2 py-1 rounded backdrop-blur-sm">
                    {String(timeLeft.minutes).padStart(2, '0')}m
                  </span>
                  <span className={`px-2 py-1 rounded backdrop-blur-sm font-bold ${isPromotionEnding ? 'bg-red-500/90' : 'bg-white/20'}`}>
                    {String(timeLeft.seconds).padStart(2, '0')}s
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        <div className={isCompact ? "p-4" : "p-6"}>
          {/* Promotion Badge in Content (like product cards) */}
          {hasActivePromotion && (
            <div className={isCompact ? "mb-2" : "mb-3"}>
              <Badge className={`bg-gradient-to-r from-red-500 to-red-600 text-white ${isCompact ? 'text-xs' : 'text-sm'} font-bold px-2 py-1`}>
                🔥 {pack.promotionType === 'PERCENTAGE' 
                  ? `-${pack.promotionDiscount}%` 
                  : pack.promotionAmount 
                  ? `-${pack.promotionAmount}DA` 
                  : `-${Math.round(((pack.packPrice - displayPrice) / pack.packPrice) * 100)}%`
                } {t("common.promotions")}
              </Badge>
            </div>
          )}

          <h3 className={`${isCompact ? 'text-lg' : 'text-2xl'} font-bold ${PACKS_TW_CLASSES.textHeading} ${isCompact ? 'mb-2' : 'mb-3'}`}>{pack.name}</h3>
          <p className={`${PACKS_TW_CLASSES.textNeutral} ${isCompact ? 'mb-3 text-sm' : 'mb-4'} line-clamp-2`}>{pack.description}</p>

          {/* Features - Hide in compact mode or show only first 2 */}
          {pack.features && pack.features.length > 0 && !isCompact && (
            <div className="mb-4">
              <h4 className={`font-semibold ${PACKS_TW_CLASSES.textHeading} mb-2`}>{t("common.features")}:</h4>
              <ul className="space-y-1">
                {pack.features.map((feature, idx) => (
                  <li key={idx} className={`flex items-center text-sm ${PACKS_TW_CLASSES.textNeutral}`}>
                    <Star className={`w-4 h-4 mr-2 ${PACKS_TW_CLASSES.textPrimary} fill-current flex-shrink-0`} />
                    <span className="line-clamp-1">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Pricing - Like product cards */}
          <div className={isCompact ? "mb-3" : "mb-6"}>
            <div className="flex items-center justify-between mb-2">
              <div>
                <span className={`${isCompact ? 'text-lg' : 'text-2xl'} font-bold text-gray-900`}>
                  {displayPrice.toLocaleString(isRTL ? "ar-DZ" : "fr-FR")} DA
                </span>
                {hasActivePromotion && pack.packPrice && (
                  <span className={`${isCompact ? 'text-xs' : 'text-sm'} text-gray-500 line-through block ${isCompact ? 'mt-0.5' : 'mt-1'}`}>
                    {pack.packPrice.toLocaleString(isRTL ? "ar-DZ" : "fr-FR")} DA
                  </span>
                )}
                {!hasActivePromotion && pack.originalPrice && pack.originalPrice !== pack.packPrice && (
                  <span className={`${isCompact ? 'text-xs' : 'text-sm'} text-gray-500 line-through block ${isCompact ? 'mt-0.5' : 'mt-1'}`}>
                    {pack.originalPrice.toLocaleString(isRTL ? "ar-DZ" : "fr-FR")} DA
                  </span>
                )}
              </div>
            </div>
            {hasActivePromotion && pack.promotionalPrice && pack.packPrice && (
              <p className={`${isCompact ? 'text-xs' : 'text-sm'} text-green-600 font-medium`}>
                {t("common.youSave")} {(pack.packPrice - pack.promotionalPrice).toLocaleString(isRTL ? "ar-DZ" : "fr-FR")} DA
                {pack.promotionType === "PERCENTAGE" && pack.promotionDiscount && (
                  <span className="ml-1">({pack.promotionDiscount}% {t("common.promotion")})</span>
                )}
              </p>
            )}
            {!hasActivePromotion && !isCompact && (
              <p className={`text-sm ${PACKS_TW_CLASSES.textSecondary} font-medium`}>
                {t("common.youSave")} {(pack.savings || 0).toLocaleString(isRTL ? "ar-DZ" : "fr-FR")} DA (
                {pack.originalPrice > 0 ? Math.round(((pack.savings || 0) / pack.originalPrice) * 100) : 0}%)
              </p>
            )}
          </div>

          {/* Delivery Company - Hide in compact mode */}
          {!isCompact && (
            <div className="mb-4">
              <DeliveryCompanyDisplay 
                deliveryCompany={pack.deliveryCompany}
                className="text-sm"
              />
            </div>
          )}

          {/* Validity / Promotion Info - Hide in compact mode */}
          {!isCompact && hasActivePromotion && selectedPromotion && (
            <div className={`text-xs ${isPromotionEnding ? 'text-red-600 font-bold' : PACKS_TW_CLASSES.textMuted} mb-4`}>
              {isPromotionEnding ? (
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {t("promotions.endingSoon")} - {t("promotions.validUntil")}: {new Date(selectedPromotion.validUntil).toLocaleDateString(isRTL ? "ar-DZ" : "fr-FR")}
                </span>
              ) : (
                <span>
                  {t("promotions.validUntil")}: {new Date(selectedPromotion.validUntil).toLocaleDateString(isRTL ? "ar-DZ" : "fr-FR")}
                </span>
              )}
            </div>
          )}
          {!isCompact && !hasActivePromotion && pack.validUntil && (
            <div className={`text-xs ${PACKS_TW_CLASSES.textMuted} mb-4`}>
              Offre valable jusqu'au {new Date(pack.validUntil).toLocaleDateString(isRTL ? "ar-DZ" : "fr-FR")}
            </div>
          )}

          {/* Actions */}
          <div className={`flex ${isCompact ? 'gap-2' : 'gap-3'}`}>
            <Button variant="order" asChild className={`${PACKS_TW_CLASSES.btnOrder} flex-1 ${isCompact ? 'text-sm py-2' : ''} ${hasActivePromotion ? 'bg-gradient-to-r from-red-500 to-red-600 text-white border-red-600 hover:from-red-600 hover:to-red-700 shadow-lg shadow-red-300/50' : ''}`} disabled={!pack.isAvailable}>
              <Link href={`/commander?packId=${pack.id}&type=pack`}>
                <ShoppingCart className={`${isCompact ? 'w-3 h-3' : 'w-4 h-4'} mr-2`} />
                {t("common.orderNow")}
              </Link>
            </Button>
            {!isCompact && (
              <Button variant="outline" asChild className={PACKS_TW_CLASSES.btnSecondary}>
                <Link href={`/packs/${pack.id}`}>
                  <Eye className="w-4 h-4 mr-2" />
                  {t("common.viewDetails")}
                </Link>
              </Button>
            )}
          </div>
        </div>
      </motion.div>
    )
  }

  // Filter packs by search term (promotion filtering is done by backend)
  const filteredPacks = useMemo(() => {
    // Apply search filter only
    try {
      return packs.filter(
        (pack) =>
          (pack.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
          (pack.description || "").toLowerCase().includes(searchTerm.toLowerCase()),
      )
    } catch (error) {
      console.error("Error filtering packs:", error)
      return packs
    }
  }, [packs, searchTerm])

  function PackImageCarousel({ imageUrls }: { imageUrls: string[] }) {
    const [api, setApi] = useState<CarouselApi | null>(null)
    const [imageErrors, setImageErrors] = useState<Set<number>>(new Set())

    useEffect(() => {
      if (!api || imageUrls.length <= 1) return
      const interval = setInterval(() => {
        api.scrollNext()
      }, 2500)
      return () => clearInterval(interval)
    }, [api, imageUrls.length])

    const handleImageError = (idx: number) => {
      setImageErrors(prev => new Set(prev).add(idx))
    }

    if (imageUrls.length <= 1) {
      const url = imageUrls[0] || "/placeholder.svg"
      return (
        <img
          src={url}
          alt="pack image"
          className="w-full h-full object-cover"
          loading="lazy"
          onError={() => {
            const img = document.querySelector('img[alt="pack image"]') as HTMLImageElement
            if (img) img.src = "/placeholder.svg"
          }}
        />
      )
    }

    const validImages = imageUrls.filter((url, idx) => !imageErrors.has(idx) && url)

    return (
      <Carousel className="w-full h-full" opts={{ loop: true }} setApi={setApi}>
        <CarouselContent>
          {imageUrls.map((url, idx) => (
            <CarouselItem key={`${url}-${idx}`}>
              <img
                src={url || "/placeholder.svg"}
                alt={`pack image ${idx + 1}`}
                className="w-full h-full object-cover"
                loading="lazy"
                onError={() => handleImageError(idx)}
              />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    )
  }

  const EmptyState = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="text-center py-16"
    >
      <div className="bg-gradient-to-br from-purple-50 to-blue-50 border-2 border-purple-200 rounded-3xl p-12 max-w-2xl mx-auto shadow-lg">
        <div className="text-purple-400 mb-6">
          <Package className="w-24 h-24 mx-auto" />
        </div>
        <h3 className="text-3xl font-bold text-gray-900 mb-4">
          {searchTerm ? t("packs.noPacksFound") : t("packs.noPacksAvailable")}
        </h3>
        <p className="text-lg text-gray-700 mb-6 max-w-xl mx-auto">
          {searchTerm 
            ? t("packs.noPacksMatchSearch", { searchTerm })
            : t("packs.preparingNewPacks")
          }
        </p>
        <div className="flex gap-4 justify-center">
          {searchTerm ? (
            <Button 
              onClick={() => setSearchTerm("")}
              className="bg-purple-500 hover:bg-purple-600 text-white font-semibold shadow-md"
            >
              {t("common.clearSearch")}
            </Button>
          ) : (
            <Button 
              asChild
              className="bg-purple-500 hover:bg-purple-600 text-white font-semibold shadow-md"
            >
              <Link href="/produits">
                <ShoppingCart className="w-4 h-4 mr-2" />
                {t("packs.viewOurProducts")}
              </Link>
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  )

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  const isEmptyState = error && (
    error.includes("404") || 
    error.includes("No packs") || 
    packs.length === 0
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
              {t("packs.connectionError")}
            </h3>
            <p className="text-red-700 mb-4">
              {t("common.errorLoadingPacks")}
            </p>
            <Button 
              onClick={() => window.location.reload()} 
              className="bg-red-500 hover:bg-red-600 text-white"
            >
              {t("common.tryAgain")}
            </Button>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className={`min-h-screen ${PACKS_TW_CLASSES.bgPage}`} dir={isRTL ? "rtl" : "ltr"}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className={`text-3xl lg:text-4xl font-bold ${PACKS_TW_CLASSES.textHeading} mb-2`}>
                {selectedPromotion ? selectedPromotion.title : t("common.packs")}
              </h1>
              <p className={`text-xl ${PACKS_TW_CLASSES.textMuted}`}>
                {selectedPromotion ? selectedPromotion.description : t("packs.subtitle")}
              </p>
            </div>
            {selectedPromotion && (
              <Link href="/packs">
                <Button variant="outline" size="sm">
                  <X className="w-4 h-4 mr-2" />
                  {t("common.clearFilter")}
                </Button>
              </Link>
            )}
          </div>
          {selectedPromotion && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-200 rounded-xl p-4 mb-4"
            >
              <div className="flex items-center gap-3">
                <Gift className="w-6 h-6 text-yellow-600" />
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">{selectedPromotion.title}</p>
                  {selectedPromotion.type === "PERCENTAGE" && (
                    <p className="text-sm text-gray-600">
                      {t("promotions.discount")}: -{selectedPromotion.discount}%
                    </p>
                  )}
                </div>
                <Badge className="bg-yellow-400 text-gray-900">
                  {selectedPromotion.type === "PERCENTAGE" && `-${selectedPromotion.discount}%`}
                  {selectedPromotion.type === "FIXED" && `-${selectedPromotion.discount}DA`}
                  {selectedPromotion.type === "SHIPPING" && t("common.freeShipping")}
                </Badge>
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Search */}
        <div className="mb-8">
          <div className="relative max-w-md">
            <Search
              className={`absolute top-1/2 transform -translate-y-1/2 ${PACKS_TW_CLASSES.textMuted} w-5 h-5 ${isRTL ? "right-3" : "left-3"}`}
            />
            <Input
              type="search"
              placeholder={t("common.searchPacks")}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`${PACKS_TW_CLASSES.borderNeutral} ${isRTL ? "pr-10" : "pl-10"}`}
            />
          </div>
        </div>

        {/* Packs Grid or Empty State */}
        {filteredPacks.length > 0 ? (
          <div className={`grid gap-6 ${selectedPromotion ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1 lg:grid-cols-2'}`}>
            {filteredPacks.map((pack, index) => {
              // Pack Card Component with promotion support
              const hasActivePromotion = pack.hasPromotion && pack.promotionalPrice !== undefined && pack.promotionalPrice !== null
              const displayPrice = hasActivePromotion && pack.promotionalPrice ? pack.promotionalPrice : (pack.packPrice || 0)
              
              return (
              <PackCardComponent 
                key={pack.id}
                pack={pack}
                index={index}
                hasActivePromotion={hasActivePromotion}
                displayPrice={displayPrice}
                timeLeft={timeLeft}
                isPromotionEnding={isPromotionEnding}
                selectedPromotion={selectedPromotion}
                allProducts={allProducts}
                isCompact={!!selectedPromotion}
              />
              )
            })}
          </div>
        ) : (
          <EmptyState />
        )}

        {/* Infinite Scroll Sentinel / Manual Load More Fallback */}
        {filteredPacks.length > 0 && (
          <div className="mt-10 flex flex-col items-center">
            {loading && (
              <div className="py-6">
                <LoadingSpinner />
              </div>
            )}
            {!loading && hasMore && (
              <Button onClick={handleLoadMore} variant="outline">
                {t("common.loadMore")}
              </Button>
            )}
            {/* Sentinel for IntersectionObserver */}
            <div ref={loadingRef as any} className="h-1 w-full" />
          </div>
        )}
      </div>
    </div>
  )
}
