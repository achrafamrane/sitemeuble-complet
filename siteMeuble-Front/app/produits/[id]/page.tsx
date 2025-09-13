"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { useDispatch, useSelector } from "react-redux"
import { motion } from "framer-motion"
import { ShoppingCart, Package, ShieldCheck, RefreshCw, Star, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import Image from "next/image"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { useTranslation } from "react-i18next"
import type { RootState, AppDispatch } from "@/store/store"
import ReviewsSection from "@/components/reviews/ReviewsSection"
import { fetchProducts, selectProductById } from "@/store/slices/productsSlice"
import { fetchProductReviewStatistics, selectReviewStatistics } from "@/store/slices/reviewsSlice"
import { addToCart } from "@/store/slices/cartSlice"
import LoadingSpinner from "@/components/ui/LoadingSpinner"

export default function ProductDetailsPage() {
  const { t } = useTranslation()
  const params = useParams()
  const productId = params.id as string
  const dispatch = useDispatch<AppDispatch>()
  const router = useRouter()

  const { items: products, loading, error } = useSelector((state: RootState) => state.products)
  const product = useSelector((state: RootState) => selectProductById(state, productId))
  const reviewStatistics = useSelector((state: RootState) => selectReviewStatistics(state))

  const [selectedColor, setSelectedColor] = useState<string | undefined>(undefined)
  const [quantity, setQuantity] = useState(1)
  const [currentPage, setCurrentPage] = useState(1)
  const [similarProductsStats, setSimilarProductsStats] = useState<Record<string, number>>({})
  const productsPerPage = 4
  const PAGINATION_THRESHOLD = 9

  // Get all similar products from the same category (excluding current product)
  const allSimilarProducts = products
    .filter(p => p.category === product?.category && p.id !== productId)

  // Calculate pagination
  const shouldUsePagination = allSimilarProducts.length > PAGINATION_THRESHOLD
  const totalPages = Math.ceil(allSimilarProducts.length / productsPerPage)
  const startIndex = (currentPage - 1) * productsPerPage
  const endIndex = startIndex + productsPerPage
  const similarProducts = shouldUsePagination 
    ? allSimilarProducts.slice(startIndex, endIndex)
    : allSimilarProducts

  // Pagination handlers
  const goToPage = (page: number) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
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

  useEffect(() => {
    if (products.length === 0) {
      dispatch(fetchProducts({ page: 0, size: 100, reset: true }))
    }
  }, [dispatch, products.length])

  useEffect(() => {
    if (productId) {
      dispatch(fetchProductReviewStatistics(productId))
    }
  }, [dispatch, productId])

  // Fetch review statistics for similar products
  useEffect(() => {
    const fetchSimilarProductsStats = async () => {
      const stats: Record<string, number> = {}
      for (const similarProduct of allSimilarProducts) {
        try {
          const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'}/api/reviews/product/${similarProduct.id}/statistics`)
          if (response.ok) {
            const data = await response.json()
            stats[similarProduct.id] = data.totalReviews || 0
          } else {
            stats[similarProduct.id] = 0
          }
        } catch (error) {
          console.error(`Error fetching stats for product ${similarProduct.id}:`, error)
          stats[similarProduct.id] = 0
        }
      }
      setSimilarProductsStats(stats)
    }

    if (allSimilarProducts.length > 0) {
      fetchSimilarProductsStats()
    }
  }, [allSimilarProducts])

  useEffect(() => {
    if (product) {
      console.log("Product data:", product)
      console.log("Available colors:", product.availableColors)
      if (product.availableColors && product.availableColors.length > 0) {
        setSelectedColor(product.availableColors[0].hex)
      }
    }
  }, [product])

  const handleAddToCart = () => {
    if (!product) return

    if (product.availableColors && product.availableColors.length > 0 && !selectedColor) {
      toast.error(t("common.selectColor"))
      return
    }

    // Find the selected color name
    const selectedColorName = product.availableColors?.find(color => color.hex === selectedColor)?.name

    // Dispatch action to add to cart with color information
    dispatch(addToCart({ 
      product, 
      selectedColor: selectedColorName 
    }))
    toast.success(t("common.addedToCart", { product: product.name }))
    console.log(`Added ${quantity} of ${product.name} (${selectedColor || "no color"}) to cart.`)
  }

  const handleOrderNow = () => {
    if (!product) return

    if (product.availableColors && product.availableColors.length > 0 && !selectedColor) {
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
                {(product.images || [product.image]).map((img, index) => (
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
                {product.rating} ({reviewStatistics?.totalReviews || 0} {t("common.reviews")})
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
                {product.conditionPaiement ? getPaymentConditionText(product.conditionPaiement) : t("common.paymentCondition")}
              </p>
            </div>

            {product.availableColors && product.availableColors.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  {t("common.colorsAvailable")} <span className="text-red-500">*</span>
                </h3>
                <div className="flex gap-3 flex-wrap">
                  {product.availableColors.map((color) => (
                    <button
                      key={color.hex}
                      className={`w-12 h-12 rounded-full border-2 ${
                        selectedColor === color.hex ? "border-yellow-500 ring-2 ring-yellow-300" : "border-gray-300 hover:border-gray-400"
                      } focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 transition-all duration-200 shadow-sm hover:shadow-md`}
                      style={{ backgroundColor: color.hex }}
                      onClick={() => setSelectedColor(color.hex)}
                      aria-label={color.name}
                      title={color.name}
                    />
                  ))}
                </div>
                 {/* Specifications 
               {selectedColor && (
                  <p className="text-sm text-gray-600 mt-2">
                    {t("common.selectedColor")}: <span className="font-medium">{selectedColor}</span>
                  </p>
                )}*/}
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
                <h3 className="text-xl font-bold text-gray-900 mb-4">{t("common.specifications")}</h3>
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

     

      {/* Similar Products Section - At the bottom of the page */}
      {allSimilarProducts.length > 0 && (
        <div className="bg-gray-50 py-16">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">{t("common.relatedProducts")}</h2>
              <p className="text-gray-600 text-center mb-8">
                {t("common.showingResults", { count: allSimilarProducts.length })} - {t("common.page")} {currentPage} {t("common.of")} {totalPages}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {similarProducts.map((similarProduct) => (
                  <motion.div
                    key={similarProduct.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300 cursor-pointer"
                    onClick={() => router.push(`/produits/${similarProduct.id}`)}
                  >
                    <div className="relative h-48 w-full">
                      <Image
                        src={similarProduct.image}
                        alt={similarProduct.name}
                        fill
                        className="object-cover"
                      />
                      {!similarProduct.inStock && (
                        <div className="absolute top-2 right-2">
                          <Badge variant="destructive" className="text-xs">
                            {t("common.outOfStock")}
                          </Badge>
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                        {similarProduct.name}
                      </h3>
                      <div className="flex items-center mb-2">
                        <Star className="w-4 h-4 text-yellow-400 fill-current" />
                        <span className="text-sm text-gray-600 ml-1">
                          {similarProduct.rating} ({similarProductsStats[similarProduct.id] || 0} {t("common.reviews")})
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          {similarProduct.discountPrice ? (
                            <>
                              <span className="text-lg font-bold text-gray-900">
                                {similarProduct.discountPrice.toLocaleString("fr-FR")} {t("common.currency")}
                              </span>
                              <span className="text-sm text-gray-500 line-through">
                                {similarProduct.price.toLocaleString("fr-FR")} {t("common.currency")}
                              </span>
                            </>
                          ) : (
                            <span className="text-lg font-bold text-gray-900">
                              {similarProduct.price.toLocaleString("fr-FR")} {t("common.currency")}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="mt-3 flex space-x-2">
                        <Button
                          size="sm"
                          className="flex-1"
                          onClick={(e) => {
                            e.stopPropagation()
                            dispatch(addToCart({ product: similarProduct }))
                            toast.success(t("common.addedToCart", { product: similarProduct.name }))
                          }}
                        >
                          {t("common.addToCart")}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={(e) => {
                            e.stopPropagation()
                            router.push(`/produits/${similarProduct.id}`)
                          }}
                        >
                          {t("common.viewDetails")}
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
              
              {/* Pagination Controls */}
              {shouldUsePagination && totalPages > 1 && (
                <div className="flex justify-center items-center mt-8 space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="flex items-center space-x-1"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>{t("common.previous")}</span>
                  </Button>
                  
                  <div className="flex space-x-1">
                    {(() => {
                      const maxVisiblePages = 5
                      const startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2))
                      const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1)
                      const pages = []
                      
                      for (let i = startPage; i <= endPage; i++) {
                        pages.push(i)
                      }
                      
                      return pages.map((page) => (
                        <Button
                          key={page}
                          variant={currentPage === page ? "default" : "outline"}
                          size="sm"
                          onClick={() => goToPage(page)}
                          className="w-10 h-10"
                        >
                          {page}
                        </Button>
                      ))
                    })()}
                  </div>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="flex items-center space-x-1"
                  >
                    <span>{t("common.next")}</span>
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
                
              )}
     
            </motion.div>
          </div>
        </div>
      )}

      {/* No Similar Products Message */}
      {allSimilarProducts.length === 0 && (
        <div className="bg-gray-50 py-16">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-center"
            >
              <h2 className="text-3xl font-bold text-gray-900 mb-4">{t("common.relatedProducts")}</h2>
              <p className="text-gray-600 text-lg">{t("common.noProductsFound")}</p>
            </motion.div>
          </div>
        </div>
      )}
                {/* Reviews Section */}
                <div className="bg-white py-16">
        <div className="container mx-auto px-4">
          <ReviewsSection productId={productId} productName={product.name} />
        </div>
      </div>
    </div>
  )
}
