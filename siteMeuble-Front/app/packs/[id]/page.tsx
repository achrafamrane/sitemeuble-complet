"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { useDispatch, useSelector } from "react-redux"
import { motion } from "framer-motion"
import { ShoppingCart, Package, ShieldCheck, RefreshCw, Star, Truck, Clock, Phone, Mail, Globe } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import Image from "next/image"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { useTranslation } from "react-i18next"
import type { RootState, AppDispatch } from "@/store/store"
import { fetchPacks } from "@/store/slices/packsSlice"
import type { Product } from "@/store/slices/productsSlice"
import { fetchProducts } from "@/store/slices/productsSlice"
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
    
    // Add pack to cart logic here
    toast.success(t("common.addedToCart"))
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
              Erreur de connexion
            </h3>
            <p className="text-red-700 mb-4">
              Impossible de charger ce pack. Veuillez vérifier votre connexion internet.
            </p>
            <div className="flex gap-3 justify-center">
              <Button 
                onClick={() => window.location.reload()} 
                className="bg-red-500 hover:bg-red-600 text-white"
              >
                Réessayer
              </Button>
              <Button 
                onClick={() => router.push("/packs")}
                variant="outline"
              >
                Retour aux packs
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
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Pack introuvable</h1>
            <p className="text-gray-600 mb-6">
              Le pack que vous recherchez n'existe pas ou a été supprimé.
            </p>
            <Button 
              onClick={() => router.push("/packs")}
              className="bg-purple-500 hover:bg-purple-600 text-white font-semibold shadow-md"
            >
              <Package className="w-4 h-4 mr-2" />
              Voir tous les packs
            </Button>
          </div>
        </motion.div>
      </div>
    )
  }

  const hasDiscount = pack.originalPrice > pack.packPrice
  const displayPrice = pack.packPrice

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
                          />
                        </div>
                      </CarouselItem>
                    ))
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
                {hasDiscount && (
                  <span className={`${PACKS_TW_CLASSES.textMuted} line-through text-xl`}>{pack.originalPrice.toLocaleString("fr-DZ")} DA</span>
                )}
                <span className={`text-4xl font-extrabold ${PACKS_TW_CLASSES.textPrimary}`}>{displayPrice.toLocaleString("fr-DZ")} DA</span>
                {hasDiscount && (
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

              {/* Savings Information */}
              <div className={`${PACKS_TW_CLASSES.bgSecondaryLight} p-4 rounded-lg ${PACKS_TW_CLASSES.borderSecondary}`}>
                <h3 className={`text-lg font-semibold ${PACKS_TW_CLASSES.textSecondary} mb-2`}>{t("common.savings")}</h3>
                <p className={`${PACKS_TW_CLASSES.textSecondary} font-medium`}>
                  {t("common.youSave")} {pack.savings.toLocaleString("fr-DZ")} DA ({Math.round((pack.savings / pack.originalPrice) * 100)}%)
                </p>
                <p className={`${PACKS_TW_CLASSES.textSecondary} text-sm mt-1`}>
                  {t("common.packValue")}: {pack.originalPrice.toLocaleString("fr-DZ")} DA
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
