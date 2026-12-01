"use client"

import { useEffect, useState, useCallback } from "react"
import { useParams, useSearchParams } from "next/navigation"
import { useDispatch, useSelector } from "react-redux"
import { motion } from "framer-motion"
import { ShoppingCart, Package, ShieldCheck, RefreshCw, Star, Truck, Clock, Phone, Mail, Globe, ArrowRight, Eye, Gift, Percent, ChevronLeft, ChevronRight, Minus, Plus, ShoppingBag, Sparkles, Check, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel"
import Image from "next/image"
import Link from "next/link"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { useTranslation } from "react-i18next"
import type { RootState, AppDispatch } from "@/store/store"
import { fetchPacks, fetchPacksByPromotionId } from "@/store/slices/packsSlice"
import { fetchPromotions, type Promotion } from "@/store/slices/promotionsSlice"
import type { Product } from "@/store/slices/productsSlice"
import { fetchProducts } from "@/store/slices/productsSlice"
import { addToCart } from "@/store/slices/cartSlice"
import LoadingSpinner from "@/components/ui/LoadingSpinner"
import DeliveryCompanyDisplay from "@/components/ui/DeliveryCompanyDisplay"
import { PACKS_COLORS, PACKS_TW_CLASSES } from "@/lib/packsColors"
import { trackViewContent } from "@/lib/pixel"
import { useClientService } from "@/hooks/useClientService"

export default function PackDetailsPage() {
  const { t, i18n } = useTranslation()
  const isRTL = i18n.language === "ar"
  const params = useParams()
  const searchParams = useSearchParams()
  const packId = params.id as string
  const dispatch = useDispatch<AppDispatch>()
  const router = useRouter()
  const { clientService } = useClientService()
  const showAddToCart = clientService?.showAddToCart !== false

  const { items: packs, loading, error } = useSelector((state: RootState) => state.packs)
  const { items: promotions } = useSelector((state: RootState) => state.promotions)
  const allProducts = useSelector((state: RootState) => state.products.items)
  const pack = packs.find(p => p.id === packId)

  // Get promotion from URL parameter
  const promotionId = searchParams.get('promotionId')
  const selectedPromotion = promotionId ? promotions.find(p => p.id === promotionId || p.id.toString() === promotionId) : null

  const [quantity, setQuantity] = useState(1)
  const [carouselApi, setCarouselApi] = useState<CarouselApi>()
  const [currentSlide, setCurrentSlide] = useState(0)

  useEffect(() => {
    if (!carouselApi) return
    setCurrentSlide(carouselApi.selectedScrollSnap())
    const onSelect = () => {
      setCurrentSlide(carouselApi.selectedScrollSnap())
    }
    carouselApi.on("select", onSelect)
    return () => {
      carouselApi.off("select", onSelect)
    }
  }, [carouselApi])

  // Explicit, directional navigation for RTL (Arabic) & LTR (French)
  const scrollRight = useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation()
    if (!carouselApi) return
    if (isRTL) {
      carouselApi.scrollPrev()
    } else {
      carouselApi.scrollNext()
    }
  }, [carouselApi, isRTL])

  const scrollLeft = useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation()
    if (!carouselApi) return
    if (isRTL) {
      carouselApi.scrollNext()
    } else {
      carouselApi.scrollPrev()
    }
  }, [carouselApi, isRTL])

  // Keyboard navigation for pack images
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return

      if (e.key === "ArrowLeft") {
        scrollLeft()
      } else if (e.key === "ArrowRight") {
        scrollRight()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [scrollLeft, scrollRight])

  useEffect(() => {
    // Fetch promotions if not loaded
    if (promotions.length === 0) {
      dispatch(fetchPromotions({ page: 0, size: 100, reset: true }))
    }
  }, [dispatch, promotions.length])

  useEffect(() => {
    // If we have a promotionId in URL, fetch packs using the promotion endpoint
    if (promotionId && promotions.length > 0) {
      dispatch(fetchPacksByPromotionId(promotionId))
    } else if (packs.length === 0) {
      dispatch(fetchPacks({ reset: true }))
    }
  }, [dispatch, promotionId, packs.length, promotions.length])

  // Fetch products to display their images in pack details
  useEffect(() => {
    if (allProducts.length === 0) {
      dispatch(fetchProducts({ page: 0, size: 1000, reset: true }))
    }
  }, [dispatch, allProducts.length])

  // Debug logging and Pixel ViewContent tracking for pack data
  useEffect(() => {
    if (pack) {
      trackViewContent({
        id: pack.id,
        name: pack.name,
        category: "Pack",
        price: pack.packPrice,
        adFacebookPixelId: pack.facebookPixelId,
        adTiktokPixelId: pack.tiktokPixelId,
      })
    }
  }, [pack])

  const handleAddToCart = () => {
    if (!pack) return
    
    if (!pack.isAvailable) {
      toast.error(t("common.outOfStock") as string)
      return
    }
    
    // Add pack to cart
    dispatch(addToCart({ pack, quantity }))
    toast.success(t("common.addedToCart", { product: pack.name }) as string)
  }

  const handleOrderNow = () => {
    if (!pack) return
    
    // Navigate to order page with pack and promotion if applicable
    const url = promotionId 
      ? `/commander?packId=${pack.id}&type=pack&promotionId=${promotionId}`
      : `/commander?packId=${pack.id}&type=pack`
    router.push(url)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  const isEmptyState = error && (error.includes("404") || error.includes("not found"))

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
              {t("packs.errorLoadingPack")}
            </p>
            <div className="flex gap-3 justify-center">
              <Button 
                onClick={() => window.location.reload()} 
                className="bg-red-500 hover:bg-red-600 text-white"
              >
                {t("common.tryAgain")}
              </Button>
              <Button 
                onClick={() => router.push("/packs")}
                variant="outline"
              >
                {t("packs.backToPacks")}
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    )
  }

  if (!pack) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center py-16 px-4"
        >
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 border-2 border-gray-200 rounded-2xl p-10 max-w-lg mx-auto shadow-lg">
            <div className="text-gray-300 mb-6">
              <Package className="w-24 h-24 mx-auto" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">{t("packs.packNotFound")}</h1>
            <p className="text-gray-600 mb-6">
              {t("packs.packNotFoundDescription")}
            </p>
            <Button 
              onClick={() => router.push("/packs")}
              className="bg-purple-500 hover:bg-purple-600 text-white font-semibold shadow-md"
            >
              <Package className="w-4 h-4 mr-2" />
              {t("packs.seeAllPacks")}
            </Button>
          </div>
        </motion.div>
      </div>
    )
  }

  // Check for active promotion
  const hasActivePromotion = pack.hasPromotion && pack.promotionalPrice !== undefined && pack.promotionalPrice !== null
  const displayPrice = hasActivePromotion && pack.promotionalPrice ? pack.promotionalPrice : (pack.packPrice || 0)
  const hasDiscount = pack.originalPrice > (pack.packPrice || 0) || hasActivePromotion
  const originalPriceForComparison = hasActivePromotion ? pack.packPrice : pack.originalPrice

  // Check if there's a valid promotion discount (not 0)
  const hasValidPromotionDiscount = hasActivePromotion || 
    (pack.promotionType === "PERCENTAGE" && pack.promotionDiscount && pack.promotionDiscount > 0) ||
    (pack.promotionType === "FIXED" && pack.promotionAmount && pack.promotionAmount > 0)
  
  // Calculate discount percentage for display (only if > 0)
  const calculateDiscountPercentage = () => {
    if (selectedPromotion && selectedPromotion.type === 'PERCENTAGE') {
      return selectedPromotion.discount > 0 ? selectedPromotion.discount : 0
    }
    if (pack.promotionType === 'PERCENTAGE' && pack.promotionDiscount) {
      return pack.promotionDiscount > 0 ? pack.promotionDiscount : 0
    }
    if (hasActivePromotion && pack.packPrice && pack.promotionalPrice) {
      const calculated = Math.round(((pack.packPrice - pack.promotionalPrice) / pack.packPrice) * 100)
      return calculated > 0 ? calculated : 0
    }
    if (originalPriceForComparison > 0 && displayPrice < originalPriceForComparison) {
      const calculated = Math.round(((1 - displayPrice / originalPriceForComparison) * 100))
      return calculated > 0 ? calculated : 0
    }
    return 0
  }
  
  const discountPercentage = calculateDiscountPercentage()

  // Get products included in the pack
  const packProducts = (pack.products || [])
    .map((productNameOrId) => {
      // Try to find by ID first, then by name (backend sends product names)
      const product = (allProducts as Product[]).find(
        (pr) => pr.id === productNameOrId || pr.name === productNameOrId
      )
      return product
    })
    .filter((product): product is Product => Boolean(product))

  // Get other packs (exclude current pack)
  const otherPacks = packs.filter(p => p.id !== packId).slice(0, 4)

  return (
    <div className="min-h-screen bg-gray-50 py-8 lg:py-12" dir={isRTL ? "rtl" : "ltr"}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col lg:flex-row"
        >
          {/* Pack Images Carousel */}
          <div className="lg:w-1/2 p-4 lg:p-8 flex flex-col items-center justify-center bg-gray-50/60 relative border-b lg:border-b-0 lg:border-e border-gray-100">
            {/* Promotion Badge on Image */}
            {selectedPromotion && (
              (selectedPromotion.type === 'PERCENTAGE' && selectedPromotion.discount > 0) ||
              (selectedPromotion.type === 'FIXED' && selectedPromotion.discount > 0) ||
              (selectedPromotion.type === 'SHIPPING')
            ) ? (
              <Badge className={`absolute top-4 ${isRTL ? "right-4" : "left-4"} z-10 bg-gradient-to-r from-yellow-400 to-orange-500 text-gray-900 font-bold text-base sm:text-lg px-3.5 sm:px-4 py-1.5 sm:py-2 border-2 border-yellow-600 shadow-lg`}>
                {selectedPromotion.type === 'PERCENTAGE' && selectedPromotion.discount > 0 && `-${selectedPromotion.discount}%`}
                {selectedPromotion.type === 'FIXED' && selectedPromotion.discount > 0 && `-${selectedPromotion.discount} ${isRTL ? "د.ج" : "DA"}`}
                {selectedPromotion.type === 'SHIPPING' && t("common.freeShipping")}
              </Badge>
            ) : null}
            {hasValidPromotionDiscount && !selectedPromotion && (() => {
              const badgeContent = pack.promotionType === "PERCENTAGE" && pack.promotionDiscount && pack.promotionDiscount > 0
                ? `-${pack.promotionDiscount}%`
                : pack.promotionType === "FIXED" && pack.promotionAmount && pack.promotionAmount > 0
                ? `-${pack.promotionAmount} ${isRTL ? "د.ج" : "DA"}`
                : discountPercentage > 0
                ? `-${discountPercentage}%`
                : null
              
              return badgeContent ? (
                <Badge className={`absolute top-4 ${isRTL ? "right-4" : "left-4"} z-10 bg-red-500 hover:bg-red-600 text-base sm:text-lg px-3.5 sm:px-4 py-1.5 sm:py-2`}>
                  {badgeContent}
                </Badge>
              ) : null
            })()}

            {(() => {
              let imagesToShow: string[] = []
              try {
                const productImages = (pack.products || [])
                  .flatMap((productNameOrId) => {
                    const pr = (allProducts as Product[]).find(
                      (p) => p.id === productNameOrId || p.name === productNameOrId
                    )
                    if (!pr) return [] as string[]
                    const images = Array.isArray(pr.images) && pr.images.length > 0 ? pr.images : []
                    const fallback = pr.image ? [pr.image] : []
                    return [...images, ...fallback]
                  })
                  .filter((url): url is string => Boolean(url))

                imagesToShow = productImages.length > 0 ? productImages : [pack.image || "/placeholder.svg"]
              } catch (error) {
                imagesToShow = [pack.image || "/placeholder.svg"]
              }

              return (
                <div className="w-full max-w-2xl relative flex flex-col items-center">
                  <div className="relative w-full overflow-hidden rounded-xl">
                    <Carousel
                      key={`pack-carousel-${isRTL ? "rtl" : "ltr"}`}
                      setApi={setCarouselApi}
                      opts={{
                        loop: imagesToShow.length > 1,
                        direction: isRTL ? "rtl" : "ltr",
                      }}
                      className="w-full relative"
                    >
                      <CarouselContent className="-ml-0">
                        {imagesToShow.map((imgUrl, idx) => (
                          <CarouselItem key={`pack-image-${idx}-${imgUrl}`} className="pl-0">
                            <div className="relative w-full aspect-square max-w-full overflow-hidden rounded-xl bg-white shadow-sm">
                              <Image
                                src={imgUrl || "/placeholder.svg"}
                                alt={`${pack.name} - Image ${idx + 1}`}
                                fill
                                className="object-contain p-4 transition-transform duration-300 hover:scale-105"
                                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 600px"
                                priority={idx === 0}
                                quality={90}
                                onError={(e) => {
                                  const target = e.target as HTMLImageElement
                                  target.src = "/placeholder.svg"
                                }}
                              />
                            </div>
                          </CarouselItem>
                        ))}
                      </CarouselContent>

                      {/* Navigation buttons - only shown when there are multiple images */}
                      {imagesToShow.length > 1 && (
                        <>
                          {/* Left Navigation Button */}
                          <button
                            type="button"
                            onClick={scrollLeft}
                            className="carousel-nav-button absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 z-20 h-11 w-11 sm:h-12 sm:w-12 rounded-full bg-white/95 hover:bg-white text-gray-800 shadow-md hover:shadow-xl border border-gray-200/90 flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-90 backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-yellow-500 cursor-pointer group"
                            title={isRTL ? "الصورة التالية" : "Image précédente"}
                            aria-label={isRTL ? "الصورة التالية" : "Image précédente"}
                          >
                            <ChevronLeft className="w-6 h-6 text-gray-800 group-hover:text-yellow-600 transition-colors" />
                          </button>

                          {/* Right Navigation Button */}
                          <button
                            type="button"
                            onClick={scrollRight}
                            className="carousel-nav-button absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 z-20 h-11 w-11 sm:h-12 sm:w-12 rounded-full bg-white/95 hover:bg-white text-gray-800 shadow-md hover:shadow-xl border border-gray-200/90 flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-90 backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-yellow-500 cursor-pointer group"
                            title={isRTL ? "الصورة السابقة" : "Image suivante"}
                            aria-label={isRTL ? "الصورة السابقة" : "Image suivante"}
                          >
                            <ChevronRight className="w-6 h-6 text-gray-800 group-hover:text-yellow-600 transition-colors" />
                          </button>

                          {/* Image count badge */}
                          <div className="absolute top-3 end-3 z-10 bg-black/65 text-white text-xs px-2.5 py-1 rounded-full backdrop-blur-md font-medium tracking-wider shadow pointer-events-none">
                            <span dir="ltr">{currentSlide + 1} / {imagesToShow.length}</span>
                          </div>

                          {/* Interactive slide indicator dots */}
                          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md">
                            {imagesToShow.map((_, dotIdx) => (
                              <button
                                key={`dot-pack-${dotIdx}`}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  carouselApi?.scrollTo(dotIdx)
                                }}
                                className={`h-2 rounded-full transition-all duration-300 ${
                                  currentSlide === dotIdx ? "w-5 sm:w-6 bg-yellow-400 shadow-sm" : "w-2 bg-white/60 hover:bg-white"
                                }`}
                                aria-label={isRTL ? `صورة ${dotIdx + 1}` : `Image ${dotIdx + 1}`}
                              />
                            ))}
                          </div>
                        </>
                      )}
                    </Carousel>
                  </div>

                  {/* Thumbnail Selector */}
                  {imagesToShow.length > 1 && (
                    <div className="flex items-center justify-center gap-2 mt-4 overflow-x-auto py-1 px-2 max-w-full">
                      {imagesToShow.map((img, idx) => (
                        <button
                          key={`thumb-pack-${img}-${idx}`}
                          type="button"
                          onClick={() => carouselApi?.scrollTo(idx)}
                          className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden border-2 transition-all duration-200 bg-white flex-shrink-0 ${
                            currentSlide === idx
                              ? "border-yellow-500 ring-2 ring-yellow-400/50 scale-105 shadow-sm"
                              : "border-gray-200 opacity-70 hover:opacity-100 hover:border-gray-300"
                          }`}
                          aria-label={`Thumbnail ${idx + 1}`}
                        >
                          <Image
                            src={img || "/placeholder.svg"}
                            alt={`${pack.name} thumbnail ${idx + 1}`}
                            fill
                            className="object-contain p-1"
                            sizes="64px"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )
            })()}
          </div>

          {/* Pack Details */}
          <div className="lg:w-1/2 p-6 lg:p-10 flex flex-col justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-gray-900 mb-3 tracking-tight leading-snug">
                {pack.name}
              </h1>
              
              {pack.description && (
                <p className="text-gray-600 text-base sm:text-lg mb-6 leading-relaxed">
                  {pack.description}
                </p>
              )}

              {/* Promotion Badge - Show when viewing from promotion page */}
              {selectedPromotion && (
                ((selectedPromotion.type === 'PERCENTAGE' && selectedPromotion.discount > 0) ||
                 (selectedPromotion.type === 'FIXED' && selectedPromotion.discount > 0) ||
                 (selectedPromotion.type === 'SHIPPING')) && (
                  <div className="mb-4">
                    <Badge className="bg-gradient-to-r from-yellow-400 to-orange-500 text-gray-900 font-bold text-base sm:text-lg px-4 py-1.5 border-2 border-yellow-600 shadow-md">
                      <Gift className="w-4 h-4 me-2" />
                      {selectedPromotion.type === 'PERCENTAGE' && selectedPromotion.discount > 0 && `-${selectedPromotion.discount}% ${t("common.promotions")}`}
                      {selectedPromotion.type === 'FIXED' && selectedPromotion.discount > 0 && `-${selectedPromotion.discount} ${isRTL ? "د.ج" : "DA"} ${t("common.promotions")}`}
                      {selectedPromotion.type === 'SHIPPING' && t("common.freeShipping")}
                    </Badge>
                  </div>
                )
              )}

              {/* Price display with proper RTL / LTR currency format */}
              <div className="flex items-baseline gap-3 mb-6 flex-wrap" dir={isRTL ? "rtl" : "ltr"}>
                <span className="text-3xl sm:text-4xl font-black text-yellow-600 tracking-tight">
                  {displayPrice.toLocaleString("fr-DZ")} <span className="text-2xl font-bold">{isRTL ? "د.ج" : "DA"}</span>
                </span>
                {hasDiscount && (
                  <span className="text-gray-400 line-through text-lg sm:text-xl font-medium">
                    {hasActivePromotion && pack.packPrice 
                      ? pack.packPrice.toLocaleString("fr-DZ") 
                      : originalPriceForComparison > 0 
                      ? originalPriceForComparison.toLocaleString("fr-DZ") 
                      : pack.packPrice.toLocaleString("fr-DZ")
                    } {isRTL ? "د.ج" : "DA"}
                  </span>
                )}
                {hasDiscount && discountPercentage > 0 && (
                  <Badge variant="destructive" className="text-sm font-bold px-2.5 py-1 rounded-lg shadow-sm">
                    {selectedPromotion && selectedPromotion.type === 'PERCENTAGE' && selectedPromotion.discount > 0
                      ? `-${selectedPromotion.discount}%`
                      : selectedPromotion && selectedPromotion.type === 'FIXED' && selectedPromotion.discount > 0
                      ? `${t("common.youSave")} ${selectedPromotion.discount} ${isRTL ? "د.ج" : "DA"}`
                      : pack.promotionType === 'PERCENTAGE' && pack.promotionDiscount && pack.promotionDiscount > 0
                      ? `-${pack.promotionDiscount}%`
                      : discountPercentage > 0
                      ? `-${discountPercentage}%`
                      : null
                    }
                  </Badge>
                )}
              </div>
              
              {/* Display promotion info banner if active */}
              {hasActivePromotion && (
                <div className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-xl p-4 mb-6 shadow-xs">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="destructive" className="text-xs font-bold px-2 py-0.5">
                      {t("common.activePromotion")}
                    </Badge>
                  </div>
                  <div className="text-sm text-gray-700 font-medium">
                    {selectedPromotion && selectedPromotion.type === 'PERCENTAGE' && (
                      <p>
                        {selectedPromotion.discount}% {t("common.reduction")} - 
                        {t("common.youSave")} {pack.packPrice && pack.promotionalPrice ? (pack.packPrice - pack.promotionalPrice).toLocaleString("fr-DZ") : '0'} {isRTL ? "د.ج" : "DA"}
                      </p>
                    )}
                    {selectedPromotion && selectedPromotion.type === 'FIXED' && (
                      <p>
                        {t("common.youSave")} {selectedPromotion.discount.toLocaleString("fr-DZ")} {isRTL ? "د.ج" : "DA"}
                      </p>
                    )}
                    {selectedPromotion && selectedPromotion.type === 'SHIPPING' && (
                      <p>{t("common.freeShipping")}</p>
                    )}
                    {!selectedPromotion && pack.promotionType === 'PERCENTAGE' && (
                      <p>
                        {pack.promotionDiscount}% {t("common.reduction")} - 
                        {t("common.youSave")} {pack.promotionAmount?.toLocaleString("fr-DZ") || '0'} {isRTL ? "د.ج" : "DA"}
                      </p>
                    )}
                    {!selectedPromotion && pack.promotionType === 'FIXED' && (
                      <p>
                        {t("common.youSave")} {pack.promotionAmount?.toLocaleString("fr-DZ") || '0'} {isRTL ? "د.ج" : "DA"}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Delivery Company Information */}
              {pack.deliveryCompany && (
                <div className="mb-5 w-full">
                  <DeliveryCompanyDisplay 
                    deliveryCompany={pack.deliveryCompany}
                    className="w-full"
                  />
                </div>
              )}

              {/* Trust badges cards (Stock, Guarantee, Validity/Payment) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 my-6">
                {/* Stock badge */}
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-50/80 border border-emerald-200/60 text-emerald-800 transition-all hover:bg-emerald-50">
                  <div className="p-2 rounded-lg bg-emerald-100 text-emerald-600 shrink-0">
                    <Package className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold leading-tight">
                      {pack.isAvailable ? t("common.availableInStock") : t("common.outOfStock")}
                    </p>
                    <p className="text-[11px] text-emerald-600/80 mt-0.5 truncate">
                      {pack.isAvailable ? (isRTL ? "حزمة جاهزة للشحن" : "Pack complet disponible") : (isRTL ? "غير متوفر حالياً" : "Indisponible")}
                    </p>
                  </div>
                </div>

                {/* Guarantee badge */}
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-amber-50/80 border border-amber-200/60 text-amber-900 transition-all hover:bg-amber-50">
                  <div className="p-2 rounded-lg bg-amber-100 text-amber-600 shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold leading-tight">
                      {isRTL ? "ضمان الجودة" : t("common.guarantee")}
                    </p>
                    <p className="text-[11px] text-amber-700/80 mt-0.5 truncate">
                      {isRTL ? "منتجات أصلية 100%" : "Produits de qualité"}
                    </p>
                  </div>
                </div>

                {/* Validity or Payment badge */}
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-blue-50/80 border border-blue-200/60 text-blue-900 transition-all hover:bg-blue-50">
                  <div className="p-2 rounded-lg bg-blue-100 text-blue-600 shrink-0">
                    {pack.validUntil ? <Clock className="w-4 h-4" /> : <RefreshCw className="w-4 h-4" />}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold leading-tight truncate">
                      {pack.validUntil
                        ? `${t("common.validUntil")}: ${new Date(pack.validUntil).toLocaleDateString(isRTL ? "ar-DZ" : "fr-FR")}`
                        : (isRTL ? "الدفع بعد التسليم" : t("common.paymentAfterDelivery"))
                      }
                    </p>
                    <p className="text-[11px] text-blue-700/80 mt-0.5 truncate">
                      {pack.validUntil
                        ? (isRTL ? "عرض لفترة محدودة" : "Offre à durée limitée")
                        : (isRTL ? "معاينة قبل الدفع" : "Paiement à la livraison")
                      }
                    </p>
                  </div>
                </div>
              </div>

              {/* Interactive Quantity Selector */}
              <div className="flex items-center gap-4 my-6">
                <span className="text-sm font-bold text-gray-800">
                  {t("common.quantity")}:
                </span>
                <div className="inline-flex items-center border border-gray-300 rounded-xl bg-white shadow-xs overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                    className="p-2.5 px-3 text-gray-600 hover:bg-gray-100 active:scale-90 transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center font-bold text-gray-900 select-none text-base">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-2.5 px-3 text-gray-600 hover:bg-gray-100 active:scale-90 transition-all cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Action Buttons: Add to Cart & Order Now */}
              <div className="flex flex-col sm:flex-row gap-3 mb-8">
                {showAddToCart && (
                  <Button
                    className="flex-1 py-3.5 px-5 rounded-xl font-bold text-base bg-white border-2 border-yellow-500 text-yellow-700 hover:bg-yellow-50 shadow-md hover:shadow-lg transition-all active:scale-[0.98]"
                    onClick={handleAddToCart}
                    disabled={!pack.isAvailable}
                  >
                    <ShoppingCart className="w-5 h-5 me-2 shrink-0" />
                    {t("common.addToCart")}
                  </Button>
                )}

                {/* Order Now Button - Prominent filled CTA */}
                <button
                  type="button"
                  onClick={handleOrderNow}
                  disabled={!pack.isAvailable}
                  className={`${
                    showAddToCart ? "flex-1" : "w-full"
                  } py-3.5 px-6 rounded-xl font-bold text-base sm:text-lg text-white bg-gradient-to-r from-red-600 via-rose-600 to-red-600 hover:from-red-700 hover:to-rose-700 active:scale-[0.98] shadow-lg shadow-red-500/30 hover:shadow-xl hover:shadow-red-500/40 transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  <ShoppingBag className="w-5 h-5 shrink-0" />
                  <span>{isRTL ? "اشتري الآن" : t("common.orderNow")}</span>
                </button>
              </div>
            </div>

            {/* Features & Savings Section */}
            <div>
              {pack.features && pack.features.length > 0 && (
                <div className="mb-5 bg-gray-50/70 rounded-2xl p-4 sm:p-5 border border-gray-100">
                  <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-3.5 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500 shrink-0" />
                    <span>{t("common.features")}</span>
                  </h3>
                  <ul className="space-y-2.5">
                    {pack.features.map((feature, index) => (
                      <li key={`pack-feature-${feature}-${index}`} className="flex items-start gap-2 text-sm text-gray-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Savings Information */}
              {pack.savings && pack.originalPrice > 0 && !hasActivePromotion && (
                <div className="bg-gradient-to-r from-yellow-50 to-amber-50 p-4 rounded-xl border border-yellow-200/80 shadow-xs">
                  <h3 className="text-sm font-bold text-yellow-800 mb-1.5 flex items-center gap-2">
                    <Gift className="w-4 h-4 text-yellow-600 shrink-0" />
                    <span>{t("common.savings")}</span>
                  </h3>
                  <p className="text-yellow-900 font-bold text-base">
                    {t("common.youSave")} {(pack.savings || 0).toLocaleString("fr-DZ")} {isRTL ? "د.ج" : "DA"} ({Math.round(((pack.savings || 0) / pack.originalPrice) * 100)}%)
                  </p>
                  <p className="text-yellow-700 text-xs mt-1">
                    {t("common.packValue")}: {pack.originalPrice.toLocaleString("fr-DZ")} {isRTL ? "د.ج" : "DA"}
                  </p>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Products Included in Pack */}
        {packProducts.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className={`mt-8 ${PACKS_TW_CLASSES.bgCard} rounded-2xl ${PACKS_TW_CLASSES.shadowCard} p-6 lg:p-10`}
          >
            <h2 className={`text-2xl lg:text-3xl font-bold ${PACKS_TW_CLASSES.textHeading} mb-6 flex items-center gap-2`}>
              <Package className="w-6 h-6" />
              {t("packs.productsIncluded")}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {packProducts.map((product, index) => {
                const hasProductDiscount = product.discountPrice && product.discountPrice < (product.price || 0)
                const productDisplayPrice = product.discountPrice || product.price || 0
                const hasActivePromotion = product.hasPromotion && product.promotionalPrice !== undefined && product.promotionalPrice !== null
                const finalDisplayPrice = hasActivePromotion && product.promotionalPrice ? product.promotionalPrice : productDisplayPrice

                return (
                  <motion.div
                    key={product.id || `product-${index}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                    className={`${PACKS_TW_CLASSES.bgSecondaryLight} rounded-xl overflow-hidden hover:${PACKS_TW_CLASSES.shadowCardHover} transition-all duration-300 group cursor-pointer`}
                    onClick={() => router.push(`/produits/${product.id}`)}
                  >
                    <div className="relative h-48 overflow-hidden bg-gray-100">
                      <Image
                        src={product.images?.[0] || product.image || "/placeholder.svg"}
                        alt={product.name}
                        fill
                        className="object-cover transition-transform duration-500 ease-in-out group-hover:scale-110"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />
                      {(hasProductDiscount || hasActivePromotion) && (
                        <Badge className={`absolute top-2 ${isRTL ? "right-2" : "left-2"} bg-red-500 text-white`}>
                          {hasActivePromotion && product.promotionType === 'PERCENTAGE'
                            ? `-${product.promotionDiscount}%`
                            : `-${Math.round(((product.price - finalDisplayPrice) / product.price) * 100)}%`
                          }
                        </Badge>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className={`text-lg font-semibold ${PACKS_TW_CLASSES.textHeading} mb-2 line-clamp-2 group-hover:${PACKS_TW_CLASSES.textPrimary} transition-colors`}>
                        {product.name}
                      </h3>
                      <p className={`${PACKS_TW_CLASSES.textNeutral} text-sm mb-3 line-clamp-2`}>
                        {product.description}
                      </p>
                      <div className="flex items-center justify-between">
                        <div>
                          {hasProductDiscount && !hasActivePromotion && (
                            <span className={`${PACKS_TW_CLASSES.textMuted} line-through text-sm me-2`}>
                              {product.price?.toLocaleString("fr-DZ")} {isRTL ? "د.ج" : "DA"}
                            </span>
                          )}
                          <span className={`text-xl font-bold ${PACKS_TW_CLASSES.textPrimary}`}>
                            {finalDisplayPrice.toLocaleString("fr-DZ")} {isRTL ? "د.ج" : "DA"}
                          </span>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          className={PACKS_TW_CLASSES.btnSecondary}
                          onClick={(e) => {
                            e.stopPropagation()
                            router.push(`/produits/${product.id}`)
                          }}
                        >
                          <Eye className="w-4 h-4 me-1.5" />
                          {t("common.viewDetails")}
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </motion.div>
        )}

        {/* Other Packs Section */}
        {otherPacks.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-8"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className={`text-2xl lg:text-3xl font-bold ${PACKS_TW_CLASSES.textHeading} flex items-center gap-2`}>
                <Package className="w-6 h-6" />
                {t("packs.otherPacks")}
              </h2>
              <Button
                asChild
                variant="outline"
                className={PACKS_TW_CLASSES.btnSecondary}
              >
                <Link href="/packs">
                  {t("packs.seeAllPacks")}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {otherPacks.map((otherPack, index) => {
                const otherPackImages = (otherPack.products || [])
                  .flatMap((productNameOrId) => {
                    const product = (allProducts as Product[]).find(
                      (pr) => pr.id === productNameOrId || pr.name === productNameOrId
                    )
                    if (!product) return [] as string[]
                    const images = Array.isArray(product.images) && product.images.length > 0 ? product.images : []
                    const fallback = product.image ? [product.image] : []
                    return [...images, ...fallback]
                  })
                  .filter((url): url is string => Boolean(url))

                const imageToShow = otherPackImages.length > 0 ? otherPackImages[0] : (otherPack.image || "/placeholder.svg")
                const hasOtherPackDiscount = otherPack.originalPrice > otherPack.packPrice

                return (
                  <motion.div
                    key={otherPack.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                    className={`${PACKS_TW_CLASSES.bgCard} rounded-xl ${PACKS_TW_CLASSES.shadowCard} overflow-hidden hover:${PACKS_TW_CLASSES.shadowCardHover} transition-all duration-300 group cursor-pointer`}
                    onClick={() => router.push(`/packs/${otherPack.id}`)}
                  >
                    <div className="relative h-48 overflow-hidden bg-gray-100">
                      <Image
                        src={imageToShow}
                        alt={otherPack.name}
                        fill
                        className="object-cover transition-transform duration-500 ease-in-out group-hover:scale-110"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                      />
                      <div className={`absolute top-2 ${isRTL ? "right-2" : "left-2"}`}>
                        <Badge className={`${PACKS_TW_CLASSES.badgeSavings} font-bold text-xs px-2 py-1`}>
                          {t("common.youSave")} {otherPack.savings.toLocaleString("fr-DZ")} {isRTL ? "د.ج" : "DA"}
                        </Badge>
                      </div>
                      {!otherPack.isAvailable && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                          <Badge variant="destructive" className="text-sm px-3 py-1">
                            {t("common.outOfStock")}
                          </Badge>
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className={`text-lg font-semibold ${PACKS_TW_CLASSES.textHeading} mb-2 line-clamp-2 group-hover:${PACKS_TW_CLASSES.textPrimary} transition-colors`}>
                        {otherPack.name}
                      </h3>
                      <p className={`${PACKS_TW_CLASSES.textNeutral} text-sm mb-3 line-clamp-2`}>
                        {otherPack.description}
                      </p>
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          {hasOtherPackDiscount && (
                            <span className={`${PACKS_TW_CLASSES.textMuted} line-through text-sm me-2`}>
                              {otherPack.originalPrice.toLocaleString("fr-DZ")} {isRTL ? "د.ج" : "DA"}
                            </span>
                          )}
                          <span className={`text-xl font-bold ${PACKS_TW_CLASSES.textPrimary}`}>
                            {otherPack.packPrice.toLocaleString("fr-DZ")} {isRTL ? "د.ج" : "DA"}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          className="flex-1 h-9 rounded-xl text-xs font-bold bg-gradient-to-r from-red-600 via-rose-600 to-red-600 hover:from-red-700 hover:via-rose-700 hover:to-red-700 text-white shadow-md shadow-red-500/25 active:scale-[0.98] transition-all border-0 flex items-center justify-center gap-1.5"
                          disabled={!otherPack.isAvailable}
                          onClick={(e) => {
                            e.stopPropagation()
                            router.push(`/commander?packId=${otherPack.id}&type=pack`)
                          }}
                        >
                          <Zap className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                          <span>{t("common.orderNow")}</span>
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-9 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200/80 shadow-none transition-colors"
                          onClick={(e) => {
                            e.stopPropagation()
                            router.push(`/packs/${otherPack.id}`)
                          }}
                        >
                          <Eye className="w-3.5 h-3.5 text-slate-600" />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}
