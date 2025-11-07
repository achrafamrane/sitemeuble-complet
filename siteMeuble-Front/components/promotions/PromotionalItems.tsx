"use client"

import { useState, useEffect } from "react"
import { useSelector } from "react-redux"
import { motion, AnimatePresence } from "framer-motion"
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
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const timeLeft = useCountdown(promotion.validUntil)
  // Filter out placeholder.svg and empty/null images
  const rawImages = promotion.productImages || (promotion.image ? [promotion.image] : [])
  const images = rawImages.filter((img: string) => img && img !== "/placeholder.svg" && !img.includes("placeholder.svg"))
  
  const isPromotionExpired = new Date(promotion.validUntil) < new Date()
  const isPromotionActive = !isPromotionExpired && 
    new Date() >= new Date(promotion.validFrom) && 
    new Date() <= new Date(promotion.validUntil)

  // Auto-slide images
  useEffect(() => {
    if (images.length <= 1) return
    
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % images.length)
    }, 4000) // Change image every 4 seconds

    return () => clearInterval(interval)
  }, [images.length])

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      whileHover={{ y: -8, scale: 1.02 }}
      className="h-full"
    >
      <Link href={promotion.scope === "ALL_PACKS" ? `/packs?promotionId=${promotion.id}` : `/produits?promotionId=${promotion.id}`}>
        <Card className="group cursor-pointer overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all duration-500 h-full flex flex-col bg-white">
          <div className="relative overflow-hidden bg-gradient-to-br from-yellow-50 via-orange-50 to-red-50">
            {/* Large Discount Badge - Top Left with Animation */}
            {promotion.type === "PERCENTAGE" && (
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: index * 0.1 + 0.2, type: "spring", stiffness: 200 }}
                className="absolute top-3 left-3 z-20"
              >
                <div className="relative">
                  <div className="absolute inset-0 bg-red-500 blur-lg opacity-50 animate-pulse" />
                  <Badge className="relative bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white text-lg font-bold px-4 py-2 shadow-xl border-2 border-white">
                    <Percent className="w-4 h-4 mr-1" />
                    -{promotion.discount}%
                  </Badge>
                </div>
              </motion.div>
            )}
            {promotion.type === "FIXED" && (
              <Badge className="absolute top-3 left-3 z-20 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white text-lg font-bold px-4 py-2 shadow-xl border-2 border-white">
                -{promotion.discount}DA
              </Badge>
            )}
            {promotion.type === "SHIPPING" && (
              <Badge className="absolute top-3 left-3 z-20 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white text-lg font-bold px-4 py-2 shadow-xl border-2 border-white">
                {t("common.freeShipping")}
              </Badge>
            )}

            {/* Status Badge - Top Right */}
            <div className="absolute top-3 right-3 z-20">
              {isPromotionExpired ? (
                <Badge variant="secondary" className="bg-gray-500 text-white">
                  {t("promotions.expired")}
                </Badge>
              ) : isPromotionActive ? (
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Badge className="bg-green-500 text-white">
                    {t("promotions.active")}
                  </Badge>
                </motion.div>
              ) : (
                <Badge variant="secondary">
                  {t("promotions.comingSoon")}
                </Badge>
              )}
            </div>

            {/* Image Slider */}
            <div className="relative aspect-square overflow-hidden">
              {images.length > 0 ? (
                <>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentImageIndex}
                      initial={{ opacity: 0, x: 100 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -100 }}
                      transition={{ duration: 0.5, ease: "easeInOut" }}
                      className="absolute inset-0"
                    >
                      <Image
                        src={images[currentImageIndex]}
                        alt={promotion.name}
                        fill
                        className="object-cover transition-transform duration-700 ease-in-out group-hover:scale-110"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                      />
                    </motion.div>
                  </AnimatePresence>
                  
                  {/* Image Indicators */}
                  {images.length > 1 && (
                    <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 z-10 flex gap-1.5">
                      {images.map((_img: string, idx: number) => (
                        <button
                          key={idx}
                          onClick={(e) => {
                            e.preventDefault()
                            setCurrentImageIndex(idx)
                          }}
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            idx === currentImageIndex
                              ? "w-6 bg-white"
                              : "w-1.5 bg-white/50 hover:bg-white/75"
                          }`}
                        />
                      ))}
                    </div>
                  )}

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </>
              ) : (
                /* Placeholder when no images available */
                <div className="absolute inset-0 bg-gradient-to-br from-yellow-100 via-orange-100 to-red-100 flex items-center justify-center">
                  <div className="text-center p-8">
                    <Gift className="w-16 h-16 mx-auto text-yellow-600 mb-4 opacity-50" />
                    <p className="text-sm text-gray-600 font-medium">{promotion.name}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Countdown Timer Overlay */}
            {!isPromotionExpired && isPromotionActive && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 + 0.3 }}
                className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3 z-10"
              >
                <div className="flex items-center justify-center gap-2 text-white">
                  <Clock className="w-4 h-4 animate-pulse" />
                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    {timeLeft.days > 0 && (
                      <motion.span
                        key={timeLeft.days}
                        initial={{ scale: 1.2 }}
                        animate={{ scale: 1 }}
                        className="bg-white/20 px-2 py-1 rounded backdrop-blur-sm"
                      >
                        {timeLeft.days}j
                      </motion.span>
                    )}
                    <motion.span
                      key={`${timeLeft.hours}-${timeLeft.minutes}-${timeLeft.seconds}`}
                      initial={{ scale: 1.2 }}
                      animate={{ scale: 1 }}
                      className="bg-white/20 px-2 py-1 rounded backdrop-blur-sm"
                    >
                      {String(timeLeft.hours).padStart(2, '0')}h
                    </motion.span>
                    <motion.span
                      key={`${timeLeft.minutes}-${timeLeft.seconds}`}
                      initial={{ scale: 1.2 }}
                      animate={{ scale: 1 }}
                      className="bg-white/20 px-2 py-1 rounded backdrop-blur-sm"
                    >
                      {String(timeLeft.minutes).padStart(2, '0')}m
                    </motion.span>
                    <motion.span
                      key={timeLeft.seconds}
                      initial={{ scale: 1.3 }}
                      animate={{ scale: 1 }}
                      className="bg-red-500/90 px-2 py-1 rounded backdrop-blur-sm font-bold"
                    >
                      {String(timeLeft.seconds).padStart(2, '0')}s
                    </motion.span>
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          <CardContent className="p-4 flex-1 flex flex-col">
            {/* Promotion Title */}
            <motion.h3
              whileHover={{ x: isRTL ? -2 : 2 }}
              className="text-lg font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-yellow-600 transition-colors duration-200"
            >
              {promotion.name}
            </motion.h3>

            {/* Description */}
            <p className="text-sm text-gray-600 mb-3 line-clamp-2 flex-1">
              {promotion.description}
            </p>

            {/* Promotion Details */}
            <div className="space-y-2 mb-4">
              {promotion.minOrderAmount && (
                <div className="flex items-center text-xs text-yellow-600 font-medium bg-yellow-50 px-2 py-1 rounded">
                  <Tag className="w-3 h-3 mr-1" />
                  <span>{t("promotions.minOrder")}: {promotion.minOrderAmount.toLocaleString()}DA</span>
                </div>
              )}
            </div>

            {/* Action Button */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button 
                size="sm" 
                className="w-full bg-gradient-to-r from-yellow-400 to-orange-400 hover:from-yellow-500 hover:to-orange-500 text-gray-900 font-bold shadow-md hover:shadow-lg transition-all duration-300"
              >
                <Gift className="w-4 h-4 mr-2" />
                {promotion.scope === "ALL_PACKS" ? t("promotions.viewPacks") : t("promotions.viewProducts")}
              </Button>
            </motion.div>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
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
        transition={{ duration: 0.6 }}
        className={`flex flex-col items-center justify-center py-20 ${className}`}
      >
        <div className="bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-200 rounded-3xl p-12 max-w-2xl mx-auto shadow-lg">
          <div className="text-yellow-400 mb-6">
            <Gift className="w-24 h-24 mx-auto" />
          </div>
          <h3 className="text-3xl font-bold text-gray-900 mb-4 text-center">
            {promotions.length === 0 ? "Aucune promotion en cours" : t("promotions.noPromotionalItems")}
          </h3>
          <p className="text-lg text-gray-700 text-center max-w-xl mx-auto mb-6">
            {promotions.length === 0 
              ? "Nous préparons de nouvelles offres exceptionnelles pour vous. Revenez bientôt pour découvrir nos promotions !"
              : t("promotions.noPromotionalItemsDesc")
            }
          </p>
          <div className="flex gap-4 justify-center">
            <Button 
              asChild
              className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-semibold shadow-md"
            >
              <Link href="/produits">
                <ShoppingBag className="w-4 h-4 mr-2" />
                Voir tous les produits
              </Link>
            </Button>
            <Button 
              asChild
              variant="outline"
              className="border-2 border-yellow-400 text-gray-900 hover:bg-yellow-50 font-semibold shadow-md"
            >
              <Link href="/packs">
                <Package className="w-4 h-4 mr-2" />
                Découvrir nos packs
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
            transition={{ duration: 0.6 }}
            className="text-center py-16"
          >
            <div className="bg-white border-2 border-gray-200 rounded-2xl p-10 max-w-lg mx-auto shadow-md">
              <div className="text-gray-300 mb-4">
                <Search className="w-20 h-20 mx-auto" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                Aucun résultat trouvé
              </h3>
              <p className="text-gray-600 mb-6">
                Aucune promotion ne correspond à votre recherche "<span className="font-semibold">{searchTerm}</span>". Essayez avec d'autres mots-clés ou consultez toutes nos offres.
              </p>
              <div className="flex gap-3 justify-center">
                <Button 
                  asChild
                  className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-semibold"
                >
                  <Link href="/produits">
                    <ShoppingBag className="w-4 h-4 mr-2" />
                    Voir les produits
                  </Link>
                </Button>
                <Button 
                  asChild
                  variant="outline"
                  className="border-2 border-gray-300 hover:bg-gray-50"
                >
                  <Link href="/packs">
                    <Package className="w-4 h-4 mr-2" />
                    Voir les packs
                  </Link>
                </Button>
              </div>
            </div>
          </motion.div>
        ) : filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {paginatedItems.map((item, index) => {
              return <PromotionCard key={`promotion-${item.id}`} promotion={item} index={index} t={t} formatDate={formatDate} isRTL={isRTL} />
          })}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center py-16"
          >
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 border-2 border-gray-200 rounded-2xl p-10 max-w-lg mx-auto shadow-md">
              <div className="text-gray-300 mb-4">
                  <Gift className="w-20 h-20 mx-auto" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                Aucune promotion active
              </h3>
              <p className="text-gray-600 mb-6">
                Aucune promotion n'est actuellement active. Revenez bientôt pour de nouvelles offres !
              </p>
              <div className="flex gap-3 justify-center">
                <Button 
                  asChild
                  className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-semibold"
                >
                  <Link href="/produits">
                    <ShoppingBag className="w-4 h-4 mr-2" />
                    Tous les produits
                  </Link>
                </Button>
                <Button 
                  asChild
                  variant="outline"
                  className="border-2 border-gray-300 hover:bg-gray-50"
                >
                  <Link href="/packs">
                    <Package className="w-4 h-4 mr-2" />
                    Tous les packs
                  </Link>
                </Button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Pagination Controls */}
        {filteredItems.length > 0 && totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-8">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 0}
              className="disabled:opacity-50"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>

            <div className="flex gap-1">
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
                      className={currentPage === page ? "bg-yellow-400 hover:bg-yellow-500 text-gray-900" : ""}
                    >
                      {page + 1}
                    </Button>
                  )
                } else if (page === currentPage - 2 || page === currentPage + 2) {
                  return <span key={page} className="px-2">...</span>
                }
                return null
              })}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages - 1}
              className="disabled:opacity-50"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}

        {/* Results info */}
        {filteredItems.length > 0 && (
          <div className="text-center mt-4 text-sm text-gray-600">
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
