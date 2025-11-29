"use client"

import { useEffect, useState, useRef, useCallback } from "react"
import { useParams, useSearchParams } from "next/navigation"
import { useDispatch, useSelector } from "react-redux"
import { motion } from "framer-motion"
import { ShoppingCart, Package, ShieldCheck, RefreshCw, Star, ChevronLeft, ChevronRight, Gift } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from "@/components/ui/carousel"
import Image from "next/image"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { useTranslation } from "react-i18next"
import type { RootState, AppDispatch } from "@/store/store"
import ReviewsSection from "@/components/reviews/ReviewsSection"
import { fetchProducts, selectProductById, fetchSimilarProducts, selectSimilarProducts, selectSimilarProductsLoading, selectSimilarProductsError, type Product, fetchProductById } from "@/store/slices/productsSlice"
import { fetchProductReviewStatistics, selectReviewStatistics } from "@/store/slices/reviewsSlice"
import { addToCart } from "@/store/slices/cartSlice"
import { fetchPromotions } from "@/store/slices/promotionsSlice"
import type { Promotion } from "@/store/slices/promotionsSlice"
import LoadingSpinner from "@/components/ui/LoadingSpinner"
import DeliveryCompanyDisplay from "@/components/ui/DeliveryCompanyDisplay"
import { Dialog, DialogTrigger } from "@/components/ui/dialog"
import { Truck } from "lucide-react"
import DeliveryPricePopup from "@/components/products/DeliveryPricePopup"

