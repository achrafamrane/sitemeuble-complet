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
import { ShoppingBag, Package, Tag, Clock, Gift, ChevronLeft, ChevronRight, Search } from "lucide-react"
import LoadingSpinner from "@/components/ui/LoadingSpinner"

interface PromotionalItemsProps {
  className?: string
  searchTerm?: string
  itemsPerPage?: number
}

export default function PromotionalItems({ 
  className = "",
  searchTerm = "",
  itemsPerPage = 8
}: PromotionalItemsProps) {
  const { t, i18n } = useTranslation()
  const isRTL = i18n.language === "ar"
  
  const { items: promotions, loading } = useSelector((state: RootState) => state.promotions)
  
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

  // Create promotion cards from active promotions only (for both products and packs)
  const promotionCards = activePromotions.map(promotion => ({
    ...promotion,
    type: 'promotion' as const,
    name: promotion.title,
    description: promotion.description,
    price: 0, // Promotions don't have prices
    image: promotion.image
  }))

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
              const promotion = item
              const isPromotionExpired = new Date(promotion.validUntil) < new Date()
              const isPromotionActive = !isPromotionExpired && 
                new Date() >= new Date(promotion.validFrom) && 
                new Date() <= new Date(promotion.validUntil)

              return (
                <motion.div
                  key={`promotion-${item.id}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  whileHover={{ y: -5 }}
                >
                  <Link href={promotion.scope === "ALL_PACKS" ? "/packs" : "/produits"}>
                    <Card className="group cursor-pointer overflow-hidden border-0 shadow-md hover:shadow-xl transition-all duration-300 h-full">
                      <div className="relative overflow-hidden bg-gradient-to-br from-yellow-50 to-orange-50">
                        {/* Discount Badge - Top Left */}
                        {promotion.type === "PERCENTAGE" && (
                          <Badge className="absolute top-2 left-2 z-10 bg-red-500 hover:bg-red-600 text-white">
                            -{promotion.discount}%
                          </Badge>
                        )}
                        {promotion.type === "FIXED" && (
                          <Badge className="absolute top-2 left-2 z-10 bg-blue-500 hover:bg-blue-600 text-white">
                            -{promotion.discount}DA
                          </Badge>
                        )}
                        {promotion.type === "SHIPPING" && (
                          <Badge className="absolute top-2 left-2 z-10 bg-green-500 hover:bg-green-600 text-white">
                            {t("common.freeShipping")}
                          </Badge>
                        )}

                        {/* Status Badge - Top Right */}
                        <div className="absolute top-2 right-2 z-10">
                          {isPromotionExpired ? (
                            <Badge variant="secondary" className="bg-gray-500 text-white">
                              {t("promotions.expired")}
                            </Badge>
                          ) : isPromotionActive ? (
                            <Badge className="bg-green-500 text-white">
                              {t("promotions.active")}
                            </Badge>
                          ) : (
                            <Badge variant="secondary">
                              {t("promotions.comingSoon")}
                            </Badge>
                          )}
                        </div>

                        {/* Promotion Image */}
                        <div className="relative aspect-square overflow-hidden">
                          <Image
                            src={item.image || "/placeholder.svg"}
                            alt={item.name}
                            fill
                            className="object-cover transition-transform duration-500 ease-in-out group-hover:scale-110"
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        </div>
                      </div>

                      <CardContent className="p-3">
                        {/* Promotion Title */}
                        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-yellow-600 transition-colors duration-200">
                          {item.name}
                        </h3>

                        {/* Description */}
                        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                          {item.description}
                        </p>

                        {/* Promotion Details */}
                        <div className="space-y-2 mb-4">
                          <div className="flex items-center text-xs text-gray-500">
                            <Clock className="w-3 h-3 mr-1" />
                            <span>{t("promotions.validUntil")} {formatDate(promotion.validUntil)}</span>
                          </div>
                          {promotion.minOrderAmount && (
                            <div className="flex items-center text-xs text-yellow-600 font-medium">
                              <Tag className="w-3 h-3 mr-1" />
                              <span>{t("promotions.minOrder")}: {promotion.minOrderAmount.toLocaleString()}DA</span>
                            </div>
                          )}
                        </div>

                        {/* Action Button */}
                        <Button 
                          size="sm" 
                          className="w-full bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-semibold shadow-sm"
                        >
                          <Gift className="w-4 h-4 mr-1" />
                          {promotion.scope === "ALL_PACKS" ? t("promotions.viewPacks") : t("promotions.viewProducts")}
                      </Button>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            )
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
