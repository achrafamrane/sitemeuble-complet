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
  const pack = packs.find(p => p.id === packId)

  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    if (packs.length === 0) {
      dispatch(fetchPacks())
    }
  }, [dispatch, packs.length])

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

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center text-red-500">
        {t("common.errorLoadingPack")}: {error}
      </div>
    )
  }

  if (!pack) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">{t("common.packNotFound")}</h1>
          <Button onClick={() => router.push("/packs")}>
            {t("common.backToPacks")}
          </Button>
        </div>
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
            {/* Pack Image */}
            <div className="lg:w-1/2">
              <Carousel className="w-full">
                <CarouselContent>
                  <CarouselItem>
                    <div className="relative h-96 lg:h-[500px]">
                      <Image
                        src={pack.image || "/placeholder.svg"}
                        alt={pack.name}
                        fill
                        className="object-cover"
                        priority
                      />
                    </div>
                  </CarouselItem>
                </CarouselContent>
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
