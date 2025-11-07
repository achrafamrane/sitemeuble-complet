"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { useDispatch, useSelector } from "react-redux"
import { motion } from "framer-motion"
import { ShoppingCart, Package, ShieldCheck, RefreshCw, Star, Truck, Clock, Phone, Mail, Globe, ArrowRight, Eye } from "lucide-react"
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
import { fetchPacks } from "@/store/slices/packsSlice"
import type { Product } from "@/store/slices/productsSlice"
import { fetchProducts } from "@/store/slices/productsSlice"
import { addToCart } from "@/store/slices/cartSlice"
import LoadingSpinner from "@/components/ui/LoadingSpinner"
import DeliveryCompanyDisplay from "@/components/ui/DeliveryCompanyDisplay"
import { PACKS_COLORS, PACKS_TW_CLASSES } from "@/lib/packsColors"

export default function PackDetailsPage() {
  const { t, i18n } = useTranslation()
  const isRTL = i18n.language === "ar"
  const params = useParams()
  const packId = params.id as string
  const dispatch = useDispatch<AppDispatch>()
  const router = useRouter()

  const { items: packs, loading, error } = useSelector((state: RootState) => state.packs)
  const allProducts = useSelector((state: RootState) => state.products.items)
  const pack = packs.find(p => p.id === packId)

  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    if (packs.length === 0) {
      dispatch(fetchPacks({ reset: true }))
    }
  }, [dispatch, packs.length])

  // Fetch products to display their images in pack details
  useEffect(() => {
    if (allProducts.length === 0) {
      dispatch(fetchProducts({ page: 0, size: 1000, reset: true }))
    }
  }, [dispatch, allProducts.length])

  // Debug logging for pack data
  useEffect(() => {
    if (pack) {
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
    
    // Navigate to order page with pack
    router.push(`/commander?packId=${pack.id}&type=pack`)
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

  const hasDiscount = pack.originalPrice > (pack.packPrice || 0)
  const displayPrice = pack.packPrice || 0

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
    <div className={`min-h-screen ${PACKS_TW_CLASSES.bgPage}`} dir={isRTL ? "rtl" : "ltr"}>
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="mb-8">
          <div className={`flex items-center space-x-2 text-sm ${PACKS_TW_CLASSES.textNeutral}`}>
            <button onClick={() => router.push("/")} className={`hover:${PACKS_TW_CLASSES.textPrimary}`}>
              {t("common.home")}
            </button>
            <span>/</span>
            <button onClick={() => router.push("/packs")} className={`hover:${PACKS_TW_CLASSES.textPrimary}`}>
              {t("common.packs")}
            </button>
            <span>/</span>
            <span className={PACKS_TW_CLASSES.textHeading}>{pack.name}</span>
          </div>
        </nav>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className={`${PACKS_TW_CLASSES.bgCard} rounded-2xl ${PACKS_TW_CLASSES.shadowCard} overflow-hidden`}
        >
          <div className="lg:flex">
            {/* Pack Images: aggregate all product images in pack */}
            <div className="lg:w-1/2">
              <Carousel className="w-full">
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
                          <div className="relative h-96 lg:h-[500px]">
                            <Image
                              src={imgUrl || "/placeholder.svg"}
                              alt={`${pack.name} - Image ${idx + 1}`}
                              fill
                              className="object-cover"
                              priority={idx === 0}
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
                          <div className="relative h-96 lg:h-[500px]">
                            <Image
                              src={pack.image || "/placeholder.svg"}
                              alt={pack.name}
                              fill
                              className="object-cover"
                              priority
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
              <h1 className={`text-3xl lg:text-4xl font-bold ${PACKS_TW_CLASSES.textHeading} mb-3`}>{pack.name}</h1>
              
              <p className={`${PACKS_TW_CLASSES.textNeutral} text-lg mb-6`}>{pack.description}</p>

              <div className="flex items-baseline gap-3 mb-6">
                {hasDiscount && pack.originalPrice > 0 && (
                  <span className={`${PACKS_TW_CLASSES.textMuted} line-through text-xl`}>{pack.originalPrice.toLocaleString("fr-DZ")} DA</span>
                )}
                <span className={`text-4xl font-extrabold ${PACKS_TW_CLASSES.textPrimary}`}>{displayPrice.toLocaleString("fr-DZ")} DA</span>
                {hasDiscount && pack.originalPrice > 0 && (
                  <Badge variant="destructive" className={`${PACKS_TW_CLASSES.badgeDiscount} text-lg px-3 py-1`}>
                    {t("common.youSave")} {((1 - displayPrice / pack.originalPrice) * 100).toFixed(0)}%
                  </Badge>
                )}
              </div>

              <div className="mb-6">
                <p className={`${PACKS_TW_CLASSES.textSecondary} font-semibold flex items-center gap-2`}>
                  <Package className="w-5 h-5" />
                  {pack.isAvailable ? t("common.availableInStock") : t("common.outOfStock")}
                </p>
                <p className={`${PACKS_TW_CLASSES.textNeutral} flex items-center gap-2 mt-2`}>
                  <ShieldCheck className="w-5 h-5" />
                  {t("common.guarantee")}
                </p>
                {pack.validUntil && (
                  <p className={`${PACKS_TW_CLASSES.textNeutral} flex items-center gap-2 mt-2`}>
                    <Clock className="w-5 h-5" />
                    {t("common.validUntil")}: {new Date(pack.validUntil).toLocaleDateString(isRTL ? "ar-DZ" : "fr-FR")}
                  </p>
                )}
              </div>

              {/* Delivery Company Information */}
              <div className="mb-6">
                <DeliveryCompanyDisplay 
                  deliveryCompany={pack.deliveryCompany}
                />
              </div>

              <div className="flex items-center gap-4 mb-8">
                <label htmlFor="quantity" className={`text-lg font-semibold ${PACKS_TW_CLASSES.textHeading}`}>
                  {t("common.quantity")}:
                </label>
                <input
                  type="number"
                  id="quantity"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number.parseInt(e.target.value) || 1))}
                  className={`w-20 p-2 ${PACKS_TW_CLASSES.borderNeutral} rounded-md text-center`}
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <Button
                  className={`${PACKS_TW_CLASSES.btnPrimary} flex-1 py-3 text-lg font-semibold rounded-lg shadow-md transition-all duration-300 transform hover:scale-105`}
                  onClick={handleAddToCart}
                  disabled={!pack.isAvailable}
                >
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  {t("common.addToCart")}
                </Button>
                <Button
                  variant="order"
                  className={`${PACKS_TW_CLASSES.btnOrder} flex-1`}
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
                  <h3 className={`text-xl font-bold ${PACKS_TW_CLASSES.textHeading} mb-4`}>{t("common.features")}</h3>
                  <ul className="space-y-2">
                    {pack.features.map((feature, index) => (
                      <li key={`pack-feature-${feature}-${index}`} className={`flex items-center ${PACKS_TW_CLASSES.textNeutral}`}>
                        <Star className={`w-4 h-4 mr-2 ${PACKS_TW_CLASSES.textPrimary} fill-current flex-shrink-0`} />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Savings Information */}
              {pack.savings && pack.originalPrice > 0 && (
                <div className={`${PACKS_TW_CLASSES.bgSecondaryLight} p-4 rounded-lg ${PACKS_TW_CLASSES.borderSecondary}`}>
                  <h3 className={`text-lg font-semibold ${PACKS_TW_CLASSES.textSecondary} mb-2`}>{t("common.savings")}</h3>
                  <p className={`${PACKS_TW_CLASSES.textSecondary} font-medium`}>
                    {t("common.youSave")} {(pack.savings || 0).toLocaleString("fr-DZ")} DA ({Math.round(((pack.savings || 0) / pack.originalPrice) * 100)}%)
                  </p>
                  <p className={`${PACKS_TW_CLASSES.textSecondary} text-sm mt-1`}>
                    {t("common.packValue")}: {pack.originalPrice.toLocaleString("fr-DZ")} DA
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
