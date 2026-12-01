"use client"

import type React from "react"
import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { ShoppingCart, Star, Zap, Eye, ShieldCheck, Clock, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useTranslation } from "react-i18next"
import LoadingSpinner from "@/components/ui/LoadingSpinner"
import type { Product } from "@/store/slices/productsSlice"
import type { Promotion } from "@/store/slices/promotionsSlice"
import { useClientService } from "@/hooks/useClientService"

interface ProductCardProps {
  product: Product
  onAddToCart?: (product: Product) => void
  onQuickPreview?: (product: Product) => void
  viewMode?: "grid" | "list"
  promotion?: Promotion | null
}

function ProductCard({ product, onAddToCart, onQuickPreview, viewMode = "grid", promotion }: ProductCardProps) {
  const { t, i18n } = useTranslation()
  const isRTL = i18n.language === "ar"
  const router = useRouter()
  const { clientService } = useClientService()
  const showAddToCart = clientService?.showAddToCart !== false
  const [isOrdering, setIsOrdering] = useState(false)

  // Check for active promotion first, then fallback to static discount price
  const hasActivePromotion = promotion 
    ? true 
    : (product.hasPromotion && product.promotionalPrice !== undefined)
  
  // Calculate promotional price if promotion is provided
  let calculatedPromotionalPrice: number | undefined
  if (promotion && !product.promotionalPrice) {
    if (promotion.type === 'PERCENTAGE') {
      calculatedPromotionalPrice = product.price * (1 - promotion.discount / 100)
    } else if (promotion.type === 'FIXED') {
      calculatedPromotionalPrice = Math.max(0, product.price - promotion.discount)
    } else {
      calculatedPromotionalPrice = product.price
    }
  }
  
  const displayPrice = hasActivePromotion 
    ? (product.promotionalPrice || calculatedPromotionalPrice || product.price)
    : (product.discountPrice || product.price || 0)
  const hasDiscount = hasActivePromotion 
    ? true 
    : Boolean(product.discountPrice && product.discountPrice < (product.price || 0))
  
  // Calculate discount percentage for badge
  const discountPercentage = hasDiscount && product.price > 0
    ? Math.round(((product.price - displayPrice) / product.price) * 100)
    : 0

  // Get promotion info for display
  const displayPromotion = promotion || (product.hasPromotion && product.promotionType ? {
    type: product.promotionType as "PERCENTAGE" | "FIXED" | "SHIPPING",
    discount: product.promotionDiscount || product.promotionAmount || 0
  } : null)

  const getPaymentConditionBadge = (conditionPaiement: string) => {
    switch (conditionPaiement) {
      case 'APRES_LIVRAISON':
        return (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/70">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="truncate">{t("common.paymentAfterDelivery")}</span>
          </div>
        )
      case 'SUR_COMMANDE':
        return (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200/70">
            <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span className="truncate">{t("common.paymentOnOrder")}</span>
          </div>
        )
      case 'AVANT_LIVRAISON':
        return (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200/70">
            <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span className="truncate">{t("common.paymentBeforeDelivery")}</span>
          </div>
        )
      default:
        return (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-50 text-slate-700 border border-slate-200/70">
            <ShieldCheck className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span className="truncate">{t("common.paymentCondition")}</span>
          </div>
        )
    }
  }

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    onAddToCart?.(product)
  }

  const handleOrderNow = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsOrdering(true)
    router.push(`/commander?productId=${product.id}&type=direct`)
  }

  const handleQuickPreview = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    onQuickPreview?.(product)
  }

  const productUrl = promotion 
    ? `/produits/${product.id}?promotionId=${promotion.id}` 
    : `/produits/${product.id}`

  // Render Stars Component
  const renderRating = () => {
    const ratingValue = Number(product.rating) || 0
    const reviewsCount = Number(product.reviewCount) || 0
    const hasReviews = ratingValue > 0 || reviewsCount > 0

    return (
      <div className="flex items-center gap-1.5">
        <div className="flex items-center text-amber-400">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={`w-3.5 h-3.5 ${
                i < Math.floor(ratingValue)
                  ? "fill-amber-400 text-amber-400"
                  : "fill-slate-100 text-slate-300"
              }`}
            />
          ))}
        </div>
        <span className="text-xs font-medium text-slate-400">
          {hasReviews ? `(${reviewsCount} ${t("common.reviews")})` : `(0 ${t("common.reviews")})`}
        </span>
      </div>
    )
  }

  if (viewMode === "list") {
    return (
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
        className="group bg-white rounded-2xl border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_24px_rgba(0,0,0,0.08)] hover:border-slate-200 transition-all duration-300 overflow-hidden"
      >
        <Link href={productUrl} className="block">
          <div className="flex flex-col sm:flex-row">
            {/* Image */}
            <div className="relative w-full sm:w-44 h-48 sm:h-auto flex-shrink-0 bg-slate-50 overflow-hidden">
              <Image
                src={product.images?.[0] || product.image || "/placeholder.svg?height=300&width=300"}
                alt={product.name}
                fill
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                sizes="(max-width: 640px) 100vw, 176px"
              />
              
              {/* Badges */}
              {hasDiscount && (
                <span className={`absolute top-2.5 ${isRTL ? "right-2.5" : "left-2.5"} z-10 bg-rose-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-full shadow-sm`}>
                  {displayPromotion && 'type' in displayPromotion && displayPromotion.type === 'PERCENTAGE'
                    ? `-${displayPromotion.discount}%`
                    : displayPromotion && 'type' in displayPromotion && displayPromotion.type === 'FIXED'
                    ? `-${displayPromotion.discount} ${isRTL ? "د.ج" : "DA"}`
                    : `-${discountPercentage}%`
                  }
                </span>
              )}

              {promotion && (
                <span className={`absolute top-2.5 ${isRTL ? "left-2.5" : "right-2.5"} z-10 bg-gradient-to-r from-amber-400 to-orange-500 text-slate-900 text-[11px] font-bold px-2 py-0.5 rounded-full shadow-sm`}>
                  {promotion.type === 'PERCENTAGE' && `-${promotion.discount}%`}
                  {promotion.type === 'FIXED' && `-${promotion.discount} ${isRTL ? "د.ج" : "DA"}`}
                  {promotion.type === 'SHIPPING' && t("common.freeShipping")}
                </span>
              )}

              {!product.inStock && (
                <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px] flex items-center justify-center">
                  <span className="bg-slate-900/90 text-white text-xs font-semibold px-3 py-1 rounded-full">
                    {t("common.outOfStock")}
                  </span>
                </div>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-1.5 group-hover:text-amber-600 transition-colors duration-200">
                  {product.name}
                </h3>
                
                <div className="mb-3">
                  {renderRating()}
                </div>

                <div className="flex items-baseline gap-2 mb-3">
                  <span className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    {displayPrice.toLocaleString("fr-FR")}
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-slate-600">
                    {isRTL ? "د.ج" : "DA"}
                  </span>
                  {hasDiscount && (
                    <span className="text-xs sm:text-sm text-slate-400 line-through font-normal ml-1">
                      {product.price.toLocaleString("fr-FR")} {isRTL ? "د.ج" : "DA"}
                    </span>
                  )}
                </div>

                {product.conditionPaiement && (
                  <div className="mb-3">
                    {getPaymentConditionBadge(product.conditionPaiement)}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-2">
                {showAddToCart && (
                  <Button
                    onClick={handleAddToCart}
                    disabled={!product.inStock}
                    size="sm"
                    className="flex-1 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold border border-slate-200/80 shadow-none transition-colors"
                  >
                    <ShoppingCart className="w-3.5 h-3.5 mr-1.5 text-slate-600" />
                    {t("common.addToCart")}
                  </Button>
                )}

                <Button
                  onClick={handleOrderNow}
                  disabled={!product.inStock || isOrdering}
                  size="sm"
                  className={`${showAddToCart ? "flex-1" : "w-full"} h-9 rounded-xl text-xs font-bold transition-all shadow-md active:scale-[0.98] ${
                    !product.inStock
                      ? "bg-slate-100 text-slate-400 border-0 cursor-not-allowed shadow-none"
                      : "bg-gradient-to-r from-red-600 via-rose-600 to-red-600 hover:from-red-700 hover:via-rose-700 hover:to-red-700 text-white shadow-red-500/25 hover:shadow-red-500/35 border-0"
                  }`}
                >
                  {isOrdering ? (
                    <span className="flex items-center gap-1.5">
                      <LoadingSpinner size="sm" className="w-3 h-3 text-white" />
                      {t("common.loading")}...
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                      {t("common.orderNow")}
                    </span>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </Link>
      </motion.div>
    )
  }

  // Grid View (Default)
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="group h-full flex flex-col bg-white rounded-2xl border border-slate-100 shadow-[0_2px_10px_rgba(0,0,0,0.04)] hover:shadow-[0_14px_30px_rgba(0,0,0,0.1)] hover:border-slate-200 hover:-translate-y-1 transition-all duration-300 overflow-hidden"
    >
      <Link href={productUrl} className="flex flex-col h-full">
        {/* Product Image Container */}
        <div className="relative aspect-square w-full bg-gradient-to-b from-slate-50 to-slate-100/60 overflow-hidden">
          {/* Discount Badge */}
          {hasDiscount && (
            <span className={`absolute top-2.5 ${isRTL ? "right-2.5" : "left-2.5"} z-10 bg-rose-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm tracking-wide`}>
              {displayPromotion && 'type' in displayPromotion && displayPromotion.type === 'PERCENTAGE'
                ? `-${displayPromotion.discount}%`
                : displayPromotion && 'type' in displayPromotion && displayPromotion.type === 'FIXED'
                ? `-${displayPromotion.discount} ${isRTL ? "د.ج" : "DA"}`
                : `-${discountPercentage}%`
              }
            </span>
          )}
          
          {/* Promotion Special Badge */}
          {promotion && (
            <span className={`absolute top-2.5 ${isRTL ? "left-2.5" : "right-2.5"} z-10 bg-gradient-to-r from-amber-400 to-orange-500 text-slate-900 text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow-sm`}>
              {promotion.type === 'PERCENTAGE' && `-${promotion.discount}%`}
              {promotion.type === 'FIXED' && `-${promotion.discount} ${isRTL ? "د.ج" : "DA"}`}
              {promotion.type === 'SHIPPING' && t("common.freeShipping")}
            </span>
          )}

          {/* Out of Stock Overlay */}
          {!product.inStock && (
            <div className="absolute inset-0 z-10 bg-slate-950/45 backdrop-blur-[2px] flex items-center justify-center">
              <span className="bg-slate-900/95 text-white text-xs font-semibold px-3 py-1 rounded-full shadow-md">
                {t("common.outOfStock")}
              </span>
            </div>
          )}

          {/* Product Image */}
          <Image
            src={product.images?.[0] || product.image || "/placeholder.svg?height=400&width=400"}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />

          {/* Subtle vignette on hover */}
          <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

          {/* Quick Preview floating button */}
          {onQuickPreview && (
            <button
              type="button"
              onClick={handleQuickPreview}
              className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-200 px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-md text-slate-800 text-xs font-semibold shadow-md hover:bg-white hover:text-amber-600 hover:scale-105 flex items-center gap-1.5"
              aria-label={t("common.quickView")}
            >
              <Eye className="w-3.5 h-3.5 text-slate-600" />
              <span>{t("common.quickView")}</span>
            </button>
          )}
        </div>

        {/* Card Body */}
        <div className="p-4 flex flex-col flex-1 justify-between gap-3 bg-white">
          <div className="space-y-2">
            {/* Title */}
            <h3 
              title={product.name} 
              className="text-base font-bold text-slate-900 leading-snug line-clamp-1 group-hover:text-amber-600 transition-colors duration-200 capitalize"
            >
              {product.name}
            </h3>

            {/* Rating */}
            <div>
              {renderRating()}
            </div>

            {/* Price Row */}
            <div className="flex items-baseline gap-1.5 flex-wrap pt-0.5">
              <span className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {displayPrice.toLocaleString("fr-FR")}
              </span>
              <span className="text-xs sm:text-sm font-bold text-slate-600">
                {isRTL ? "د.ج" : "DA"}
              </span>

              {hasDiscount && (
                <span className="text-xs sm:text-sm text-slate-400 line-through font-normal ml-1">
                  {product.price.toLocaleString("fr-FR")} {isRTL ? "د.ج" : "DA"}
                </span>
              )}
            </div>

            {/* Active Promotion Badge (if applicable) */}
            {hasActivePromotion && displayPromotion && 'type' in displayPromotion && (
              <div className="pt-0.5">
                <Badge className="bg-gradient-to-r from-red-500 to-rose-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                  🔥 {displayPromotion.type === 'PERCENTAGE' ? `-${displayPromotion.discount}%` : displayPromotion.type === 'FIXED' ? `-${displayPromotion.discount} ${isRTL ? "د.ج" : "DA"}` : t("common.freeShipping")} {t("common.promotions")}
                </Badge>
              </div>
            )}

            {/* Payment Reassurance Badge */}
            {product.conditionPaiement && (
              <div className="pt-1">
                {getPaymentConditionBadge(product.conditionPaiement)}
              </div>
            )}

            {/* Color Swatches */}
            {product.availableColors && product.availableColors.length > 0 && (
              <div className="flex items-center gap-1.5 pt-1">
                <span className="text-[11px] font-medium text-slate-400">{t("common.colors")}:</span>
                <div className="flex items-center gap-1">
                  {product.availableColors.slice(0, 4).map((color, index) => (
                    <span
                      key={`product-card-color-${color.name}-${index}`}
                      className="w-3.5 h-3.5 rounded-full border border-white shadow-xs ring-1 ring-slate-200 transition-transform hover:scale-125"
                      style={{ backgroundColor: color.hex }}
                      title={color.name}
                    />
                  ))}
                  {product.availableColors.length > 4 && (
                    <span className="text-[11px] font-semibold text-slate-400">+{product.availableColors.length - 4}</span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Action CTA Buttons */}
          <div className="pt-2 flex gap-2">
            {showAddToCart && (
              <Button
                onClick={handleAddToCart}
                disabled={!product.inStock}
                size="sm"
                className="h-10 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors border border-slate-200/80 shadow-none"
              >
                <ShoppingCart className="w-3.5 h-3.5 text-slate-600" />
                <span>{t("common.addToCart")}</span>
              </Button>
            )}

            <Button
              onClick={handleOrderNow}
              disabled={!product.inStock || isOrdering}
              className={`${
                showAddToCart ? "flex-1" : "w-full"
              } h-10 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 shadow-md active:scale-[0.98] ${
                !product.inStock
                  ? "bg-slate-100 text-slate-400 border-0 cursor-not-allowed shadow-none"
                  : "bg-gradient-to-r from-red-600 via-rose-600 to-red-600 hover:from-red-700 hover:via-rose-700 hover:to-red-700 text-white shadow-red-500/25 hover:shadow-red-500/35 hover:shadow-lg border-0"
              }`}
            >
              {isOrdering ? (
                <span className="flex items-center justify-center gap-1.5">
                  <LoadingSpinner size="sm" className="w-3.5 h-3.5 text-white" />
                  <span>{t("common.loading")}...</span>
                </span>
              ) : (
                <span className="flex items-center justify-center gap-1.5">
                  <Zap className="w-4 h-4 fill-amber-300 text-amber-300" />
                  <span>{t("common.orderNow")}</span>
                </span>
              )}
            </Button>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}

// Export par défaut et nommé
export default ProductCard
export { ProductCard }
