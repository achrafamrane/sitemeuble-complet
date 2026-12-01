"use client"

import { useState, useEffect } from "react"
import { useSelector } from "react-redux"
import { motion } from "framer-motion"
import Link from "next/link"
import Image from "next/image"
import { useTranslation } from "react-i18next"
import type { RootState } from "@/store/store"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { ShoppingBag, Package, Tag, Clock, Gift, ChevronLeft, ChevronRight, Search, Percent } from "lucide-react"
import LoadingSpinner from "@/components/ui/LoadingSpinner"

interface PromotionalItemsProps {
  className?: string
  searchTerm?: string
  itemsPerPage?: number
}

// Countdown Timer Hook
function useCountdown(targetDate: string) {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    total: 0
  })

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date().getTime()
      const target = new Date(targetDate).getTime()
      const difference = target - now

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((difference % (1000 * 60)) / 1000),
          total: difference
        })
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, total: 0 })
      }
    }

    calculateTimeLeft()
    const interval = setInterval(calculateTimeLeft, 1000)

    return () => clearInterval(interval)
  }, [targetDate])

  return timeLeft
}

// Promotion Card Component
interface PromotionCardProps {
  promotion: any
  index: number
  t: any
  formatDate: (date: string) => string
  isRTL: boolean
}

function PromotionCard({ promotion, index, t, formatDate, isRTL }: PromotionCardProps) {
  const timeLeft = useCountdown(promotion.validUntil)
  // Filter out placeholder.svg and empty/null images
  const rawImages: string[] = promotion.productImages || (promotion.image ? [promotion.image] : [])
  const images: string[] = rawImages.filter((img: string) => img && img !== "/placeholder.svg" && !img.includes("placeholder.svg"))
  
  const isPromotionExpired = new Date(promotion.validUntil) < new Date()
  const isPromotionActive = !isPromotionExpired && 
    new Date() >= new Date(promotion.validFrom) && 
    new Date() <= new Date(promotion.validUntil)

  return (
    <div className="h-full">
      <Link href={promotion.scope === "ALL_PACKS" ? `/packs?promotionId=${promotion.id}` : `/produits?promotionId=${promotion.id}`}>
        <Card className="group cursor-pointer overflow-hidden border-0 shadow-md hover:shadow-xl transition-all duration-300 h-full flex flex-col bg-white rounded-xl sm:rounded-2xl">
          <div className="relative overflow-hidden bg-gradient-to-br from-yellow-50 via-orange-50 to-red-50">
            {/* Discount Badge - Top Start */}
            {promotion.type === "PERCENTAGE" && (
              <div className={`absolute top-2.5 sm:top-3 ${isRTL ? "right-2.5 sm:right-3" : "left-2.5 sm:left-3"} z-20`}>
                <Badge className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white text-xs sm:text-sm md:text-base font-bold px-2.5 sm:px-3.5 py-1 sm:py-1.5 shadow-lg border border-white sm:border-2 flex items-center gap-1">
                  <Percent className="w-3.5 h-3.5 shrink-0" />
                  <span>-{promotion.discount}%</span>
                </Badge>
              </div>
            )}
            {promotion.type === "FIXED" && (
              <div className={`absolute top-2.5 sm:top-3 ${isRTL ? "right-2.5 sm:right-3" : "left-2.5 sm:left-3"} z-20`}>
                <Badge className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white text-xs sm:text-sm md:text-base font-bold px-2.5 sm:px-3.5 py-1 sm:py-1.5 shadow-lg border border-white sm:border-2">
                  -{promotion.discount} {isRTL ? "د.ج" : "DA"}
                </Badge>
              </div>
            )}
            {promotion.type === "SHIPPING" && (
              <div className={`absolute top-2.5 sm:top-3 ${isRTL ? "right-2.5 sm:right-3" : "left-2.5 sm:left-3"} z-20`}>
                <Badge className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white text-xs sm:text-sm md:text-base font-bold px-2.5 sm:px-3.5 py-1 sm:py-1.5 shadow-lg border border-white sm:border-2">
                  {t("common.freeShipping")}
                </Badge>
              </div>
            )}

            {/* Status Badge - Top End */}
            <div className={`absolute top-2.5 sm:top-3 ${isRTL ? "left-2.5 sm:left-3" : "right-2.5 sm:right-3"} z-20`}>
              {isPromotionExpired ? (
                <Badge variant="secondary" className="bg-gray-600/90 text-white text-[10px] sm:text-xs px-2 py-0.5 sm:py-1 shadow backdrop-blur-sm">
                  {t("promotions.expired")}
                </Badge>
              ) : isPromotionActive ? (
                <Badge className="bg-green-600 text-white text-[10px] sm:text-xs px-2 py-0.5 sm:py-1 shadow backdrop-blur-sm font-medium">
                  {t("promotions.active")}
                </Badge>
              ) : (
                <Badge variant="secondary" className="text-[10px] sm:text-xs px-2 py-0.5 sm:py-1 shadow backdrop-blur-sm">
                  {t("promotions.comingSoon")}
                </Badge>
              )}
            </div>

            {/* Images Grid - Responsive Aspect Ratio */}
            <div className="relative aspect-[4/3] sm:aspect-square overflow-hidden">
              {images.length > 0 ? (
                <>
                  {images.length === 1 ? (
                    // Single image
                    <Image
                      src={images[0]}
                      alt={promotion.name}
                      fill
                      className="object-cover transition-transform duration-300 ease-in-out group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    />
                  ) : images.length === 2 ? (
                    // Two images - side by side
                    <div className="grid grid-cols-2 h-full gap-0.5">
                      {images.slice(0, 2).map((url: string, idx: number) => (
                        <div key={idx} className="relative w-full h-full">
                          <Image
                            src={url}
                            alt={`${promotion.name} - Image ${idx + 1}`}
                            fill
                            className="object-cover transition-transform duration-300 ease-in-out group-hover:scale-105"
                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 12vw"
                          />
                        </div>
                      ))}
                    </div>
                  ) : images.length === 3 ? (
                    // Three images - one large, two small
                    <div className="grid grid-cols-2 h-full gap-0.5">
                      <div className="relative row-span-2">
                        <Image
                          src={images[0]}
                          alt={`${promotion.name} - Image 1`}
                          fill
                          className="object-cover transition-transform duration-300 ease-in-out group-hover:scale-105"
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 12vw"
                        />
                      </div>
                      <div className="relative">
                        <Image
                          src={images[1]}
                          alt={`${promotion.name} - Image 2`}
                          fill
                          className="object-cover transition-transform duration-300 ease-in-out group-hover:scale-105"
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 12vw"
                        />
                      </div>
                      <div className="relative">
                        <Image
                          src={images[2]}
                          alt={`${promotion.name} - Image 3`}
                          fill
                          className="object-cover transition-transform duration-300 ease-in-out group-hover:scale-105"
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 12vw"
                        />
                      </div>
                    </div>
                  ) : (
                    // Four or more images - 2x2 grid (show first 4)
                    <div className="grid grid-cols-2 h-full gap-0.5">
                      {images.slice(0, 4).map((url: string, idx: number) => (
                        <div key={idx} className="relative w-full h-full">
                          {idx === 3 && images.length > 4 && (
                            <div className="absolute inset-0 bg-black/50 z-10 flex items-center justify-center">
                              <span className="text-white font-bold text-xs sm:text-sm">+{images.length - 4}</span>
                            </div>
                          )}
                          <Image
                            src={url}
                            alt={`${promotion.name} - Image ${idx + 1}`}
                            fill
                            className="object-cover transition-transform duration-300 ease-in-out group-hover:scale-105"
                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 12vw"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </>
              ) : (
                /* Placeholder when no images available */
                <div className="absolute inset-0 bg-gradient-to-br from-yellow-100 via-orange-100 to-red-100 flex items-center justify-center">
                  <div className="text-center p-6 sm:p-8">
                    <Gift className="w-12 h-12 sm:w-16 sm:h-16 mx-auto text-yellow-600 mb-3 opacity-50" />
                    <p className="text-xs sm:text-sm text-gray-600 font-medium">{promotion.name}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Countdown Timer Overlay */}
            {!isPromotionExpired && isPromotionActive && (
              <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent p-2 sm:p-3 z-10">
                <div className="flex items-center justify-center gap-1.5 sm:gap-2 text-white">
                  <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-yellow-400 shrink-0" />
                  <div className="flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-semibold">
                    {timeLeft.days > 0 && (
                      <span className="bg-white/20 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded backdrop-blur-sm">
                        {timeLeft.days}{isRTL ? "ي" : "j"}
                      </span>
                    )}
                    <span className="bg-white/20 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded backdrop-blur-sm">
                      {String(timeLeft.hours).padStart(2, '0')}{isRTL ? "س" : "h"}
                    </span>
                    <span className="bg-white/20 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded backdrop-blur-sm">
                      {String(timeLeft.minutes).padStart(2, '0')}{isRTL ? "د" : "m"}
                    </span>
                    <span className="bg-red-500/90 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded backdrop-blur-sm font-bold">
                      {String(timeLeft.seconds).padStart(2, '0')}{isRTL ? "ث" : "s"}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <CardContent className="p-3 sm:p-4 md:p-5 flex-1 flex flex-col justify-between">
            <div>
              {/* Promotion Title */}
              <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-1.5 line-clamp-2 group-hover:text-yellow-600 transition-colors duration-200">
                {promotion.name}
              </h3>

              {/* Description */}
              {promotion.description && (
                <p className="text-xs sm:text-sm text-gray-600 mb-3 line-clamp-2">
                  {promotion.description}
                </p>
              )}

              {/* Promotion Details */}
              {promotion.minOrderAmount && (
                <div className="flex items-center text-xs text-yellow-700 font-medium bg-yellow-50 border border-yellow-200/60 px-2 py-1 rounded mb-3">
                  <Tag className={`w-3 h-3 shrink-0 ${isRTL ? "ml-1.5" : "mr-1.5"}`} />
                  <span>{t("promotions.minOrder")}: {promotion.minOrderAmount.toLocaleString()} {isRTL ? "د.ج" : "DA"}</span>
                </div>
              )}
            </div>

            {/* Action Button */}
            <Button 
              size="sm" 
              className="w-full mt-2 bg-gradient-to-r from-yellow-400 to-orange-400 hover:from-yellow-500 hover:to-orange-500 text-gray-900 font-bold shadow-sm hover:shadow transition-all duration-300 text-xs sm:text-sm py-2 sm:py-2.5 h-auto"
            >
              <Gift className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${isRTL ? "ml-1.5" : "mr-1.5"}`} />
              <span>{promotion.scope === "ALL_PACKS" ? t("promotions.viewPacks") : t("promotions.viewProducts")}</span>
            </Button>
          </CardContent>
        </Card>
      </Link>
    </div>
  )
}

export default function PromotionalItems({ 
  className = "",
  searchTerm = "",
  itemsPerPage = 8
}: PromotionalItemsProps) {
  const { t, i18n } = useTranslation()
  const isRTL = i18n.language === "ar"
  
  const { items: promotions, loading } = useSelector((state: RootState) => state.promotions)
  const { items: products } = useSelector((state: RootState) => state.products)
  const { items: packs } = useSelector((state: RootState) => state.packs)
  
  const [currentPage, setCurrentPage] = useState(0)

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString(isRTL ? "ar-DZ" : "fr-FR")
  }

  const isExpired = (dateString: string) => {
    return new Date(dateString) < new Date()
  }

  const isActive = (validFrom: string, validUntil: string) => {
    const now = new Date()
    const startDate = new Date(validFrom)
    const endDate = new Date(validUntil)
    return now >= startDate && now <= endDate
  }

  // Filter only active promotions
  const activePromotions = promotions.filter(promotion => {
    return promotion.isActive && 
        !isExpired(promotion.validUntil) &&
        isActive(promotion.validFrom, promotion.validUntil)
  })

  // Get product or pack images for each promotion based on scope
  const getPromotionImages = (promotion: typeof activePromotions[0]) => {
    const images: string[] = []
    
    // Add promotion image if exists and is not placeholder.svg
    if (promotion.image && promotion.image !== "/placeholder.svg" && !promotion.image.includes("placeholder.svg")) {
      images.push(promotion.image)
    }
    
    // Get pack images for ALL_PACKS scope
    if (promotion.scope === "ALL_PACKS") {
      // Get first 5 pack images
      packs.slice(0, 5).forEach(pack => {
        if (pack.image) images.push(pack.image)
        // Also get images from pack products
        if (pack.products && pack.products.length > 0) {
          pack.products.slice(0, 2).forEach(productIdOrName => {
            const product = products.find(p => p.id === productIdOrName || p.name === productIdOrName)
            if (product) {
              if (product.image) images.push(product.image)
              if (product.images && product.images.length > 0) {
                images.push(...product.images.slice(0, 1))
              }
            }
          })
        }
      })
    } else if (promotion.scope === "ALL_PRODUCTS") {
      // Get first 5 product images
      products.slice(0, 5).forEach(product => {
        if (product.image) images.push(product.image)
        if (product.images && product.images.length > 0) {
          images.push(...product.images.slice(0, 2))
        }
      })
    } else if (promotion.scope === "SPECIFIC_PRODUCTS" && promotion.applicableProducts) {
      promotion.applicableProducts.forEach(applicableProduct => {
        const product = products.find(p => p.id === applicableProduct.id.toString())
        if (product) {
          if (product.image) images.push(product.image)
          if (product.images && product.images.length > 0) {
            images.push(...product.images)
          }
        }
      })
    } else if (promotion.scope === "SPECIFIC_CATEGORIES" && promotion.applicableCategories) {
      promotion.applicableCategories.forEach(category => {
        const categoryProducts = products.filter(p => p.category === category.name)
        categoryProducts.slice(0, 3).forEach(product => {
          if (product.image) images.push(product.image)
        })
      })
    }
    
    // Remove duplicates, filter out placeholder.svg and empty values, then return
    return Array.from(new Set(images)).filter((img: string) => 
      img && img !== "/placeholder.svg" && !img.includes("placeholder.svg")
    )
  }

  // Create promotion cards from active promotions only (for both products and packs)
  const promotionCards = activePromotions.map(promotion => {
    const productImages = getPromotionImages(promotion)
    // Filter out placeholder.svg from images
    const filteredImages = productImages.filter((img: string) => 
      img && img !== "/placeholder.svg" && !img.includes("placeholder.svg")
    )
    // Only include promotion.image if it's not placeholder.svg
    const validPromotionImage = promotion.image && 
      promotion.image !== "/placeholder.svg" && 
      !promotion.image.includes("placeholder.svg") 
      ? [promotion.image] 
      : []
    
    // Combine and deduplicate images, filtering out placeholder.svg
    const allImages = [...new Set([...validPromotionImage, ...filteredImages])].filter((img: string) => 
      img && img !== "/placeholder.svg" && !img.includes("placeholder.svg")
    )
    
    return {
      ...promotion,
      type: 'promotion' as const,
      name: promotion.title,
      description: promotion.description,
      price: 0,
      image: promotion.image && promotion.image !== "/placeholder.svg" && !promotion.image.includes("placeholder.svg") 
        ? promotion.image 
        : undefined,
      productImages: allImages
    }
  })

  // Note: Data fetching is handled by the parent page component
  // No need to fetch here to avoid duplicate API calls

  // Filter by search term
  const filteredItems = searchTerm ? promotionCards.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.description.toLowerCase().includes(searchTerm.toLowerCase())
  ) : promotionCards

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(0)
  }, [searchTerm])

  // Pagination logic
  const totalPages = Math.ceil(filteredItems.length / itemsPerPage)
  const startIndex = currentPage * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedItems = filteredItems.slice(startIndex, endIndex)

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Show loading state only when loading and we have no promotions yet
  // Don't show spinner if we already have promotions (even if loading for refresh)
  if (loading && promotions.length === 0) {
    return (
      <div className={`flex items-center justify-center py-20 ${className}`}>
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (promotionCards.length === 0) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className={`flex flex-col items-center justify-center py-10 sm:py-16 px-4 ${className}`}
      >
        <div className="bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-200 rounded-2xl sm:rounded-3xl p-6 sm:p-10 md:p-12 max-w-2xl w-full mx-auto shadow-md text-center">
          <div className="text-yellow-500 mb-4 sm:mb-6">
            <Gift className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 mx-auto" />
          </div>
          <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-3 sm:mb-4">
            {promotions.length === 0 ? t("promotions.noPromotionsActive") : t("promotions.noPromotionalItems")}
          </h3>
          <p className="text-sm sm:text-base md:text-lg text-gray-700 max-w-xl mx-auto mb-6">
            {promotions.length === 0 
              ? t("promotions.preparingNewPromotions")
              : t("promotions.noPromotionalItemsDesc")
            }
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-stretch sm:items-center">
            <Button 
              asChild
              className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-semibold shadow-md text-sm sm:text-base py-2.5"
            >
              <Link href="/produits" className="flex items-center justify-center gap-2">
                <ShoppingBag className="w-4 h-4 shrink-0" />
                <span>{t("promotions.viewProducts")}</span>
              </Link>
            </Button>
            <Button 
              asChild
              variant="outline"
              className="border-2 border-yellow-400 text-gray-900 hover:bg-yellow-50 font-semibold shadow-md text-sm sm:text-base py-2.5"
            >
              <Link href="/packs" className="flex items-center justify-center gap-2">
                <Package className="w-4 h-4 shrink-0" />
                <span>{t("promotions.viewPacks")}</span>
              </Link>
            </Button>
          </div>
        </div>
      </motion.div>
    )
  }

  return (
    <div className={`${className}`}>
      {/* Items Grid or Filtered Empty State */}
      <div className="mb-8">
        {filteredItems.length === 0 && searchTerm ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center py-10 sm:py-16 px-4"
          >
            <div className="bg-white border-2 border-gray-200 rounded-2xl p-6 sm:p-10 max-w-lg w-full mx-auto shadow-md">
              <div className="text-gray-300 mb-4">
                <Search className="w-16 h-16 sm:w-20 sm:h-20 mx-auto" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2 sm:mb-3">
                {t("common.noResults", "Aucun résultat trouvé")}
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 mb-6">
                {isRTL 
                  ? `لا توجد عروض تطابق بحثك "${searchTerm}". جرب كلمات رئيسية أخرى أو استعرض جميع منتجاتنا.`
                  : `Aucune promotion ne correspond à votre recherche "${searchTerm}". Essayez avec d'autres mots-clés ou consultez toutes nos offres.`
                }
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center items-stretch sm:items-center">
                <Button 
                  asChild
                  className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-semibold text-xs sm:text-sm"
                >
                  <Link href="/produits" className="flex items-center justify-center gap-2">
                    <ShoppingBag className="w-4 h-4 shrink-0" />
                    <span>{t("promotions.viewProducts")}</span>
                  </Link>
                </Button>
                <Button 
                  asChild
                  variant="outline"
                  className="border-2 border-gray-300 hover:bg-gray-50 text-xs sm:text-sm"
                >
                  <Link href="/packs" className="flex items-center justify-center gap-2">
                    <Package className="w-4 h-4 shrink-0" />
                    <span>{t("promotions.viewPacks")}</span>
                  </Link>
                </Button>
              </div>
            </div>
          </motion.div>
        ) : filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {paginatedItems.map((item, index) => {
              return <PromotionCard key={`promotion-${item.id}`} promotion={item} index={index} t={t} formatDate={formatDate} isRTL={isRTL} />
            })}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center py-10 sm:py-16 px-4"
          >
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 border-2 border-gray-200 rounded-2xl p-6 sm:p-10 max-w-lg w-full mx-auto shadow-md">
              <div className="text-gray-300 mb-4">
                <Gift className="w-16 h-16 sm:w-20 sm:h-20 mx-auto" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2 sm:mb-3">
                {t("promotions.noPromotionsActive")}
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 mb-6">
                {t("promotions.preparingNewPromotions")}
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center items-stretch sm:items-center">
                <Button 
                  asChild
                  className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-semibold text-xs sm:text-sm"
                >
                  <Link href="/produits" className="flex items-center justify-center gap-2">
                    <ShoppingBag className="w-4 h-4 shrink-0" />
                    <span>{t("promotions.viewProducts")}</span>
                  </Link>
                </Button>
                <Button 
                  asChild
                  variant="outline"
                  className="border-2 border-gray-300 hover:bg-gray-50 text-xs sm:text-sm"
                >
                  <Link href="/packs" className="flex items-center justify-center gap-2">
                    <Package className="w-4 h-4 shrink-0" />
                    <span>{t("promotions.viewPacks")}</span>
                  </Link>
                </Button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Pagination Controls */}
        {filteredItems.length > 0 && totalPages > 1 && (
          <div className="flex items-center justify-center gap-1.5 sm:gap-2 mt-6 sm:mt-8 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 0}
              className="h-8 w-8 sm:h-9 sm:w-9 p-0 disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className={`w-4 h-4 ${isRTL ? "rotate-180" : ""}`} />
            </Button>

            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i).map((page) => {
                // Show first page, last page, current page, and pages around current
                if (
                  page === 0 ||
                  page === totalPages - 1 ||
                  (page >= currentPage - 1 && page <= currentPage + 1)
                ) {
                  return (
                    <Button
                      key={page}
                      variant={currentPage === page ? "default" : "outline"}
                      size="sm"
                      onClick={() => handlePageChange(page)}
                      className={`h-8 min-w-[2rem] sm:h-9 sm:min-w-[2.25rem] px-2 text-xs sm:text-sm ${currentPage === page ? "bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold" : ""}`}
                    >
                      {page + 1}
                    </Button>
                  )
                } else if (page === currentPage - 2 || page === currentPage + 2) {
                  return <span key={page} className="px-1 text-xs text-gray-400">...</span>
                }
                return null
              })}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages - 1}
              className="h-8 w-8 sm:h-9 sm:w-9 p-0 disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className={`w-4 h-4 ${isRTL ? "rotate-180" : ""}`} />
            </Button>
          </div>
        )}

        {/* Results info */}
        {filteredItems.length > 0 && (
          <div className="text-center mt-3 sm:mt-4 text-xs sm:text-sm text-gray-500">
            {filteredItems.length === 1 
              ? t("common.showingItemsSingle", { total: filteredItems.length })
              : t("common.showingItems", { 
                  start: startIndex + 1, 
                  end: Math.min(endIndex, filteredItems.length), 
                  total: filteredItems.length 
                })
            }
          </div>
        )}
      </div>
    </div>
  )
}
