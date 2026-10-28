"use client"

import { useEffect, useState } from "react"
import { useParams, useSearchParams } from "next/navigation"
import { useDispatch, useSelector } from "react-redux"
import { motion } from "framer-motion"
import { ShoppingCart, Package, ShieldCheck, RefreshCw, Star, Truck, Clock, Phone, Mail, Globe, ArrowRight, Eye, Gift, Percent } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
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
      console.log('Pack delivery company:', pack.deliveryCompany)
      console.log('Full pack data:', pack)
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
          className="bg-white rounded-lg shadow-lg overflow-hidden lg:flex"
        >
          {/* Pack Images: aggregate all product images in pack */}
          <div className="lg:w-1/2 p-4 lg:p-8 flex items-center justify-center bg-gray-100 relative">
            {/* Promotion Badge on Image */}
            {selectedPromotion && (
              (selectedPromotion.type === 'PERCENTAGE' && selectedPromotion.discount > 0) ||
              (selectedPromotion.type === 'FIXED' && selectedPromotion.discount > 0) ||
              (selectedPromotion.type === 'SHIPPING')
            ) ? (
              <Badge className="absolute top-4 left-4 z-10 bg-gradient-to-r from-yellow-400 to-orange-500 text-gray-900 font-bold text-lg px-4 py-2 border-2 border-yellow-600 shadow-lg">
                {selectedPromotion.type === 'PERCENTAGE' && selectedPromotion.discount > 0 && `-${selectedPromotion.discount}%`}
                {selectedPromotion.type === 'FIXED' && selectedPromotion.discount > 0 && `-${selectedPromotion.discount}DA`}
                {selectedPromotion.type === 'SHIPPING' && t("common.freeShipping")}
              </Badge>
            ) : null}
            {hasValidPromotionDiscount && !selectedPromotion && (() => {
              const badgeContent = pack.promotionType === "PERCENTAGE" && pack.promotionDiscount && pack.promotionDiscount > 0
                ? `-${pack.promotionDiscount}%`
                : pack.promotionType === "FIXED" && pack.promotionAmount && pack.promotionAmount > 0
                ? `-${pack.promotionAmount}DA`
                : discountPercentage > 0
                ? `-${discountPercentage}%`
                : null
              
              return badgeContent ? (
                <Badge className="absolute top-4 left-4 z-10 bg-red-500 hover:bg-red-600 text-lg px-4 py-2">
                  {badgeContent}
                </Badge>
              ) : null
            })()}
            <Carousel className="w-full max-w-2xl">
              <CarouselContent>
                  {(() => {
                    try {
                      const productImages = (pack.products || [])
                        .flatMap((productNameOrId) => {
                          // Try to find by ID first, then by name (backend sends product names)
                          const product = (allProducts as Product[]).find(
                            (pr) => pr.id === productNameOrId || pr.name === productNameOrId
                          )
                          if (!product) return [] as string[]
                          const images = Array.isArray(product.images) && product.images.length > 0 ? product.images : []
                          const fallback = product.image ? [product.image] : []
                          return [...images, ...fallback]
                        })
                        .filter((url): url is string => Boolean(url))

                      const imagesToShow = productImages.length > 0 ? productImages : [pack.image || "/placeholder.svg"]

                      return imagesToShow.map((imgUrl, idx) => (
                        <CarouselItem key={`pack-image-${idx}-${imgUrl}`}>
                          <div className="relative w-full aspect-square max-w-full overflow-hidden rounded-lg bg-white shadow-sm">
                            <Image
                              src={imgUrl || "/placeholder.svg"}
                              alt={`${pack.name} - Image ${idx + 1}`}
                              fill
                              className="object-contain p-4"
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
                      ))
                    } catch (error) {
                      console.error("Error loading pack images:", error)
                      return (
                        <CarouselItem key="pack-image-fallback">
                          <div className="relative w-full aspect-square max-w-full overflow-hidden rounded-lg bg-white shadow-sm">
                            <Image
                              src={pack.image || "/placeholder.svg"}
                              alt={pack.name}
                              fill
                              className="object-contain p-4"
                              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 600px"
                              priority
                              quality={90}
                              onError={(e) => {
                                const target = e.target as HTMLImageElement
                                target.src = "/placeholder.svg"
                              }}
                            />
                          </div>
                        </CarouselItem>
                      )
                    }
                  })()}
                </CarouselContent>
                <CarouselPrevious />
                <CarouselNext />
              </Carousel>
          </div>

          {/* Pack Details */}
          <div className="lg:w-1/2 p-6 lg:p-10">
            <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-3">{pack.name}</h1>
            
            <p className="text-gray-700 text-lg mb-6">{pack.description}</p>

            {/* Promotion Badge - Show when viewing from promotion page */}
            {selectedPromotion && (
              ((selectedPromotion.type === 'PERCENTAGE' && selectedPromotion.discount > 0) ||
               (selectedPromotion.type === 'FIXED' && selectedPromotion.discount > 0) ||
               (selectedPromotion.type === 'SHIPPING')) && (
                <div className="mb-4">
                  <Badge className="bg-gradient-to-r from-yellow-400 to-orange-500 text-gray-900 font-bold text-lg px-4 py-2 border-2 border-yellow-600 shadow-lg">
                    <Gift className="w-4 h-4 mr-2" />
                    {selectedPromotion.type === 'PERCENTAGE' && selectedPromotion.discount > 0 && `-${selectedPromotion.discount}% ${t("common.promotions")}`}
                    {selectedPromotion.type === 'FIXED' && selectedPromotion.discount > 0 && `-${selectedPromotion.discount}DA ${t("common.promotions")}`}
                    {selectedPromotion.type === 'SHIPPING' && t("common.freeShipping")}
                  </Badge>
                </div>
              )
            )}

            <div className="flex items-baseline gap-3 mb-6">
              {hasDiscount && (
                <span className="text-gray-500 line-through text-xl">
                  {hasActivePromotion && pack.packPrice 
                    ? pack.packPrice.toLocaleString("fr-DZ") 
                    : originalPriceForComparison > 0 
                    ? originalPriceForComparison.toLocaleString("fr-DZ") 
                    : pack.packPrice.toLocaleString("fr-DZ")
                  } DA
                </span>
              )}
              <span className="text-4xl font-extrabold text-yellow-600">{displayPrice.toLocaleString("fr-DZ")} DA</span>
              {hasDiscount && discountPercentage > 0 && (
                <Badge variant="destructive" className="text-lg px-3 py-1">
                  {selectedPromotion && selectedPromotion.type === 'PERCENTAGE' && selectedPromotion.discount > 0
                    ? `${selectedPromotion.discount}% ${t("common.off")}`
                    : selectedPromotion && selectedPromotion.type === 'FIXED' && selectedPromotion.discount > 0
                    ? `${t("common.youSave")} ${selectedPromotion.discount}DA`
                    : pack.promotionType === 'PERCENTAGE' && pack.promotionDiscount && pack.promotionDiscount > 0
                    ? `${pack.promotionDiscount}% ${t("common.off")}`
                    : discountPercentage > 0
                    ? `${t("common.youSave")} ${discountPercentage}%`
                    : null
                  }
                </Badge>
              )}
            </div>
            
            {/* Display promotion info if active */}
            {hasActivePromotion && (
              <div className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-lg p-4 mb-6">
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="destructive" className="text-sm">
                    {t("common.activePromotion")}
                  </Badge>
                </div>
                <div className="text-sm text-gray-700">
                  {selectedPromotion && selectedPromotion.type === 'PERCENTAGE' && (
                    <p className="font-semibold">
                      {selectedPromotion.discount}% {t("common.reduction")} - 
                      {t("common.youSave")} {pack.packPrice && pack.promotionalPrice ? (pack.packPrice - pack.promotionalPrice).toLocaleString("fr-DZ") : '0'} DA
                    </p>
                  )}
                  {selectedPromotion && selectedPromotion.type === 'FIXED' && (
                    <p className="font-semibold">
                      {t("common.youSave")} {selectedPromotion.discount.toLocaleString("fr-DZ")} DA
                    </p>
                  )}
                  {selectedPromotion && selectedPromotion.type === 'SHIPPING' && (
                    <p className="font-semibold">
                      {t("common.freeShipping")}
                    </p>
                  )}
                  {!selectedPromotion && pack.promotionType === 'PERCENTAGE' && (
                    <p className="font-semibold">
                      {pack.promotionDiscount}% {t("common.reduction")} - 
                      {t("common.youSave")} {pack.promotionAmount?.toLocaleString("fr-DZ") || '0'} DA
                    </p>
                  )}
                  {!selectedPromotion && pack.promotionType === 'FIXED' && (
                    <p className="font-semibold">
                      {t("common.youSave")} {pack.promotionAmount?.toLocaleString("fr-DZ") || '0'} DA
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="mb-6">
              {/* Delivery Company Information */}
              <div className="mt-6 w-full mb-4">
                <DeliveryCompanyDisplay 
                  deliveryCompany={pack.deliveryCompany}
                  className="w-full"
                />
              </div>
              <p className="text-green-600 font-semibold flex items-center gap-2">
                <Package className="w-5 h-5" />
                {pack.isAvailable ? t("common.availableInStock") : t("common.outOfStock")}
              </p>
              <p className="text-gray-600 flex items-center gap-2 mt-2">
                <ShieldCheck className="w-5 h-5" />
                {t("common.guarantee")}
              </p>
              {pack.validUntil && (
                <p className="text-gray-600 flex items-center gap-2 mt-2">
                  <Clock className="w-5 h-5" />
                  {t("common.validUntil")}: {new Date(pack.validUntil).toLocaleDateString(isRTL ? "ar-DZ" : "fr-FR")}
                </p>
              )}
            </div>

            <div className="flex items-center gap-4 mb-8">
              <label htmlFor="quantity" className="text-lg font-semibold text-gray-800">
                {t("common.quantity")}:
              </label>
              <input
                type="number"
                id="quantity"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number.parseInt(e.target.value) || 1))}
                className="w-20 p-2 border border-gray-300 rounded-md text-center"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              {showAddToCart && (
                <Button
                  className="flex-1"
                  onClick={handleAddToCart}
                  disabled={!pack.isAvailable}
                >
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  {t("common.addToCart")}
                </Button>
              )}
              <Button
                variant="order"
                className={showAddToCart ? "flex-1" : "w-full"}
                onClick={handleOrderNow}
                disabled={!pack.isAvailable}
              >
                {t("common.orderNow")}
              </Button>
            </div>

            <Separator className="my-8" />

            {/* Features */}
            {pack.features && pack.features.length > 0 && (
              <div className="mb-8">
                <h3 className="text-xl font-bold text-gray-900 mb-4">{t("common.features")}</h3>
                <ul className="list-disc list-inside space-y-2 text-gray-700">
                  {pack.features.map((feature, index) => (
                    <li key={`pack-feature-${feature}-${index}`}>{feature}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Savings Information */}
            {pack.savings && pack.originalPrice > 0 && !hasActivePromotion && (
              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                <h3 className="text-lg font-semibold text-yellow-600 mb-2">{t("common.savings")}</h3>
                <p className="text-yellow-700 font-medium">
                  {t("common.youSave")} {(pack.savings || 0).toLocaleString("fr-DZ")} DA ({Math.round(((pack.savings || 0) / pack.originalPrice) * 100)}%)
                </p>
                <p className="text-yellow-700 text-sm mt-1">
                  {t("common.packValue")}: {pack.originalPrice.toLocaleString("fr-DZ")} DA
                </p>
              </div>
            )}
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
                        <Badge className="absolute top-2 left-2 bg-red-500 text-white">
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
                            <span className={`${PACKS_TW_CLASSES.textMuted} line-through text-sm mr-2`}>
                              {product.price?.toLocaleString("fr-DZ")} DA
                            </span>
                          )}
                          <span className={`text-xl font-bold ${PACKS_TW_CLASSES.textPrimary}`}>
                            {finalDisplayPrice.toLocaleString("fr-DZ")} DA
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
                          <Eye className="w-4 h-4 mr-1" />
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
                      <div className="absolute top-2 left-2">
                        <Badge className={`${PACKS_TW_CLASSES.badgeSavings} font-bold text-xs px-2 py-1`}>
                          {t("common.youSave")} {otherPack.savings.toLocaleString("fr-DZ")} DA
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
                            <span className={`${PACKS_TW_CLASSES.textMuted} line-through text-sm mr-2`}>
                              {otherPack.originalPrice.toLocaleString("fr-DZ")} DA
                            </span>
                          )}
                          <span className={`text-xl font-bold ${PACKS_TW_CLASSES.textPrimary}`}>
                            {otherPack.packPrice.toLocaleString("fr-DZ")} DA
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="order"
                          size="sm"
                          className={`${PACKS_TW_CLASSES.btnOrder} flex-1 text-xs`}
                          disabled={!otherPack.isAvailable}
                          onClick={(e) => {
                            e.stopPropagation()
                            router.push(`/commander?packId=${otherPack.id}&type=pack`)
                          }}
                        >
                          <ShoppingCart className="w-3 h-3 mr-1" />
                          {t("common.orderNow")}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className={PACKS_TW_CLASSES.btnSecondary}
                          onClick={(e) => {
                            e.stopPropagation()
                            router.push(`/packs/${otherPack.id}`)
                          }}
                        >
                          <Eye className="w-3 h-3" />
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