export default function ProductDetailsPage() {
  const { t } = useTranslation()
  const params = useParams()
  const searchParams = useSearchParams()
  const productId = params.id as string
  const dispatch = useDispatch<AppDispatch>()
  const router = useRouter()

  const { items: products, loading, error } = useSelector((state: RootState) => state.products)
  const { items: promotions } = useSelector((state: RootState) => state.promotions)
  const product = useSelector((state: RootState) => selectProductById(state, productId))
  
  // Get promotionId from URL query params
  const promotionId = searchParams.get('promotionId')
  const selectedPromotion = promotionId ? promotions.find(p => p.id === promotionId || p.id.toString() === promotionId) : null
  
  // Debug logging for product data including promotions
  useEffect(() => {
    if (product) {
      console.group('🔍 Product Debug Information')
      console.log('Product ID:', product.id)
      console.log('Product Name:', product.name)
      console.log('Product Price:', product.price, 'DA')
      console.log('Delivery Company:', product.deliveryCompany)
      
      console.group('🖼️ Images Information')
      console.log('Main image:', product.image)
      console.log('All images:', product.images)
      console.log('Images count:', product.images?.length || 0)
      console.groupEnd()
      
      console.group('💰 Promotion Information')
      console.log('Has Promotion:', product.hasPromotion)
      if (product.hasPromotion) {
        console.log('Promotion Type:', product.promotionType)
        console.log('Promotion Discount:', product.promotionDiscount, product.promotionType === 'PERCENTAGE' ? '%' : 'DA')
        console.log('Promotion Amount:', product.promotionAmount, 'DA')
        console.log('Original Price:', product.price, 'DA')
        console.log('Promotional Price:', product.promotionalPrice, 'DA')
        console.log('Savings:', product.promotionAmount, 'DA', `(${((product.promotionAmount || 0) / product.price * 100).toFixed(1)}%)`)
      } else {
        console.log('No active promotion for this product')
      }
      console.groupEnd()
      
      console.log('Full product data:', product)
      console.groupEnd()
    }
  }, [product])
  
  // Fetch individual product by ID if not already in store
  useEffect(() => {
    if (productId && !product) {
      console.log('Product not found in store, fetching by ID:', productId)
      dispatch(fetchProductById(productId))
    }
  }, [dispatch, productId, product])

  const reviewStatistics = useSelector((state: RootState) => selectReviewStatistics(state))
  const similarProducts = useSelector((state: RootState) => selectSimilarProducts(state))
  const similarProductsLoading = useSelector((state: RootState) => selectSimilarProductsLoading(state))
  const similarProductsError = useSelector((state: RootState) => selectSimilarProductsError(state))

  const [selectedColor, setSelectedColor] = useState<string | undefined>(undefined)
  const [quantity, setQuantity] = useState(1)
  const [displayedSimilarProducts, setDisplayedSimilarProducts] = useState<Product[]>([])
  const [currentDisplayCount, setCurrentDisplayCount] = useState(4)
  const [hasAttemptedLoadSimilar, setHasAttemptedLoadSimilar] = useState(false)
  const [isOrdering, setIsOrdering] = useState(false)
  const [viewingDetails, setViewingDetails] = useState<string | null>(null)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [isDeliveryPopupOpen, setIsDeliveryPopupOpen] = useState(false)
  const productsPerLoad = 4
  const loadMoreSentinelRef = useRef<HTMLDivElement>(null)

  // Load more similar products
  const loadMoreSimilarProducts = useCallback(() => {
    if (isLoadingMore || currentDisplayCount >= similarProducts.length) return
    
    setIsLoadingMore(true)
    const newCount = Math.min(currentDisplayCount + productsPerLoad, similarProducts.length)
    setCurrentDisplayCount(newCount)
    setDisplayedSimilarProducts(similarProducts.slice(0, newCount))
    setIsLoadingMore(false)
  }, [isLoadingMore, currentDisplayCount, similarProducts, productsPerLoad])

  // Load similar products from backend
  const loadSimilarProducts = () => {
    if (product?.category) {
      console.log('Loading similar products for category:', product.category, 'productId:', productId)
      dispatch(fetchSimilarProducts({ productId, categorySlug: product.category }))
    } else {
      console.log('No category found for product:', product)
    }
  }

  // Load similar products when product is available
  useEffect(() => {
    if (product?.category && !hasAttemptedLoadSimilar && !similarProductsLoading) {
      setHasAttemptedLoadSimilar(true)
      loadSimilarProducts()
    }
  }, [product?.category, hasAttemptedLoadSimilar, similarProductsLoading])

  // Reset similar products when product changes
  useEffect(() => {
    setHasAttemptedLoadSimilar(false)
    setDisplayedSimilarProducts([])
    setCurrentDisplayCount(4)
  }, [productId])

  // Update displayed similar products when similar products change
  useEffect(() => {
    console.log('Similar products updated:', similarProducts.length, 'products')
    if (similarProducts.length > 0) {
      const initialCount = Math.min(4, similarProducts.length)
      setCurrentDisplayCount(initialCount)
      setDisplayedSimilarProducts(similarProducts.slice(0, initialCount))
    }
  }, [similarProducts])

  // Intersection Observer for infinite scroll
  useEffect(() => {
    const sentinel = loadMoreSentinelRef.current
    if (!sentinel) return

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries
        if (entry.isIntersecting && !isLoadingMore && !similarProductsLoading) {
          // Check if there are more products to load
          if (currentDisplayCount < similarProducts.length) {
            loadMoreSimilarProducts()
          }
        }
      },
      {
        root: null,
        rootMargin: '100px', // Start loading 100px before reaching the sentinel
        threshold: 0.1,
      }
    )

    observer.observe(sentinel)

    return () => {
      observer.disconnect()
    }
  }, [currentDisplayCount, similarProducts.length, isLoadingMore, similarProductsLoading, loadMoreSimilarProducts])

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

  // Fetch promotions if promotionId is in URL but promotion not loaded
  useEffect(() => {
    if (promotionId && promotions.length === 0) {
      dispatch(fetchPromotions({ page: 0, size: 100, reset: true }))
    }
  }, [dispatch, promotionId, promotions.length])

  useEffect(() => {
    if (productId) {
      dispatch(fetchProductReviewStatistics(productId))
    }
  }, [dispatch, productId])

  // Fetch review statistics for similar products

  useEffect(() => {
    if (product) {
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
  }

  const handleOrderNow = () => {
    if (!product) return

    if (product.availableColors && product.availableColors.length > 0 && !selectedColor) {
      toast.error(t("common.selectColor"))
      return
    }

    setIsOrdering(true)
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
              <ShoppingCart className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-2xl font-semibold text-red-900 mb-3">
              Erreur de connexion
            </h3>
            <p className="text-red-700 mb-4">
              Impossible de charger ce produit. Veuillez vérifier votre connexion internet.
            </p>
            <div className="flex gap-3 justify-center">
              <Button 
                onClick={() => window.location.reload()} 
                className="bg-red-500 hover:bg-red-600 text-white"
              >
                Réessayer
              </Button>
              <Button 
                onClick={() => router.push("/produits")}
                variant="outline"
              >
                Retour aux produits
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    )
  }

  if (!product) {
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
              <ShoppingCart className="w-24 h-24 mx-auto" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Produit introuvable</h1>
            <p className="text-gray-600 mb-6">
              Le produit que vous recherchez n'existe pas ou a été supprimé.
            </p>
            <Button 
              onClick={() => router.push("/produits")}
              className="bg-green-500 hover:bg-green-600 text-white font-semibold shadow-md"
            >
              <ShoppingCart className="w-4 h-4 mr-2" />
              Voir tous les produits
            </Button>
          </div>
        </motion.div>
      </div>
    )
  }

  // Check for active promotion - use promotion from URL if available, otherwise use product's promotion data
  const hasActivePromotion = selectedPromotion 
    ? true 
    : (product.hasPromotion && product.promotionalPrice !== undefined)
  
  // Calculate promotional price if promotion is provided via URL
  let calculatedPromotionalPrice: number | undefined
  let calculatedPromotionAmount: number | undefined
  if (selectedPromotion && !product.promotionalPrice) {
    if (selectedPromotion.type === 'PERCENTAGE') {
      calculatedPromotionalPrice = product.price * (1 - selectedPromotion.discount / 100)
      calculatedPromotionAmount = product.price - calculatedPromotionalPrice
    } else if (selectedPromotion.type === 'FIXED') {
      calculatedPromotionalPrice = Math.max(0, product.price - selectedPromotion.discount)
      calculatedPromotionAmount = selectedPromotion.discount
    } else {
      calculatedPromotionalPrice = product.price
      calculatedPromotionAmount = 0
    }
  }
  
  const displayPrice = hasActivePromotion 
    ? (product.promotionalPrice || calculatedPromotionalPrice || product.price)
    : (product.discountPrice || product.price)
  const hasDiscount = hasActivePromotion 
    ? true 
    : (product.discountPrice && product.discountPrice < product.price)
  
  // Get promotion info for display
  const displayPromotion = selectedPromotion || (product.hasPromotion ? {
    type: product.promotionType,
    discount: product.promotionDiscount || product.promotionAmount || 0,
    amount: product.promotionAmount
  } : null)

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
          <div className="lg:w-1/2 p-4 lg:p-8 flex items-center justify-center bg-gray-100 relative">
            {/* Promotion Badge on Image */}
            {selectedPromotion && (
              <Badge className="absolute top-4 left-4 z-10 bg-gradient-to-r from-yellow-400 to-orange-500 text-gray-900 font-bold text-lg px-4 py-2 border-2 border-yellow-600 shadow-lg">
                {selectedPromotion.type === 'PERCENTAGE' && `-${selectedPromotion.discount}%`}
                {selectedPromotion.type === 'FIXED' && `-${selectedPromotion.discount}DA`}
                {selectedPromotion.type === 'SHIPPING' && t("common.freeShipping")}
              </Badge>
            )}
            {hasDiscount && !selectedPromotion && (
              <Badge className="absolute top-4 left-4 z-10 bg-red-500 hover:bg-red-600 text-lg px-4 py-2">
                {displayPromotion && 'type' in displayPromotion && displayPromotion.type === 'PERCENTAGE'
                  ? `-${displayPromotion.discount}%`
                  : displayPromotion && 'type' in displayPromotion && displayPromotion.type === 'FIXED'
                  ? `-${displayPromotion.discount}DA`
                  : `-${Math.round(((product.price - displayPrice) / product.price) * 100)}%`
                }
              </Badge>
            )}
            
            {/* Display all images in a carousel with navigation buttons */}
            <div className="w-full max-w-2xl">
              <Carousel className="w-full">
                <CarouselContent>
                  {(product.images || [product.image]).map((img, index) => (
                    <CarouselItem key={`product-image-${img}-${index}`}>
                      <div className="relative aspect-square">
                        <Image
                          src={img || "/placeholder.svg"}
                          alt={`${product.name} - Image ${index + 1}`}
                          fill
                          className="object-contain p-2 rounded-lg bg-white shadow-sm"
                          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 600px"
                          quality={90}
                        />
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious className="-left-4" />
                <CarouselNext className="-right-4" />
              </Carousel>
            </div>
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

            {/* Promotion Badge - Show when viewing from promotion page */}
            {selectedPromotion && (
              <div className="mb-4">
                <Badge className="bg-gradient-to-r from-yellow-400 to-orange-500 text-gray-900 font-bold text-lg px-4 py-2 border-2 border-yellow-600 shadow-lg">
                  <Gift className="w-4 h-4 mr-2" />
                  {selectedPromotion.type === 'PERCENTAGE' && `-${selectedPromotion.discount}% ${t("common.promotions")}`}
                  {selectedPromotion.type === 'FIXED' && `-${selectedPromotion.discount}DA ${t("common.promotions")}`}
                  {selectedPromotion.type === 'SHIPPING' && t("common.freeShipping")}
                </Badge>
              </div>
            )}

            <div className="flex items-baseline gap-3 mb-6">
              {hasDiscount && (
                <span className="text-gray-500 line-through text-xl">{product.price.toLocaleString("fr-DZ")} DA</span>
              )}
              <span className="text-4xl font-extrabold text-yellow-600">{displayPrice.toLocaleString("fr-DZ")} DA</span>
              {hasDiscount && (
                <Badge variant="destructive" className="text-lg px-3 py-1">
                  {selectedPromotion && selectedPromotion.type === 'PERCENTAGE'
                    ? `${selectedPromotion.discount}% ${t("common.off")}`
                    : displayPromotion && 'type' in displayPromotion && displayPromotion.type === 'PERCENTAGE'
                    ? `${product.promotionDiscount}% ${t("common.off")}`
                    : `${t("common.youSave")} ${((1 - displayPrice / product.price) * 100).toFixed(0)}%`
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
                      {selectedPromotion.discount}% {t("common.discount")} - 
                      {t("common.save")} {calculatedPromotionAmount?.toLocaleString("fr-DZ")} DA
                    </p>
                  )}
                  {selectedPromotion && selectedPromotion.type === 'FIXED' && (
                    <p className="font-semibold">
                      {t("common.save")} {selectedPromotion.discount.toLocaleString("fr-DZ")} DA
                    </p>
                  )}
                  {selectedPromotion && selectedPromotion.type === 'SHIPPING' && (
                    <p className="font-semibold">
                      {t("common.freeShipping")}
                    </p>
                  )}
                  {!selectedPromotion && product.promotionType === 'PERCENTAGE' && (
                    <p className="font-semibold">
                      {product.promotionDiscount}% {t("common.discount")} - 
                      {t("common.save")} {product.promotionAmount?.toLocaleString("fr-DZ")} DA
                    </p>
                  )}
                  {!selectedPromotion && product.promotionType === 'FIXED' && (
                    <p className="font-semibold">
                      {t("common.save")} {product.promotionAmount?.toLocaleString("fr-DZ")} DA
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="mb-6">
                          {/* Full-width Delivery Company Display */}
            <div className="mt-6 w-full">
  <DeliveryCompanyDisplay deliveryCompany={product.deliveryCompany} className="w-full" />
</div>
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
              {/* Add to Cart Button */}
              <Button
                className="flex-1"
                onClick={handleAddToCart}
                disabled={!product.inStock}
              >
                <ShoppingCart className="w-5 h-5 mr-2" />
                {t("common.addToCart")}
              </Button>

              {/* Order Now Button */}
              <Button
                variant="order"
                className="flex-1"
                onClick={handleOrderNow}
                disabled={!product.inStock || isOrdering}
              >
                {isOrdering ? (
                  <span className="flex items-center">
                    <LoadingSpinner size="sm" className="mr-2" />
                    {t("common.loading")}...
                  </span>
                ) : (
                  t("common.orderNow")
                )}
              </Button>

              {/* Delivery Price Button */}
              <Dialog open={isDeliveryPopupOpen} onOpenChange={setIsDeliveryPopupOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="flex-1">
                    <Truck className="w-5 h-5 mr-2" />
                    {t("delivery.deliveryInfo")}
                  </Button>
                </DialogTrigger>
              </Dialog>
            </div>




            <Separator className="my-8" />

            {/* Specifications */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-gray-700">
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">{t("common.features")}</h3>
                <ul className="list-disc list-inside space-y-2">
                  {product.features && product.features.map((feature, index) => <li key={`feature-${feature}-${index}`}>{feature}</li>)}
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
                  {/* Delivery Company Display */}
                    
                </ul>
               
              </div>
             
             
            </div>

          </div>
        </motion.div>
      </div>

     

      {/* Similar Products Section - At the bottom of the page */}
      {(
        <div className="bg-gray-50 py-16">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">{t("common.relatedProducts")}</h2>
              
              {similarProductsLoading ? (
                <div className="flex justify-center items-center py-12">
                  <LoadingSpinner />
                </div>
              ) : similarProductsError ? (
                <div className="text-center py-12">
                  <p className="text-red-500 mb-4">{similarProductsError}</p>
                  <Button onClick={loadSimilarProducts}>{t("common.tryAgain")}</Button>
                </div>
              ) : displayedSimilarProducts.length === 0 && hasAttemptedLoadSimilar ? (
                <div className="text-center py-12">
                  <p className="text-gray-500">{t("common.noProductsFound")}</p>
                </div>
              ) : displayedSimilarProducts.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500">{t("common.loading")}...</p>
                </div>
              ) : (
                <>
                  <p className="text-gray-600 text-center mb-8">
                    {t("common.showingResults", { count: displayedSimilarProducts.length })} {t("common.of")} {similarProducts.length > 0 ? similarProducts.length : displayedSimilarProducts.length}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {displayedSimilarProducts.map((similarProduct) => (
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
                          {similarProduct.rating} ({similarProduct.reviewCount || 0} {t("common.reviews")})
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
                          disabled={viewingDetails === similarProduct.id}
                          onClick={(e) => {
                            e.stopPropagation()
                            setViewingDetails(similarProduct.id)
                            router.push(`/produits/${similarProduct.id}`)
                          }}
                        >
                          {viewingDetails === similarProduct.id ? (
                            <span className="flex items-center">
                              <LoadingSpinner size="sm" className="mr-2" />
                              {t("common.loading")}...
                            </span>
                          ) : (
                            t("common.viewDetails")
                          )}
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
              
                  {/* Infinite Scroll Sentinel - Auto load when visible */}
                  {currentDisplayCount < similarProducts.length && (
                    <div ref={loadMoreSentinelRef} className="flex justify-center items-center py-8">
                      {isLoadingMore && (
                        <div className="flex items-center gap-2 text-gray-600">
                          <LoadingSpinner size="sm" />
                          <span>{t("common.loading")}...</span>
                        </div>
                      )}
                    </div>
                  )}
                  
                  {/* Show message when all products are loaded */}
                  {currentDisplayCount >= similarProducts.length && similarProducts.length > 0 && (
                    <div className="text-center py-4 text-gray-500 text-sm">
                      {t("common.allProductsLoaded")}
                    </div>
                  )}
                </>
              )}
     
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
      
      {/* Delivery Price Popup */}
      <DeliveryPricePopup
        productId={parseInt(productId)}
        productName={product.name}
        isOpen={isDeliveryPopupOpen}
        onClose={() => setIsDeliveryPopupOpen(false)}
      />
    </div>
  )
}
