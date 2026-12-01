"use client"

import { useEffect, useState, useCallback, useMemo } from "react"
import Image from "next/image"
import { useDispatch, useSelector } from "react-redux"
import { motion } from "framer-motion"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { useSearchParams } from "next/navigation"
import type { RootState, AppDispatch } from "@/store/store"
import { fetchPromotions, type Promotion } from "@/store/slices/promotionsSlice"
import { fetchPacks, fetchPacksByPromotionId, type Pack } from "@/store/slices/packsSlice"
import type { Product } from "@/store/slices/productsSlice"
import { fetchProducts } from "@/store/slices/productsSlice"
import LoadingSpinner from "@/components/ui/LoadingSpinner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Search, Package, Star, ShoppingCart, Eye, X, Gift, Clock, Percent, Zap } from "lucide-react"
import DeliveryCompanyDisplay from "@/components/ui/DeliveryCompanyDisplay"
import { PACKS_COLORS, PACKS_TW_CLASSES } from "@/lib/packsColors"
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll"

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

  // Pack Card Component - defined before use (matching product card dimensions)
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
    selectedPromotion: Promotion | null
    allProducts: Product[]
    isCompact?: boolean
  }) {
    const { t, i18n } = useTranslation()
    const isRTL = i18n.language === "ar"
    const currency = isRTL ? "د.ج" : "DA"
    const originalPrice = pack.packPrice || pack.originalPrice || 0
    const savingsAmount = hasActivePromotion && pack.promotionalPrice && pack.packPrice
      ? pack.packPrice - pack.promotionalPrice
      : (pack.savings || (originalPrice > displayPrice ? originalPrice - displayPrice : 0))

    const discountPercentage = originalPrice > 0 && displayPrice < originalPrice
      ? Math.round(((originalPrice - displayPrice) / originalPrice) * 100)
      : 0
    
    const cardContent = (
      <Link 
        href={`/packs/${pack.id}${selectedPromotion ? `?promotionId=${selectedPromotion.id}` : ''}`}
        className="flex flex-col h-full"
      >
        <div className="relative overflow-hidden bg-slate-50">
          {/* Discount Badge */}
          {(hasActivePromotion || discountPercentage > 0) && (
            <span className={`absolute top-2.5 ${isRTL ? "right-2.5" : "left-2.5"} z-20 bg-rose-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm tracking-wide`}>
              {pack.promotionType === "PERCENTAGE" && pack.promotionDiscount
                ? `-${pack.promotionDiscount}%`
                : pack.promotionType === "FIXED" && pack.promotionAmount
                ? `-${pack.promotionAmount} ${currency}`
                : `-${discountPercentage}%`}
            </span>
          )}
          
          {/* Savings Badge */}
          {savingsAmount > 0 && (
            <span className={`absolute top-2.5 ${isRTL ? "left-2.5" : "right-2.5"} z-20 bg-gradient-to-r from-amber-400 to-orange-500 text-slate-900 font-extrabold text-[11px] px-2.5 py-1 rounded-full shadow-sm`}>
              {t("common.youSave")} {savingsAmount.toLocaleString(isRTL ? "ar-DZ" : "fr-FR")} {currency}
            </span>
          )}
          
          {/* Stock Badge */}
          {!pack.isAvailable && (
            <div className="absolute inset-0 z-20 bg-slate-950/45 backdrop-blur-[2px] flex items-center justify-center">
              <span className="bg-slate-900/95 text-white text-xs font-semibold px-3 py-1 rounded-full shadow-md">
                {t("common.outOfStock")}
              </span>
            </div>
          )}

          {/* Product count pill */}
          {pack.products && pack.products.length > 0 && (
            <span className={`absolute bottom-2.5 ${isRTL ? "right-2.5" : "left-2.5"} z-20 bg-slate-900/80 backdrop-blur-md text-white text-[10px] sm:text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-xs`}>
              📦 {pack.products.length} {isRTL ? "منتجات" : "produits"}
            </span>
          )}

          {/* Pack Images Grid */}
          <div className="relative aspect-square overflow-hidden">
            {(() => {
              try {
                // Collect all product images from pack products
                const productImages = (pack.products || [])
                  .flatMap((productNameOrId) => {
                    const product = allProducts.find(
                      (pr) => pr.id === productNameOrId || pr.name === productNameOrId
                    )
                    if (!product) return [] as string[]
                    const images = Array.isArray(product.images) && product.images.length > 0 ? product.images : []
                    const fallback = product.image ? [product.image] : []
                    return [...images, ...fallback]
                  })
                  .filter((url): url is string => Boolean(url) && url !== "/placeholder.svg")

                // Use product images if available, otherwise use pack image
                const imagesToShow = productImages.length > 0 
                  ? productImages 
                  : (pack.image && pack.image !== "/placeholder.svg" ? [pack.image] : ["/placeholder.svg"])

                // Display images in a grid layout
                if (imagesToShow.length === 1) {
                  return (
                    <div className="relative w-full h-full">
                      <Image
                        src={imagesToShow[0]}
                        alt={pack.name}
                        fill
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />
                    </div>
                  )
                } else if (imagesToShow.length === 2) {
                  return (
                    <div className="grid grid-cols-2 h-full gap-0.5">
                      {imagesToShow.slice(0, 2).map((url, idx) => (
                        <div key={idx} className="relative w-full h-full">
                          <Image
                            src={url}
                            alt={`${pack.name} - Image ${idx + 1}`}
                            fill
                            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 16vw"
                          />
                        </div>
                      ))}
                    </div>
                  )
                } else if (imagesToShow.length === 3) {
                  return (
                    <div className="grid grid-cols-2 h-full gap-0.5">
                      <div className="relative row-span-2">
                        <Image
                          src={imagesToShow[0]}
                          alt={`${pack.name} - Image 1`}
                          fill
                          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 16vw"
                        />
                      </div>
                      <div className="relative">
                        <Image
                          src={imagesToShow[1]}
                          alt={`${pack.name} - Image 2`}
                          fill
                          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 16vw"
                        />
                      </div>
                      <div className="relative">
                        <Image
                          src={imagesToShow[2]}
                          alt={`${pack.name} - Image 3`}
                          fill
                          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 16vw"
                        />
                      </div>
                    </div>
                  )
                } else {
                  return (
                    <div className="grid grid-cols-2 h-full gap-0.5">
                      {imagesToShow.slice(0, 4).map((url, idx) => (
                        <div key={idx} className="relative w-full h-full">
                          {idx === 3 && imagesToShow.length > 4 && (
                            <div className="absolute inset-0 bg-black/50 z-10 flex items-center justify-center">
                              <span className="text-white font-bold text-sm">+{imagesToShow.length - 4}</span>
                            </div>
                          )}
                          <Image
                            src={url}
                            alt={`${pack.name} - Image ${idx + 1}`}
                            fill
                            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 16vw"
                          />
                        </div>
                      ))}
                    </div>
                  )
                }
              } catch (error) {
                console.error("Error loading pack images:", error)
                return (
                  <div className="relative w-full h-full">
                    <Image
                      src={pack.image || "/placeholder.svg"}
                      alt={pack.name}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                  </div>
                )
              }
            })()}

            {/* Vignette on hover */}
            <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10" />

            {/* Countdown Timer Overlay */}
            {hasActivePromotion && timeLeft && timeLeft.total > 0 && isPromotionEnding && (
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-2 z-20">
                <div className="flex items-center justify-center gap-2 text-white">
                  <Clock className="w-3.5 h-3.5" />
                  <div className="flex items-center gap-1 text-[10px] font-semibold">
                    <span className="bg-white/20 px-2 py-1 rounded backdrop-blur-sm">
                      {String(timeLeft.hours).padStart(2, '0')}h
                    </span>
                    <span className="bg-white/20 px-2 py-1 rounded backdrop-blur-sm">
                      {String(timeLeft.minutes).padStart(2, '0')}m
                    </span>
                    <span className="px-2 py-1 rounded backdrop-blur-sm font-bold bg-rose-600">
                      {String(timeLeft.seconds).padStart(2, '0')}s
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Card Body */}
        <div className="p-4 flex flex-col flex-1 justify-between gap-3 bg-white text-start">
          <div className="space-y-1.5">
            {/* Promotion Badge in Content */}
            {hasActivePromotion && (
              <div className="pb-0.5">
                <Badge className="bg-gradient-to-r from-red-500 to-rose-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                  🔥 {pack.promotionType === 'PERCENTAGE' && pack.promotionDiscount ? `-${pack.promotionDiscount}%` : `-${discountPercentage}%`} {t("common.promotions")}
                </Badge>
              </div>
            )}

            {/* Pack Name */}
            <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug line-clamp-1 group-hover:text-amber-600 transition-colors duration-200 capitalize">
              {pack.name}
            </h3>

            {/* Description */}
            {pack.description && (
              <p className="text-xs sm:text-sm text-slate-500 line-clamp-2 leading-relaxed">
                {pack.description}
              </p>
            )}

            {/* Price */}
            <div className="pt-1 space-y-1">
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {displayPrice.toLocaleString("fr-FR")}
                </span>
                <span className="text-xs sm:text-sm font-bold text-slate-600">
                  {currency}
                </span>
                {originalPrice > displayPrice && (
                  <span className="text-xs sm:text-sm text-slate-400 line-through font-normal ml-1">
                    {originalPrice.toLocaleString("fr-FR")} {currency}
                  </span>
                )}
              </div>

              {savingsAmount > 0 && (
                <div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 rounded-md">
                    <span>{t("common.youSave")}</span>
                    <span>{savingsAmount.toLocaleString("fr-FR")} {currency}</span>
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-2">
            <Button
              asChild
              disabled={!pack.isAvailable}
              className="flex-1 h-10 px-3 rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-r from-red-600 via-rose-600 to-red-600 hover:from-red-700 hover:via-rose-700 hover:to-red-700 text-white shadow-md shadow-red-500/25 active:scale-[0.98] transition-all border-0 flex items-center justify-center gap-1.5"
            >
              <Link href={`/commander?packId=${pack.id}&type=pack`} onClick={(e) => e.stopPropagation()}>
                <Zap className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                <span>{t("common.orderNow")}</span>
              </Link>
            </Button>

            <Button
              asChild
              className="flex-1 h-10 px-3 rounded-xl text-xs sm:text-sm font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200/80 shadow-none transition-colors flex items-center justify-center gap-1.5"
            >
              <Link href={`/packs/${pack.id}`} onClick={(e) => e.stopPropagation()}>
                <Eye className="w-3.5 h-3.5 text-slate-600" />
                <span>{t("common.viewDetails")}</span>
              </Link>
            </Button>
          </div>
        </div>
      </Link>
    )
    
    // Return with or without animation based on promotion view
    if (selectedPromotion) {
      return (
        <div className="h-full flex flex-col bg-white rounded-2xl border border-slate-100 shadow-[0_2px_10px_rgba(0,0,0,0.04)] hover:shadow-[0_14px_30px_rgba(0,0,0,0.1)] hover:border-slate-200 transition-all duration-300 overflow-hidden group">
          {cardContent}
        </div>
      )
    }
    
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        whileHover={{ y: -4 }}
        className="h-full flex flex-col bg-white rounded-2xl border border-slate-100 shadow-[0_2px_10px_rgba(0,0,0,0.04)] hover:shadow-[0_14px_30px_rgba(0,0,0,0.1)] hover:border-slate-200 transition-all duration-300 overflow-hidden group"
      >
        {cardContent}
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
        {/* Header - Aligned to right in Arabic */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className={`mb-8 ${isRTL ? "text-right" : "text-left"}`}
          style={{ textAlign: isRTL ? 'right' : 'left' }}
        >
          <div className={`flex flex-col gap-1.5 mb-4 ${isRTL ? "items-start text-right" : "items-start text-left"}`}>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-1">
              {selectedPromotion ? selectedPromotion.title : t("common.packs")}
            </h1>
            <p className="text-xs sm:text-sm lg:text-base text-gray-600">
              {selectedPromotion ? selectedPromotion.description : t("packs.subtitle")}
            </p>
            {selectedPromotion && (
              <div className="pt-2">
                <Link href="/packs">
                  <Button variant="outline" size="sm" className="text-xs sm:text-sm rounded-xl">
                    <X className={`w-3.5 h-3.5 ${isRTL ? "ml-1.5" : "mr-1.5"}`} />
                    {t("common.clearFilter")}
                  </Button>
                </Link>
              </div>
            )}
          </div>
          {selectedPromotion && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-200 rounded-xl p-3 sm:p-4 mb-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3">
                <div className="flex items-center gap-2.5">
                  <Gift className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-600 shrink-0" />
                  <div>
                    <p className="font-bold text-xs sm:text-sm text-gray-900">{selectedPromotion.title}</p>
                    {selectedPromotion.type === "PERCENTAGE" && (
                      <p className="text-[11px] sm:text-xs text-gray-600">
                        {t("promotions.discount")}: -{selectedPromotion.discount}%
                      </p>
                    )}
                  </div>
                </div>
                <div className="sm:ms-auto">
                  <Badge className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold text-[10px] sm:text-xs">
                    {selectedPromotion.type === "PERCENTAGE" && `-${selectedPromotion.discount}%`}
                    {selectedPromotion.type === "FIXED" && `-${selectedPromotion.discount} ${isRTL ? "د.ج" : "DA"}`}
                    {selectedPromotion.type === "SHIPPING" && t("common.freeShipping")}
                  </Badge>
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Search */}
        <div className="mb-8 flex justify-start">
          <div className="relative w-full max-w-md group">
            <div
              className={`absolute inset-y-0 flex items-center pointer-events-none text-gray-400 group-focus-within:text-amber-500 transition-colors z-10 ${
                isRTL ? "right-4" : "left-4"
              }`}
            >
              <Search className="w-4 h-4 no-rtl-flip" />
            </div>
            <Input
              type="text"
              placeholder={t("common.searchPacks")}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`rounded-full h-11 bg-white border-gray-200 shadow-xs text-sm ${
                isRTL ? "pr-12 pl-10 text-right" : "pl-12 pr-10 text-left"
              }`}
            />
          </div>
        </div>

        {/* Packs Grid or Empty State - Matching product card grid layout */}
        {filteredPacks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPacks.map((pack, index) => {
              // Pack Card Component with promotion support
              const hasActivePromotion = !!(pack.hasPromotion && pack.promotionalPrice !== undefined && pack.promotionalPrice !== null)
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
                selectedPromotion={selectedPromotion || null}
                allProducts={allProducts}
                isCompact={false}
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
