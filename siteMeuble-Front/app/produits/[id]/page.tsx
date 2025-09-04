"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { useDispatch, useSelector } from "react-redux"
import { motion } from "framer-motion"
import { ShoppingCart, Package, ShieldCheck, RefreshCw, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import Image from "next/image"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { useTranslation } from "react-i18next"
import type { RootState, AppDispatch } from "@/store/store"
import { fetchProducts, selectProductById } from "@/store/slices/productsSlice"
import LoadingSpinner from "@/components/ui/LoadingSpinner"

export default function ProductDetailsPage() {
  const { t } = useTranslation()
  const params = useParams()
  const productId = params.id as string
  const dispatch = useDispatch<AppDispatch>()
  const router = useRouter()

  const { items: products, loading, error } = useSelector((state: RootState) => state.products)
  const product = useSelector((state: RootState) => selectProductById(state, productId))

  const [selectedColor, setSelectedColor] = useState<string | undefined>(undefined)
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    if (products.length === 0) {
      dispatch(fetchProducts())
    }
  }, [dispatch, products.length])

  useEffect(() => {
    if (product && product.availableColors && product.availableColors.length > 0) {
      setSelectedColor(product.availableColors[0].hex)
    }
  }, [product])

  const handleAddToCart = () => {
    if (!product) return

    if (product.availableColors && !selectedColor) {
      toast.error(t("common.selectColor"))
      return
    }

    // Dispatch action to add to cart (assuming a cart slice exists)
    // For now, just show a toast
    toast.success(t("common.addedToCart", { product: product.name }))
    console.log(`Added ${quantity} of ${product.name} (${selectedColor || "no color"}) to cart.`)
  }

  const handleOrderNow = () => {
    if (!product) return

    if (product.availableColors && !selectedColor) {
      toast.error(t("common.selectColor"))
      return
    }

    router.push(
      `/commander?productId=${product.id}&type=direct&quantity=${quantity}${selectedColor ? `&color=${encodeURIComponent(selectedColor)}` : ""}`,
    )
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
        {t("common.errorLoadingProduct")}: {error}
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center py-12">
        <div className="text-gray-400 mb-4">
          <ShoppingCart className="w-16 h-16 mx-auto" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">{t("common.noProductsFound")}</h3>
        <p className="text-gray-600 mb-4">{t("common.tryDifferentFilters")}</p>
        <Button onClick={() => router.push("/produits")} variant="outline">
          {t("common.backToProducts")}
        </Button>
      </div>
    )
  }

  const displayPrice = product.discountPrice || product.price
  const hasDiscount = product.discountPrice && product.discountPrice < product.price

  return (
    <div className="min-h-screen bg-gray-50 py-8 lg:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-white rounded-lg shadow-lg overflow-hidden lg:flex"
        >
          {/* Product Images Carousel */}
          <div className="lg:w-1/2 p-4 lg:p-8 flex items-center justify-center bg-gray-100">
            <Carousel className="w-full max-w-md">
              <CarouselContent>
                {product.images.map((img, index) => (
                  <CarouselItem key={index}>
                    <div className="flex aspect-square items-center justify-center p-2">
                      <Image
                        src={img || "/placeholder.svg"}
                        alt={`${product.name} - Image ${index + 1}`}
                        width={500}
                        height={500}
                        className="object-contain rounded-lg"
                        priority={index === 0}
                      />
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious />
              <CarouselNext />
            </Carousel>
          </div>

          {/* Product Details */}
          <div className="lg:w-1/2 p-6 lg:p-10">
            <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-3">{product.name}</h1>
            <div className="flex items-center mb-4">
              <div className="flex text-yellow-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} fill={i < product.rating ? "currentColor" : "none"} stroke="currentColor" size={20} />
                ))}
              </div>
              <span className="ml-2 text-gray-600">
                {product.rating} ({product.reviews} {t("common.reviews")})
              </span>
            </div>

            <p className="text-gray-700 text-lg mb-6">{product.description}</p>

            <div className="flex items-baseline gap-3 mb-6">
              {hasDiscount && (
                <span className="text-gray-500 line-through text-xl">{product.price.toLocaleString("fr-DZ")} DA</span>
              )}
              <span className="text-4xl font-extrabold text-yellow-600">{displayPrice.toLocaleString("fr-DZ")} DA</span>
              {hasDiscount && (
                <Badge variant="destructive" className="text-lg px-3 py-1">
                  {t("common.youSave")} {((1 - displayPrice / product.price) * 100).toFixed(0)}%
                </Badge>
              )}
            </div>

            <div className="mb-6">
              <p className="text-green-600 font-semibold flex items-center gap-2">
                <Package className="w-5 h-5" />
                {t("common.availableInStock")}
              </p>
              <p className="text-gray-600 flex items-center gap-2 mt-2">
                <ShieldCheck className="w-5 h-5" />
                {t("common.guarantee")}
              </p>
              <p className="text-gray-600 flex items-center gap-2 mt-2">
                <RefreshCw className="w-5 h-5" />
                {t("common.returns")}
              </p>
            </div>

            {product.availableColors && product.availableColors.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">{t("common.colorsAvailable")}</h3>
                <div className="flex gap-3">
                  {product.availableColors.map((color) => (
                    <button
                      key={color.hex}
                      className={`w-10 h-10 rounded-full border-2 ${
                        selectedColor === color.hex ? "border-yellow-500 ring-2 ring-yellow-300" : "border-gray-300"
                      } focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 transition-all duration-200`}
                      style={{ backgroundColor: color.hex }}
                      onClick={() => setSelectedColor(color.hex)}
                      aria-label={color.name}
                      title={color.name}
                    />
                  ))}
                </div>
              </div>
            )}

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
              <Button
                className="flex-1 py-3 text-lg bg-yellow-500 hover:bg-yellow-600 text-white font-semibold rounded-lg shadow-md transition-all duration-300 transform hover:scale-105"
                onClick={handleAddToCart}
                disabled={!product.inStock}
              >
                <ShoppingCart className="w-5 h-5 mr-2" />
                {t("common.addToCart")}
              </Button>
              <Button
                className="flex-1 py-3 text-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-md transition-all duration-300 transform hover:scale-105"
                onClick={handleOrderNow}
                disabled={!product.inStock}
              >
                {t("common.orderNow")}
              </Button>
            </div>

            <Separator className="my-8" />

            {/* Specifications */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-gray-700">
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">{t("common.features")}</h3>
                <ul className="list-disc list-inside space-y-2">
                  {product.features && product.features.map((feature, index) => <li key={index}>{feature}</li>)}
                  {product.style && (
                    <li>
                      <strong>{t("common.style")}:</strong> {product.style}
                    </li>
                  )}
                  {product.storage && (
                    <li>
                      <strong>{t("common.storage")}:</strong> {product.storage}
                    </li>
                  )}
                  {product.idealUse && (
                    <li>
                      <strong>{t("common.idealUse")}:</strong> {product.idealUse}
                    </li>
                  )}
                </ul>
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Spécifications</h3>
                <ul className="space-y-2">
                  <li>
                    <strong>{t("common.dimensions")}:</strong> {product.dimensions}
                  </li>
                  <li>
                    <strong>{t("common.material")}:</strong> {product.material}
                  </li>
                  {product.doorsDrawers && (
                    <li>
                      <strong>{t("common.doorsDrawers")}:</strong> {product.doorsDrawers}
                    </li>
                  )}
                  {product.wardrobeType && (
                    <li>
                      <strong>{t("common.wardrobeType")}:</strong> {product.wardrobeType}
                    </li>
                  )}
                  {product.additionalOptions && (
                    <li>
                      <strong>{t("common.additionalOptions")}:</strong> {product.additionalOptions}
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
