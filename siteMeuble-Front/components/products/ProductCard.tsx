"use client"

import type React from "react"
import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { ShoppingCart, Star, Zap, Eye, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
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
  const { t } = useTranslation()
  const router = useRouter()
  const { clientService } = useClientService()
  const showAddToCart = clientService?.showAddToCart !== false
  const [isHovered, setIsHovered] = useState(false)
  const [isOrdering, setIsOrdering] = useState(false)

  // Check for active promotion first, then fallback to static discount price
  // If a promotion is passed as prop (when viewing products by promotion), use it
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
    : (product.discountPrice && product.discountPrice < (product.price || 0))
  
  // Get promotion info for display - use passed promotion or product's promotion data
  const displayPromotion = promotion || (product.hasPromotion && product.promotionType ? {
    type: product.promotionType as "PERCENTAGE" | "FIXED" | "SHIPPING",
    discount: product.promotionDiscount || product.promotionAmount || 0
  } : null)

  // Debug log for promotion data (only when promotion exists)
  if (hasActivePromotion && process.env.NODE_ENV === 'development') {
    console.log(`[ProductCard] ${product.name} - Promotion:`, {
      type: product.promotionType,
      discount: product.promotionDiscount,
      amount: product.promotionAmount,
      originalPrice: product.price,
      promotionalPrice: product.promotionalPrice
    })
  }

  const getPaymentConditionText = (conditionPaiement: string) => {
    switch (conditionPaiement) {
      case 'APRES_LIVRAISON':
        return t("common.paymentAfterDelivery")
      case 'SUR_COMMANDE':
        return t("common.paymentOnOrder")
      case 'AVANT_LIVRAISON':
        return t("common.paymentBeforeDelivery")
      default:
        return t("common.paymentCondition")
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

  if (viewMode === "list") {
    return (
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 group"
      >
        <Link href={promotion ? `/produits/${product.id}?promotionId=${promotion.id}` : `/produits/${product.id}`}>
          <Card className="group cursor-pointer overflow-hidden border-0 shadow-none hover:shadow-none transition-all duration-300">
            <div className="flex">
              {/* Image */}
              <div className="relative w-32 h-32 flex-shrink-0 overflow-hidden bg-gray-50">
                <Image
                  src={product.images?.[0] || product.image || "/placeholder.svg?height=300&width=300"}
                  alt={product.name}
                  fill
                  className="object-cover transition-transform duration-500 ease-in-out group-hover:scale-110"
                  sizes="128px"
                />
                {hasDiscount && (
                  <Badge className="absolute top-1 left-1 z-10 bg-red-500 text-xs">
                    {displayPromotion && 'type' in displayPromotion && displayPromotion.type === 'PERCENTAGE'
                      ? `-${displayPromotion.discount}%`
                      : displayPromotion && 'type' in displayPromotion && displayPromotion.type === 'FIXED'
                      ? `-${displayPromotion.discount}DA`
                      : `-${Math.round(((product.price - displayPrice) / product.price) * 100)}%`
                    }
                  </Badge>
                )}
                {/* Promotion Badge for list view when viewing by promotion */}
                {promotion && (
                  <Badge className="absolute top-1 right-1 z-10 bg-gradient-to-r from-yellow-400 to-orange-500 text-gray-900 text-xs font-bold border border-yellow-600">
                    {promotion.type === 'PERCENTAGE' && `-${promotion.discount}%`}
                    {promotion.type === 'FIXED' && `-${promotion.discount}DA`}
                    {promotion.type === 'SHIPPING' && t("common.freeShipping")}
                  </Badge>
                )}
              </div>

              {/* Content */}
              <CardContent className="flex-1 p-4 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors duration-200">
                    {product.name}
                  </h3>
                  
                  <div className="flex items-center mb-2">
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < Math.floor(product.rating) ? "text-yellow-400 fill-current" : "text-gray-300"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm text-gray-600 ml-2">
                      ({product.reviewCount} {t("common.reviews")})
                    </span>
                  </div>

                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <span className="text-xl font-bold text-gray-900">{displayPrice.toLocaleString("fr-FR")} DA</span>
                      {hasDiscount && (
                        <span className="text-sm text-gray-500 line-through ml-2">
                          {product.price.toLocaleString("fr-FR")} DA
                        </span>
                      )}
                    </div>
                    {!product.inStock && (
                      <Badge variant="secondary" className="text-xs">
                        {t("common.outOfStock")}
                      </Badge>
                    )}
                  </div>

                  {product.conditionPaiement && (
                    <p className="text-green-600 font-semibold text-sm flex items-center gap-1">
                      <RefreshCw className="w-3 h-3" />
                      {getPaymentConditionText(product.conditionPaiement)}
                    </p>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 mt-3">
                  {showAddToCart && (
                    <Button
                      onClick={handleAddToCart}
                      disabled={!product.inStock}
                      size="sm"
                      variant="secondary"
                      className="flex-1 text-xs py-2 h-8"
                    >
                      <ShoppingCart className="w-3 h-3 mr-1" />
                      {t("common.addToCart")}
                    </Button>
                  )}

                  <Button
                    variant="order"
                    onClick={handleOrderNow}
                    disabled={!product.inStock || isOrdering}
                    size="sm"
                    className={`${showAddToCart ? "flex-1" : "w-full"} text-xs py-2 h-8 font-bold ${
                      hasActivePromotion 
                        ? "bg-gradient-to-r from-red-500 to-red-600 text-white border-red-600 hover:from-red-600 hover:to-red-700 shadow-lg shadow-red-300/50" 
                        : ""
                    }`}
                  >
                    {isOrdering ? (
                      <span className="flex items-center">
                        <LoadingSpinner size="sm" className="mr-1" />
                        {t("common.loading")}...
                      </span>
                    ) : (
                      <>
                        <Zap className="w-3 h-3 mr-1" />
                        {t("common.orderNow")}
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </div>
          </Card>
        </Link>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -5 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 group "
    >
      <Link href={promotion ? `/produits/${product.id}?promotionId=${promotion.id}` : `/produits/${product.id}`}>
        <Card className="group cursor-pointer overflow-hidden border-0 shadow-md hover:shadow-xl transition-all duration-300">
          <div className="relative overflow-hidden bg-gray-50">
            {/* Discount Badge */}
            {hasDiscount && (
              <Badge className="absolute top-2 left-2 z-10 bg-red-500 hover:bg-red-600">
                {displayPromotion && 'type' in displayPromotion && displayPromotion.type === 'PERCENTAGE'
                  ? `-${displayPromotion.discount}%`
                  : displayPromotion && 'type' in displayPromotion && displayPromotion.type === 'FIXED'
                  ? `-${displayPromotion.discount}DA`
                  : `-${Math.round(((product.price - displayPrice) / product.price) * 100)}%`
                }
              </Badge>
            )}
            
            {/* Promotion Badge - Show when viewing products by promotion */}
            {promotion && (
              <Badge className="absolute top-2 right-2 z-10 bg-gradient-to-r from-yellow-400 to-orange-500 text-gray-900 font-bold border-2 border-yellow-600 shadow-lg">
                {promotion.type === 'PERCENTAGE' && `-${promotion.discount}%`}
                {promotion.type === 'FIXED' && `-${promotion.discount}DA`}
                {promotion.type === 'SHIPPING' && t("common.freeShipping")}
              </Badge>
            )}

            {/* Stock Badge - Positioned differently if promotion badge is present */}
            {!product.inStock && (
              <Badge 
                variant="secondary" 
                className={`absolute z-10 ${promotion ? 'bottom-2 right-2' : 'top-2 right-2'}`}
              >
                {t("common.outOfStock")}
              </Badge>
            )}

            {/* Product Image with Zoom Effect */}
            <div className="relative aspect-square overflow-hidden">
              <Image
                src={product.images?.[0] || product.image || "/placeholder.svg?height=300&width=300"}
                alt={product.name}
                fill
                className="object-cover transition-transform duration-500 ease-in-out group-hover:scale-110"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              />

              {/* Overlay on hover */}
              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              {/* Quick View Button */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{
                  opacity: isHovered ? 1 : 0,
                  scale: isHovered ? 1 : 0.8,
                }}
                transition={{ duration: 0.2 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={handleQuickPreview}
                >
                  <Eye className="w-4 h-4 mr-1" />
                  {t("common.quickView")}
                </Button>
              </motion.div>
            </div>
          </div>

          <CardContent className="p-3">
            {/* Promotion Badge */}
          
            
            {/* Product Name */}
            <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors duration-200">
              {product.name}
              
            </h3>

            {/* Rating */}
            <div className="flex items-center mb-3">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.floor(product.rating) ? "text-yellow-400 fill-current" : "text-gray-300"
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm text-gray-600 ml-2">
                ({product.reviewCount} {t("common.reviews")})
              </span>
            </div>

            {/* Price */}
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="text-xl font-bold text-gray-900">{displayPrice.toLocaleString("fr-FR")} DA</span>
                {hasDiscount && (
                  <span className={`text-sm text-gray-500 line-through block ml-2`}>
                    {product.price.toLocaleString("fr-FR")} DA
                  </span>
                )}
                   {hasActivePromotion && displayPromotion && 'type' in displayPromotion && (
              <div className="mb-2">
                <Badge className="bg-gradient-to-r from-red-500 to-red-600 text-white text-xs font-bold px-2 py-1 animate-pulse">
                  🔥 {displayPromotion.type === 'PERCENTAGE' ? `-${displayPromotion.discount}%` : displayPromotion.type === 'FIXED' ? `-${displayPromotion.discount}DA` : t("common.freeShipping")} {t("common.promotions")}
                </Badge>
              </div>
            )}  
                {product.originalPrice && product.originalPrice !== product.price && (
                  <span className={`text-sm text-gray-500 line-through block ml-2`}>
                    {product.originalPrice.toLocaleString("fr-FR")} DA
                  </span>
                )}
                
              </div>
            </div>

            {/* Payment Condition */}
            {product.conditionPaiement && (
              <div className="mb-3">
                <p className="text-sm text-gray-600 flex items-center gap-1">
                  <RefreshCw className="w-4 h-4" />
                  {getPaymentConditionText(product.conditionPaiement)}
                </p>
                
              </div>
            )}

            {/* Colors */}
            {product.availableColors && product.availableColors.length > 0 && (
              <div className="flex items-center gap-1 mb-3">
                <span className="text-xs text-gray-600 mr-1">{t("common.colors")}:</span>
                {product.availableColors.slice(0, 3).map((color, index) => (
                  <div
                    key={`product-card-color-${color.name}-${index}`}
                    className="w-4 h-4 rounded-full border border-gray-300"
                    style={{ backgroundColor: color.hex }}
                    title={color.name}
                  />
                ))}
                {product.availableColors.length > 3 && (
                  <span className="text-xs text-gray-500">+{product.availableColors.length - 3}</span>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-2">
              {showAddToCart && (
                <Button
                  onClick={handleAddToCart}
                  disabled={!product.inStock}
                  size="sm"
                  variant="secondary"
                  className="flex-1 text-xs py-2 h-8"
                >
                  <ShoppingCart className="w-3 h-3 mr-1" />
                  {t("common.addToCart")}
                </Button>
              )}

              <Button
                variant="order"
                onClick={handleOrderNow}
                disabled={!product.inStock || isOrdering}
                size="sm"
                className={`${showAddToCart ? "flex-1" : "w-full"} text-xs py-2 h-8 font-bold ${
                  hasActivePromotion 
                    ? "bg-gradient-to-r from-red-500 to-red-600 text-white border-red-600 hover:from-red-600 hover:to-red-700 shadow-lg shadow-red-300/50" 
                    : ""
                }`}
              >
                {isOrdering ? (
                  <span className="flex items-center text-xs">
                    <LoadingSpinner size="sm" className="mr-1" />
                    {t("common.loading")}...
                  </span>
                ) : (
                  <>
                    <Zap className="w-3 h-3 mr-1" />
                    {t("common.orderNow")}
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  )
}

// Export par défaut et nommé
export default ProductCard
export { ProductCard }
