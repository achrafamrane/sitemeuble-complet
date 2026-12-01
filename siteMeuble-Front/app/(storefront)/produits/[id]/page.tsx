"use client"

import { useEffect, useState, useRef, useCallback } from "react"
import { useParams, useSearchParams } from "next/navigation"
import { useDispatch, useSelector } from "react-redux"
import { motion } from "framer-motion"
import { ShoppingCart, Package, ShieldCheck, RefreshCw, Star, ChevronLeft, ChevronRight, Gift, ZoomIn, Minus, Plus, ShoppingBag, Ruler, Layers, Sparkles, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel"
import Image from "next/image"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { useTranslation } from "react-i18next"
import type { RootState, AppDispatch } from "@/store/store"
import ReviewsSection from "@/components/reviews/ReviewsSection"
import ProductImageLightbox from "@/components/products/ProductImageLightbox"
import { fetchProducts, selectProductById, fetchSimilarProducts, selectSimilarProducts, selectSimilarProductsLoading, selectSimilarProductsError, type Product } from "@/store/slices/productsSlice"
import { fetchProductReviewStatistics, selectReviewStatistics } from "@/store/slices/reviewsSlice"
import { addToCart } from "@/store/slices/cartSlice"
import { fetchPromotions } from "@/store/slices/promotionsSlice"
import type { Promotion } from "@/store/slices/promotionsSlice"
import LoadingSpinner from "@/components/ui/LoadingSpinner"
import DeliveryCompanyDisplay from "@/components/ui/DeliveryCompanyDisplay"
import { trackViewContent } from "@/lib/pixel"
import { useClientService } from "@/hooks/useClientService"

export default function ProductDetailsPage() {
  const { t, i18n } = useTranslation()
  const isRTL = i18n.language === "ar"
  const params = useParams()
  const searchParams = useSearchParams()
  const productId = params.id as string
  const dispatch = useDispatch<AppDispatch>()
  const router = useRouter()
  const { clientService } = useClientService()
  const showAddToCart = clientService?.showAddToCart !== false

  const { items: products, loading, error } = useSelector((state: RootState) => state.products)
  const { items: promotions } = useSelector((state: RootState) => state.promotions)
  const product = useSelector((state: RootState) => selectProductById(state, productId))
  
  // Get promotionId from URL query params
  const promotionId = searchParams.get('promotionId')
  const selectedPromotion = promotionId ? promotions.find(p => p.id === promotionId || p.id.toString() === promotionId) : null
  
  // Debug logging and Pixel ViewContent tracking for product data including promotions
  useEffect(() => {
    if (product) {
      trackViewContent({
        id: product.id,
        name: product.name,
        category: product.category,
        price: product.hasPromotion && product.promotionalPrice ? product.promotionalPrice : product.price,
        adFacebookPixelId: product.facebookPixelId,
        adTiktokPixelId: product.tiktokPixelId,
      })
    }
  }, [product])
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
  const [isLightboxOpen, setIsLightboxOpen] = useState(false)
  const [lightboxInitialIndex, setLightboxInitialIndex] = useState(0)
  const [carouselApi, setCarouselApi] = useState<CarouselApi>()
  const [currentSlide, setCurrentSlide] = useState(0)

  useEffect(() => {
    if (!carouselApi) return
    setCurrentSlide(carouselApi.selectedScrollSnap())
    const onSelect = () => {
      setCurrentSlide(carouselApi.selectedScrollSnap())
    }
    carouselApi.on("select", onSelect)
    return () => {
      carouselApi.off("select", onSelect)
    }
  }, [carouselApi])

  // Explicit, directional navigation for RTL (Arabic) & LTR (French)
  // Clicking right arrow moves view rightwards (prev in RTL, next in LTR)
  // Clicking left arrow moves view leftwards (next in RTL, prev in LTR)
  const scrollRight = useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation()
    if (!carouselApi) return
    if (isRTL) {
      carouselApi.scrollPrev()
    } else {
      carouselApi.scrollNext()
    }
  }, [carouselApi, isRTL])

  const scrollLeft = useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation()
    if (!carouselApi) return
    if (isRTL) {
      carouselApi.scrollNext()
    } else {
      carouselApi.scrollPrev()
    }
  }, [carouselApi, isRTL])

  // Keyboard navigation for product images when lightbox is closed
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isLightboxOpen) return
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return

      if (e.key === "ArrowLeft") {
        scrollLeft()
      } else if (e.key === "ArrowRight") {
        scrollRight()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [scrollLeft, scrollRight, isLightboxOpen])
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
      dispatch(fetchSimilarProducts({ productId, categorySlug: product.category }))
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
    <div className="min-h-screen bg-gray-50 py-8 lg:py-12" dir={isRTL ? "rtl" : "ltr"}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col lg:flex-row"
        >
          {/* Product Images Carousel */}
          <div className="lg:w-1/2 p-4 lg:p-8 flex flex-col items-center justify-center bg-gray-50/60 relative border-b lg:border-b-0 lg:border-e border-gray-100">
            {/* Promotion Badge on Image */}
            {selectedPromotion && (
              <Badge className={`absolute top-4 ${isRTL ? "right-4" : "left-4"} z-10 bg-gradient-to-r from-yellow-400 to-orange-500 text-gray-900 font-bold text-base sm:text-lg px-3.5 sm:px-4 py-1.5 sm:py-2 border-2 border-yellow-600 shadow-lg`}>
                {selectedPromotion.type === 'PERCENTAGE' && `-${selectedPromotion.discount}%`}
                {selectedPromotion.type === 'FIXED' && `-${selectedPromotion.discount} ${isRTL ? "د.ج" : "DA"}`}
                {selectedPromotion.type === 'SHIPPING' && t("common.freeShipping")}
              </Badge>
            )}
            {hasDiscount && !selectedPromotion && (
              <Badge className={`absolute top-4 ${isRTL ? "right-4" : "left-4"} z-10 bg-red-500 hover:bg-red-600 text-base sm:text-lg px-3.5 sm:px-4 py-1.5 sm:py-2`}>
                {displayPromotion && 'type' in displayPromotion && displayPromotion.type === 'PERCENTAGE'
                  ? `-${displayPromotion.discount}%`
                  : displayPromotion && 'type' in displayPromotion && displayPromotion.type === 'FIXED'
                  ? `-${displayPromotion.discount} ${isRTL ? "د.ج" : "DA"}`
                  : `-${Math.round(((product.price - displayPrice) / product.price) * 100)}%`
                }
              </Badge>
            )}

            {(() => {
              const productImages = (product.images && product.images.length > 0 ? product.images : [product.image].filter(Boolean) as string[])
              const imagesToShow = productImages.length > 0 ? productImages : ["/placeholder.svg"]

              return (
                <div className="w-full max-w-2xl relative flex flex-col items-center">
                  <div className="relative w-full overflow-hidden rounded-xl">
                    <Carousel
                      key={`product-carousel-${isRTL ? "rtl" : "ltr"}`}
                      setApi={setCarouselApi}
                      opts={{
                        loop: imagesToShow.length > 1,
                        direction: isRTL ? "rtl" : "ltr",
                      }}
                      className="w-full relative"
                    >
                      <CarouselContent className="-ml-0">
                        {imagesToShow.map((img, index) => (
                          <CarouselItem key={`product-image-${img}-${index}`} className="pl-0">
                            <div 
                              onClick={() => {
                                setLightboxInitialIndex(index)
                                setIsLightboxOpen(true)
                              }}
                              className="group relative w-full aspect-square max-w-full overflow-hidden rounded-xl bg-white shadow-sm cursor-zoom-in"
                              title={isRTL ? "انقر للتكبير والتصغير" : "Cliquer pour zoomer"}
                            >
                              <Image
                                src={img || "/placeholder.svg"}
                                alt={`${product.name} - Image ${index + 1}`}
                                fill
                                className="object-contain p-4 transition-transform duration-300 group-hover:scale-105"
                                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 600px"
                                priority={index === 0}
                                quality={90}
                              />
                              {/* Zoom hint overlay */}
                              <div className="absolute bottom-3 end-3 z-10 bg-black/60 hover:bg-black/80 text-white text-xs px-2.5 py-1.5 rounded-full flex items-center gap-1.5 shadow-md backdrop-blur-sm transition-opacity opacity-80 group-hover:opacity-100">
                                <ZoomIn className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">{isRTL ? "تكبير" : "Agrandir"}</span>
                              </div>
                            </div>
                          </CarouselItem>
                        ))}
                      </CarouselContent>

                      {/* Navigation buttons - only shown when there are multiple images */}
                      {imagesToShow.length > 1 && (
                        <>
                          {/* Left Navigation Button */}
                          <button
                            type="button"
                            onClick={scrollLeft}
                            className="carousel-nav-button absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 z-20 h-11 w-11 sm:h-12 sm:w-12 rounded-full bg-white/95 hover:bg-white text-gray-800 shadow-md hover:shadow-xl border border-gray-200/90 flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-90 backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-yellow-500 cursor-pointer group"
                            title={isRTL ? "الصورة التالية" : "Image précédente"}
                            aria-label={isRTL ? "الصورة التالية" : "Image précédente"}
                          >
                            <ChevronLeft className="w-6 h-6 text-gray-800 group-hover:text-yellow-600 transition-colors" />
                          </button>

                          {/* Right Navigation Button */}
                          <button
                            type="button"
                            onClick={scrollRight}
                            className="carousel-nav-button absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 z-20 h-11 w-11 sm:h-12 sm:w-12 rounded-full bg-white/95 hover:bg-white text-gray-800 shadow-md hover:shadow-xl border border-gray-200/90 flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-90 backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-yellow-500 cursor-pointer group"
                            title={isRTL ? "الصورة السابقة" : "Image suivante"}
                            aria-label={isRTL ? "الصورة السابقة" : "Image suivante"}
                          >
                            <ChevronRight className="w-6 h-6 text-gray-800 group-hover:text-yellow-600 transition-colors" />
                          </button>

                          {/* Image count badge */}
                          <div className="absolute top-3 end-3 z-10 bg-black/65 text-white text-xs px-2.5 py-1 rounded-full backdrop-blur-md font-medium tracking-wider shadow pointer-events-none">
                            <span dir="ltr">{currentSlide + 1} / {imagesToShow.length}</span>
                          </div>

                          {/* Interactive slide indicator dots */}
                          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md">
                            {imagesToShow.map((_, dotIdx) => (
                              <button
                                key={`dot-${dotIdx}`}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  carouselApi?.scrollTo(dotIdx)
                                }}
                                className={`h-2 rounded-full transition-all duration-300 ${
                                  currentSlide === dotIdx ? "w-5 sm:w-6 bg-yellow-400 shadow-sm" : "w-2 bg-white/60 hover:bg-white"
                                }`}
                                aria-label={isRTL ? `صورة ${dotIdx + 1}` : `Image ${dotIdx + 1}`}
                              />
                            ))}
                          </div>
                        </>
                      )}
                    </Carousel>
                  </div>

                  {/* Thumbnail Selector */}
                  {imagesToShow.length > 1 && (
                    <div className="flex items-center justify-center gap-2 mt-4 overflow-x-auto py-1 px-2 max-w-full">
                      {imagesToShow.map((img, idx) => (
                        <button
                          key={`thumb-${img}-${idx}`}
                          type="button"
                          onClick={() => carouselApi?.scrollTo(idx)}
                          className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden border-2 transition-all duration-200 bg-white flex-shrink-0 ${
                            currentSlide === idx
                              ? "border-yellow-500 ring-2 ring-yellow-400/50 scale-105 shadow-sm"
                              : "border-gray-200 opacity-70 hover:opacity-100 hover:border-gray-300"
                          }`}
                          aria-label={isRTL ? `صورة مصغرة ${idx + 1}` : `Miniature ${idx + 1}`}
                        >
                          <Image
                            src={img || "/placeholder.svg"}
                            alt={`${product.name} thumbnail ${idx + 1}`}
                            fill
                            className="object-contain p-1"
                            sizes="64px"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )
            })()}
          </div>

          {/* Product Details */}
          <div className="lg:w-1/2 p-6 lg:p-10 flex flex-col justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-gray-900 mb-3 tracking-tight leading-snug">
                {product.name}
              </h1>

              {/* Rating */}
              <div className="flex items-center gap-2.5 mb-5 flex-wrap">
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} fill={i < product.rating ? "currentColor" : "none"} stroke="currentColor" size={18} />
                  ))}
                </div>
                <span className="text-xs font-bold text-gray-800 bg-yellow-100/80 text-yellow-900 px-2 py-0.5 rounded-full">
                  {product.rating > 0 ? product.rating : "5.0"}
                </span>
                <span className="text-xs sm:text-sm text-gray-500">
                  ({reviewStatistics?.totalReviews || 0} {t("common.reviews")})
                </span>
              </div>

              {/* Description */}
              {product.description && (
                <p className="text-gray-600 text-base sm:text-lg mb-6 leading-relaxed">
                  {product.description}
                </p>
              )}

              {/* Promotion Badge - Show when viewing from promotion page */}
              {selectedPromotion && (
                <div className="mb-4">
                  <Badge className="bg-gradient-to-r from-yellow-400 to-orange-500 text-gray-900 font-bold text-base sm:text-lg px-4 py-1.5 border-2 border-yellow-600 shadow-md">
                    <Gift className="w-4 h-4 me-2" />
                    {selectedPromotion.type === 'PERCENTAGE' && `-${selectedPromotion.discount}% ${t("common.promotions")}`}
                    {selectedPromotion.type === 'FIXED' && `-${selectedPromotion.discount} ${isRTL ? "د.ج" : "DA"} ${t("common.promotions")}`}
                    {selectedPromotion.type === 'SHIPPING' && t("common.freeShipping")}
                  </Badge>
                </div>
              )}

              {/* Price display with proper RTL / LTR currency format */}
              <div className="flex items-baseline gap-3 mb-6 flex-wrap" dir={isRTL ? "rtl" : "ltr"}>
                <span className="text-3xl sm:text-4xl font-black text-yellow-600 tracking-tight">
                  {displayPrice.toLocaleString("fr-DZ")} <span className="text-2xl font-bold">{isRTL ? "د.ج" : "DA"}</span>
                </span>
                {hasDiscount && (
                  <span className="text-gray-400 line-through text-lg sm:text-xl font-medium">
                    {product.price.toLocaleString("fr-DZ")} {isRTL ? "د.ج" : "DA"}
                  </span>
                )}
                {hasDiscount && (
                  <Badge variant="destructive" className="text-sm font-bold px-2.5 py-1 rounded-lg shadow-sm">
                    {selectedPromotion && selectedPromotion.type === 'PERCENTAGE'
                      ? `-${selectedPromotion.discount}%`
                      : displayPromotion && 'type' in displayPromotion && displayPromotion.type === 'PERCENTAGE'
                      ? `-${product.promotionDiscount}%`
                      : `-${((1 - displayPrice / product.price) * 100).toFixed(0)}%`
                    }
                  </Badge>
                )}
              </div>
              
              {/* Display promotion info banner if active */}
              {hasActivePromotion && (
                <div className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-xl p-4 mb-6 shadow-xs">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="destructive" className="text-xs font-bold px-2 py-0.5">
                      {t("common.activePromotion")}
                    </Badge>
                  </div>
                  <div className="text-sm text-gray-700 font-medium">
                    {selectedPromotion && selectedPromotion.type === 'PERCENTAGE' && (
                      <p>
                        {selectedPromotion.discount}% {t("common.discount")} - 
                        {t("common.save")} {calculatedPromotionAmount?.toLocaleString("fr-DZ")} {isRTL ? "د.ج" : "DA"}
                      </p>
                    )}
                    {selectedPromotion && selectedPromotion.type === 'FIXED' && (
                      <p>
                        {t("common.save")} {selectedPromotion.discount.toLocaleString("fr-DZ")} {isRTL ? "د.ج" : "DA"}
                      </p>
                    )}
                    {selectedPromotion && selectedPromotion.type === 'SHIPPING' && (
                      <p>{t("common.freeShipping")}</p>
                    )}
                    {!selectedPromotion && product.promotionType === 'PERCENTAGE' && (
                      <p>
                        {product.promotionDiscount}% {t("common.discount")} - 
                        {t("common.save")} {product.promotionAmount?.toLocaleString("fr-DZ")} {isRTL ? "د.ج" : "DA"}
                      </p>
                    )}
                    {!selectedPromotion && product.promotionType === 'FIXED' && (
                      <p>
                        {t("common.save")} {product.promotionAmount?.toLocaleString("fr-DZ")} {isRTL ? "د.ج" : "DA"}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Delivery Company Display */}
              {product.deliveryCompany && (
                <div className="mb-5 w-full">
                  <DeliveryCompanyDisplay deliveryCompany={product.deliveryCompany} className="w-full" />
                </div>
              )}

              {/* Trust badges cards (Stock, Guarantee, Payment) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 my-6">
                {/* Stock badge */}
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-50/80 border border-emerald-200/60 text-emerald-800 transition-all hover:bg-emerald-50">
                  <div className="p-2 rounded-lg bg-emerald-100 text-emerald-600 shrink-0">
                    <Package className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold leading-tight">{t("common.availableInStock")}</p>
                    <p className="text-[11px] text-emerald-600/80 mt-0.5 truncate">
                      {isRTL ? "جاهز للشحن الفوري" : "Prêt à être expédié"}
                    </p>
                  </div>
                </div>

                {/* Guarantee badge */}
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-amber-50/80 border border-amber-200/60 text-amber-900 transition-all hover:bg-amber-50">
                  <div className="p-2 rounded-lg bg-amber-100 text-amber-600 shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold leading-tight">
                      {isRTL ? "ضمان الجودة" : t("common.guarantee")}
                    </p>
                    <p className="text-[11px] text-amber-700/80 mt-0.5 truncate">
                      {isRTL ? "منتج أصلي ومضمون" : "Produit de qualité"}
                    </p>
                  </div>
                </div>

                {/* Payment badge */}
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-blue-50/80 border border-blue-200/60 text-blue-900 transition-all hover:bg-blue-50">
                  <div className="p-2 rounded-lg bg-blue-100 text-blue-600 shrink-0">
                    <RefreshCw className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold leading-tight truncate">
                      {product.conditionPaiement ? getPaymentConditionText(product.conditionPaiement) : t("common.paymentCondition")}
                    </p>
                    <p className="text-[11px] text-blue-700/80 mt-0.5 truncate">
                      {isRTL ? "معاينة قبل الدفع" : "Paiement à la livraison"}
                    </p>
                  </div>
                </div>
              </div>
     
              {/* Available Colors */}
              {product.availableColors && product.availableColors.length > 0 && (
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2.5">
                    <h3 className="text-sm font-bold text-gray-800">
                      {t("common.colorsAvailable")} <span className="text-red-500">*</span>
                    </h3>
                    {selectedColor && (
                      <span className="text-xs font-semibold text-gray-600">
                        {product.availableColors.find((c) => c.hex === selectedColor)?.name}
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2.5 flex-wrap">
                    {product.availableColors.map((color) => {
                      const isSelected = selectedColor === color.hex
                      return (
                        <button
                          key={color.hex}
                          type="button"
                          className={`w-11 h-11 rounded-full border-2 relative flex items-center justify-center transition-all duration-200 ${
                            isSelected
                              ? "border-yellow-500 ring-2 ring-yellow-400/50 scale-110 shadow-md"
                              : "border-gray-300 hover:border-gray-400 hover:scale-105"
                          }`}
                          style={{ backgroundColor: color.hex }}
                          onClick={() => setSelectedColor(color.hex)}
                          aria-label={color.name}
                          title={color.name}
                        >
                          {isSelected && (
                            <Check className="w-5 h-5 text-white drop-shadow-md" />
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Interactive Quantity Selector */}
              <div className="flex items-center gap-4 my-6">
                <span className="text-sm font-bold text-gray-800">
                  {t("common.quantity")}:
                </span>
                <div className="inline-flex items-center border border-gray-300 rounded-xl bg-white shadow-xs overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                    className="p-2.5 px-3 text-gray-600 hover:bg-gray-100 active:scale-90 transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center font-bold text-gray-900 select-none text-base">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-2.5 px-3 text-gray-600 hover:bg-gray-100 active:scale-90 transition-all cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Action Buttons: Add to Cart & Order Now */}
              <div className="flex flex-col sm:flex-row gap-3 mb-8">
                {/* Add to Cart Button */}
                {showAddToCart && (
                  <Button
                    className="flex-1 py-3.5 px-5 rounded-xl font-bold text-base bg-white border-2 border-yellow-500 text-yellow-700 hover:bg-yellow-50 shadow-md hover:shadow-lg transition-all active:scale-[0.98]"
                    onClick={handleAddToCart}
                    disabled={!product.inStock}
                  >
                    <ShoppingCart className="w-5 h-5 me-2 shrink-0" />
                    {t("common.addToCart")}
                  </Button>
                )}

                {/* Order Now Button - Prominent filled CTA */}
                <button
                  type="button"
                  onClick={handleOrderNow}
                  disabled={!product.inStock || isOrdering}
                  className={`${
                    showAddToCart ? "flex-1" : "w-full"
                  } py-3.5 px-6 rounded-xl font-bold text-base sm:text-lg text-white bg-gradient-to-r from-red-600 via-rose-600 to-red-600 hover:from-red-700 hover:to-rose-700 active:scale-[0.98] shadow-lg shadow-red-500/30 hover:shadow-xl hover:shadow-red-500/40 transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {isOrdering ? (
                    <>
                      <LoadingSpinner size="sm" className="me-2" />
                      <span>{t("common.loading")}...</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-5 h-5 shrink-0" />
                      <span>{isRTL ? "اشتري الآن" : t("common.orderNow")}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Specifications & Features Section */}
            {(() => {
              const hasFeatures = Boolean(
                (product.features && product.features.length > 0) ||
                product.style ||
                product.storage ||
                product.idealUse
              )

              const specItems = [
                product.dimensions && product.dimensions.trim() !== "" && { label: t("common.dimensions"), value: product.dimensions, icon: Ruler },
                product.material && product.material.trim() !== "" && { label: t("common.material"), value: product.material, icon: Layers },
                product.doorsDrawers && product.doorsDrawers.trim() !== "" && { label: t("common.doorsDrawers"), value: product.doorsDrawers, icon: Package },
                product.wardrobeType && product.wardrobeType.trim() !== "" && { label: t("common.wardrobeType"), value: product.wardrobeType, icon: Sparkles },
                product.additionalOptions && product.additionalOptions.trim() !== "" && { label: t("common.additionalOptions"), value: product.additionalOptions, icon: Check },
              ].filter(Boolean) as { label: string; value: string; icon: any }[]

              const hasSpecifications = specItems.length > 0

              if (!hasFeatures && !hasSpecifications) return null

              return (
                <div className="mt-4 pt-6 border-t border-gray-200">
                  <div className={`grid grid-cols-1 ${hasFeatures && hasSpecifications ? "md:grid-cols-2" : ""} gap-5 text-gray-700`}>
                    {hasFeatures && (
                      <div className="bg-gray-50/70 rounded-2xl p-4 sm:p-5 border border-gray-100">
                        <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-3.5 flex items-center gap-2">
                          <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500 shrink-0" />
                          <span>{t("common.features")}</span>
                        </h3>
                        <ul className="space-y-2.5">
                          {product.features && product.features.map((feature, index) => (
                            <li key={`feature-${feature}-${index}`} className="flex items-start gap-2 text-sm text-gray-700">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 shrink-0" />
                              <span>{feature}</span>
                            </li>
                          ))}
                          {product.style && (
                            <li className="flex items-start gap-2 text-sm text-gray-700">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 shrink-0" />
                              <span><strong>{t("common.style")}:</strong> {product.style}</span>
                            </li>
                          )}
                          {product.storage && (
                            <li className="flex items-start gap-2 text-sm text-gray-700">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 shrink-0" />
                              <span><strong>{t("common.storage")}:</strong> {product.storage}</span>
                            </li>
                          )}
                          {product.idealUse && (
                            <li className="flex items-start gap-2 text-sm text-gray-700">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 shrink-0" />
                              <span><strong>{t("common.idealUse")}:</strong> {product.idealUse}</span>
                            </li>
                          )}
                        </ul>
                      </div>
                    )}

                    {hasSpecifications && (
                      <div className="bg-gray-50/70 rounded-2xl p-4 sm:p-5 border border-gray-100">
                        <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-3.5 flex items-center gap-2">
                          <Ruler className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500 shrink-0" />
                          <span>{t("common.specifications")}</span>
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {specItems.map((spec, sIdx) => {
                            const IconComponent = spec.icon
                            return (
                              <div key={`spec-${sIdx}`} className="p-3 bg-white rounded-xl border border-gray-200/70 shadow-2xs flex items-center gap-2.5">
                                <div className="p-2 rounded-lg bg-amber-50 text-amber-600 shrink-0">
                                  <IconComponent className="w-4 h-4" />
                                </div>
                                <div className="min-w-0">
                                  <p className="text-xs text-gray-500 font-medium leading-none">{spec.label}</p>
                                  <p className="text-sm font-bold text-gray-900 truncate mt-1">{spec.value}</p>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )
            })()}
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
                        {showAddToCart && (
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
                        )}
                        <Button
                          size="sm"
                          variant={showAddToCart ? "outline" : "default"}
                          className={showAddToCart ? "" : "w-full"}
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

      {/* Lightbox Image Zoom In / Zoom Out Modal */}
      {product && (
        <ProductImageLightbox
          isOpen={isLightboxOpen}
          onClose={() => setIsLightboxOpen(false)}
          images={product.images && product.images.length > 0 ? product.images : [product.image].filter(Boolean) as string[]}
          initialIndex={lightboxInitialIndex}
          productName={product.name}
          isRTL={isRTL}
        />
      )}
    </div>
  )
}
