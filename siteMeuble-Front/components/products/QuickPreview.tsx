"use client"

import { useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { ShoppingCart, Star, Zap, Heart, Share2, Minus, Plus, RefreshCw, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { useTranslation } from "react-i18next"
import LoadingSpinner from "@/components/ui/LoadingSpinner"
import type { Product } from "@/store/slices/productsSlice"
import { useClientService } from "@/hooks/useClientService"

interface QuickPreviewProps {
  product: Product | null
  isOpen: boolean
  onClose: () => void
  onAddToCart?: (product: Product, quantity: number, selectedColor?: string) => void
}

export default function QuickPreview({ product, isOpen, onClose, onAddToCart }: QuickPreviewProps) {
  const { t, i18n } = useTranslation()
  const router = useRouter()
  const { clientService } = useClientService()
  const showAddToCart = clientService?.showAddToCart !== false
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [selectedColor, setSelectedColor] = useState<string>("")
  const [quantity, setQuantity] = useState(1)
  const [isLiked, setIsLiked] = useState(false)
  const [isOrdering, setIsOrdering] = useState(false)

  const isRTL = i18n.language === "ar"

  if (!product) return null

  const displayPrice = product.discountPrice || product.price || 0
  const hasDiscount = product.discountPrice && product.discountPrice < (product.price || 0)
  const discountPercentage = hasDiscount ? Math.round(((product.price || 0) - displayPrice) / (product.price || 1) * 100) : 0

  const images = product.images || [product.image]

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

  const handleAddToCart = () => {
    if (onAddToCart && product) {
      onAddToCart(product, quantity, selectedColor)
    }
  }

  const handleQuantityChange = (delta: number) => {
    setQuantity(Math.max(1, quantity + delta))
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: product.name,
          text: product.description,
          url: `/produits/${product.id}`,
        })
      } catch (error) {
        console.error("Error sharing:", error)
      }
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0">
        <div className={`grid grid-cols-1 lg:grid-cols-2 ${isRTL ? "rtl" : "ltr"}`}>
          {/* Image Section */}
          <div className="relative bg-gray-50">
            {/* Discount Badge */}
            {hasDiscount && (
              <Badge className="absolute top-4 left-4 z-10 bg-red-500 hover:bg-red-600">-{discountPercentage}%</Badge>
            )}

            {/* Stock Badge */}
            {!product.inStock && (
              <Badge variant="secondary" className="absolute top-4 right-4 z-10">
                {t("common.outOfStock")}
              </Badge>
            )}

            {/* Main Image */}
            <div className="aspect-square relative group overflow-hidden">
              <Image
                src={images[selectedImageIndex] || "/placeholder.svg"}
                alt={product.name}
                fill
                className="object-cover transition-transform duration-300 group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, 50vw"
              />

              {/* Navigation buttons - only shown when there are multiple images */}
              {images.length > 1 && (
                <>
                  {/* Left Navigation Button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      if (isRTL) {
                        setSelectedImageIndex((prev) => (prev + 1) % images.length)
                      } else {
                        setSelectedImageIndex((prev) => (prev - 1 + images.length) % images.length)
                      }
                    }}
                    className="carousel-nav-button absolute left-3 top-1/2 -translate-y-1/2 z-20 h-10 w-10 sm:h-11 sm:w-11 rounded-full bg-white/95 hover:bg-white text-gray-800 shadow-md hover:shadow-xl border border-gray-200/90 flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-90 backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-yellow-500 cursor-pointer group/btn"
                    title={isRTL ? "الصورة التالية" : "Image précédente"}
                    aria-label={isRTL ? "الصورة التالية" : "Image précédente"}
                  >
                    <ChevronLeft className="w-5 h-5 text-gray-800 group-hover/btn:text-yellow-600 transition-colors" />
                  </button>

                  {/* Right Navigation Button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      if (isRTL) {
                        setSelectedImageIndex((prev) => (prev - 1 + images.length) % images.length)
                      } else {
                        setSelectedImageIndex((prev) => (prev + 1) % images.length)
                      }
                    }}
                    className="carousel-nav-button absolute right-3 top-1/2 -translate-y-1/2 z-20 h-10 w-10 sm:h-11 sm:w-11 rounded-full bg-white/95 hover:bg-white text-gray-800 shadow-md hover:shadow-xl border border-gray-200/90 flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-90 backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-yellow-500 cursor-pointer group/btn"
                    title={isRTL ? "الصورة السابقة" : "Image suivante"}
                    aria-label={isRTL ? "الصورة السابقة" : "Image suivante"}
                  >
                    <ChevronRight className="w-5 h-5 text-gray-800 group-hover/btn:text-yellow-600 transition-colors" />
                  </button>

                  {/* Image count badge */}
                  <div className="absolute top-3 end-3 z-10 bg-black/65 text-white text-xs px-2.5 py-1 rounded-full backdrop-blur-md font-medium tracking-wider shadow pointer-events-none">
                    <span dir="ltr">{selectedImageIndex + 1} / {images.length}</span>
                  </div>
                </>
              )}
            </div>

            {/* Image Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 p-4 overflow-x-auto">
                {images.map((image, index) => (
                  <button
                    key={`quick-preview-image-${image}-${index}`}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`relative w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${
                      selectedImageIndex === index ? "border-blue-500" : "border-gray-200"
                    }`}
                  >
                    <Image
                      src={image || "/placeholder.svg"}
                      alt={`${product.name} ${index + 1}`}
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details Section */}
          <div className="p-6 flex flex-col">
            <DialogHeader className="mb-4">
              <div className="flex items-start justify-between">
                <DialogTitle className="text-2xl font-bold text-gray-900 leading-tight">{product.name}</DialogTitle>
                <div className="flex gap-2 ml-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsLiked(!isLiked)}
                    className={isLiked ? "text-red-500" : "text-gray-400"}
                  >
                    <Heart className={`w-5 h-5 ${isLiked ? "fill-current" : ""}`} />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={handleShare}>
                    <Share2 className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </DialogHeader>

            {/* Rating */}
            <div className="flex items-center gap-2 mb-4">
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
              <span className="text-sm text-gray-600">
                {product.rating} ({product.reviewCount} {t("common.reviews")})
              </span>
            </div>

            {/* Price */}
            <div className="mb-6">
              <div className="flex items-center gap-3">
                <span className="text-3xl font-bold text-gray-900">
                  {displayPrice.toLocaleString("fr-FR")} {t("common.currency")}
                </span>
                {hasDiscount && (
                  <span className="text-lg text-gray-500 line-through">
                    {product.price.toLocaleString("fr-FR")} {t("common.currency")}
                  </span>
                )}
              </div>
              {hasDiscount && (
                <p className="text-sm text-green-600 font-medium">
                  {t("common.Deferences")} {(product.price - displayPrice).toLocaleString("fr-FR")} {t("common.currency")}
                </p>
              )}
            </div>

            {/* Description */}
            <p className="text-gray-600 mb-6 leading-relaxed">{product.description}</p>

            {/* Colors */}
            {product.availableColors && product.availableColors.length > 0 && (
              <div className="mb-6">
                <h4 className="text-sm font-medium text-gray-900 mb-3">{t("common.colors")}:</h4>
                <div className="flex gap-2">
                  {product.availableColors.map((color, index) => (
                    <button
                      key={`quick-preview-color-${color.name}-${index}`}
                      onClick={() => setSelectedColor(color.name)}
                      className={`w-8 h-8 rounded-full border-2 transition-all ${
                        selectedColor === color.name ? "border-gray-900 scale-110" : "border-gray-300"
                      }`}
                      style={{ backgroundColor: color.hex }}
                      title={color.name}
                    />
                  ))}
                </div>
                {selectedColor && (
                  <p className="text-sm text-gray-600 mt-2">
                    {t("common.selectedColor")}: {selectedColor}
                  </p>
                )}
              </div>
            )}

            {/* Features */}
            {product.features && product.features.length > 0 && (
              <div className="mb-6">
                <h4 className="text-sm font-medium text-gray-900 mb-3">{t("common.features")}:</h4>
                <ul className="space-y-1">
                  {product.features.map((feature, index) => (
                    <li key={`quick-preview-feature-${feature}-${index}`} className="text-sm text-gray-600 flex items-center">
                      <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mr-2" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <Separator className="my-6" />

            {/* Quantity and Actions */}
            <div className="space-y-4">
              {/* Quantity Selector */}
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-gray-900">{t("common.quantity")}:</span>
                <div className="flex items-center border border-gray-300 rounded-lg">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleQuantityChange(-1)}
                    disabled={quantity <= 1}
                    className="px-3 py-1"
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <span className="px-4 py-1 text-center min-w-[3rem]">{quantity}</span>
                  <Button variant="ghost" size="sm" onClick={() => handleQuantityChange(1)} className="px-3 py-1">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                {showAddToCart && (
                  <Button
                    onClick={handleAddToCart}
                    disabled={!product.inStock}
                    variant="secondary"
                    className="flex-1"
                  >
                    <ShoppingCart className=" " />
                    {t("common.addToCart")}
                  </Button>
                )}
                <Button
                  variant="order"
                  onClick={() => {
                    setIsOrdering(true)
                    onClose()
                    router.push(`/commander?productId=${product.id}&type=direct${selectedColor ? `&color=${encodeURIComponent(selectedColor)}` : ""}&quantity=${quantity}`)
                  }}
                  disabled={!product.inStock || isOrdering}
                  className={showAddToCart ? "flex-1" : "w-full"}
                >
                  {isOrdering ? (
                    <span className="flex items-center">
                      <LoadingSpinner size="sm" className="mr-2" />
                      {t("common.loading")}...
                    </span>
                  ) : (
                    <>
                      <Zap className="mr-2" />
                      {t("common.orderNow")}
                    </>
                  )}
                </Button>
              </div>

              {/* Stock Status */}
              <div className="text-center">
                {product.inStock ? (
                  <p className="text-sm text-green-600 font-medium">{t("common.inStock")}</p>
                ) : (
                  <p className="text-sm text-red-600 font-medium">{t("common.outOfStock")}</p>
                )}
              </div>

              {/* Payment Condition */}
              {product.conditionPaiement && (
                <div className="text-center">
                  <p className="text-sm text-gray-600 flex items-center justify-center gap-1">
                    <RefreshCw className="w-4 h-4" />
                    {getPaymentConditionText(product.conditionPaiement)}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export { QuickPreview }
