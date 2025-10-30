"use client"

import { useEffect, useState, useCallback } from "react"
import { useDispatch, useSelector } from "react-redux"
import { motion } from "framer-motion"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import type { RootState, AppDispatch } from "@/store/store"
import { fetchPacks } from "@/store/slices/packsSlice"
import type { Product } from "@/store/slices/productsSlice"
import { fetchProducts } from "@/store/slices/productsSlice"
import LoadingSpinner from "@/components/ui/LoadingSpinner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Search, Package, Star, ShoppingCart, Eye } from "lucide-react"
import DeliveryCompanyDisplay from "@/components/ui/DeliveryCompanyDisplay"
import { PACKS_COLORS, PACKS_TW_CLASSES } from "@/lib/packsColors"
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll"
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel"
import type { CarouselApi } from "@/components/ui/carousel"

export default function PacksPage() {
  const { t, i18n } = useTranslation()
  const isRTL = i18n.language === "ar"
  const dispatch = useDispatch<AppDispatch>()
  const { items: packs, loading, error, hasMore, currentPage } = useSelector((state: RootState) => state.packs)
  const allProducts = useSelector((state: RootState) => state.products.items)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    dispatch(fetchPacks({ page: 0, size: 10, reset: true }))
  }, [dispatch])

  // Fetch products to display their images in pack cards
  useEffect(() => {
    if (allProducts.length === 0) {
      dispatch(fetchProducts({ page: 0, size: 1000, reset: true }))
    }
  }, [dispatch, allProducts.length])

  const handleLoadMore = useCallback(() => {
    // Avoid duplicate loads while loading
    if (loading) return
    dispatch(fetchPacks({ page: currentPage + 1, size: 10, reset: false }))
  }, [dispatch, currentPage, loading])

  const { loadingRef } = useInfiniteScroll({
    hasMore,
    loading,
    onLoadMore: handleLoadMore,
    threshold: 300,
  })

  const filteredPacks = packs.filter(
    (pack) =>
      pack.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pack.description.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  function PackImageCarousel({ imageUrls }: { imageUrls: string[] }) {
    const [api, setApi] = useState<CarouselApi | null>(null)

    useEffect(() => {
      if (!api || imageUrls.length <= 1) return
      const interval = setInterval(() => {
        api.scrollNext()
      }, 2500)
      return () => clearInterval(interval)
    }, [api, imageUrls.length])

    if (imageUrls.length <= 1) {
      const url = imageUrls[0] || "/placeholder.svg"
      return (
        <img
          src={url}
          alt="pack image"
          className="w-full h-full object-cover"
          loading="lazy"
        />
      )
    }

    return (
      <Carousel className="w-full h-full" opts={{ loop: true }} setApi={setApi}>
        <CarouselContent>
          {imageUrls.map((url, idx) => (
            <CarouselItem key={`${url}-${idx}`}>
              <img
                src={url || "/placeholder.svg"}
                alt={`pack image ${idx + 1}`}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    )
  }

  const EmptyState = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="text-center py-16"
    >
      <div className="bg-gradient-to-br from-purple-50 to-blue-50 border-2 border-purple-200 rounded-3xl p-12 max-w-2xl mx-auto shadow-lg">
        <div className="text-purple-400 mb-6">
          <Package className="w-24 h-24 mx-auto" />
        </div>
        <h3 className="text-3xl font-bold text-gray-900 mb-4">
          {searchTerm ? "Aucun pack trouvé" : "Aucun pack disponible"}
        </h3>
        <p className="text-lg text-gray-700 mb-6 max-w-xl mx-auto">
          {searchTerm 
            ? `Aucun pack ne correspond à votre recherche "${searchTerm}". Essayez avec d'autres mots-clés.`
            : "Nous préparons de nouveaux packs exceptionnels pour vous. Revenez bientôt pour découvrir nos offres !"
          }
        </p>
        <div className="flex gap-4 justify-center">
          {searchTerm ? (
            <Button 
              onClick={() => setSearchTerm("")}
              className="bg-purple-500 hover:bg-purple-600 text-white font-semibold shadow-md"
            >
              Effacer la recherche
            </Button>
          ) : (
            <Button 
              asChild
              className="bg-purple-500 hover:bg-purple-600 text-white font-semibold shadow-md"
            >
              <Link href="/produits">
                <ShoppingCart className="w-4 h-4 mr-2" />
                Voir nos produits
              </Link>
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  )

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  const isEmptyState = error && (
    error.includes("404") || 
    error.includes("No packs") || 
    packs.length === 0
  )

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
              <Package className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-2xl font-semibold text-red-900 mb-3">
              Erreur de connexion
            </h3>
            <p className="text-red-700 mb-4">
              Impossible de charger les packs. Veuillez vérifier votre connexion internet.
            </p>
            <Button 
              onClick={() => window.location.reload()} 
              className="bg-red-500 hover:bg-red-600 text-white"
            >
              Réessayer
            </Button>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className={`min-h-screen ${PACKS_TW_CLASSES.bgPage}`} dir={isRTL ? "rtl" : "ltr"}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <h1 className={`text-3xl lg:text-4xl font-bold ${PACKS_TW_CLASSES.textHeading} mb-4`}>{t("common.packs")}</h1>
          <p className={`text-xl ${PACKS_TW_CLASSES.textMuted}`}>{t("packs.subtitle")}</p>
        </motion.div>

        {/* Search */}
        <div className="mb-8">
          <div className="relative max-w-md">
            <Search
              className={`absolute top-1/2 transform -translate-y-1/2 ${PACKS_TW_CLASSES.textMuted} w-5 h-5 ${isRTL ? "right-3" : "left-3"}`}
            />
            <Input
              type="search"
              placeholder={t("common.searchPacks")}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`${PACKS_TW_CLASSES.borderNeutral} ${isRTL ? "pr-10" : "pl-10"}`}
            />
          </div>
        </div>

        {/* Packs Grid or Empty State */}
        {filteredPacks.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {filteredPacks.map((pack, index) => (
              <motion.div
                key={pack.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className={`${PACKS_TW_CLASSES.bgCard} rounded-2xl ${PACKS_TW_CLASSES.shadowCard} overflow-hidden hover:${PACKS_TW_CLASSES.shadowCardHover} transition-all duration-300`}
              >
                <div className="relative overflow-hidden h-64">
                  {(() => {
                    const productImages = (pack.products || [])
                      .flatMap((productNameOrId) => {
                        // Try to find by ID first, then by name (backend sends product names)
                        const product = (allProducts as Product[]).find(
                          (pr) => pr.id === productNameOrId || pr.name === productNameOrId
                        )
                        if (!product) return [] as string[]
                        const images = Array.isArray(product.images) && product.images.length > 0 ? product.images : []
                        const fallback = product.image ? [product.image] : []
                        return [...images, ...fallback]
                      })
                      .filter((url): url is string => Boolean(url))

                    const imagesToShow = productImages.length > 0 ? productImages : [pack.image || "/placeholder.svg"]

                    return (
                      <PackImageCarousel imageUrls={imagesToShow} />
                    )
                  })()}
                  <div className="absolute top-4 left-4">
                    <Badge className={`${PACKS_TW_CLASSES.badgeSavings} font-bold text-lg px-3 py-1`}>
                      {t("common.youSave")} {pack.savings.toLocaleString(isRTL ? "ar-DZ" : "fr-FR")} DA
                    </Badge>
                  </div>
                  {!pack.isAvailable && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <Badge variant="destructive" className={`${PACKS_TW_CLASSES.badgeUnavailable} text-lg px-4 py-2`}>
                        Non disponible
                      </Badge>
                    </div>
                  )}
                </div>

                <div className="p-6">
                  <h3 className={`text-2xl font-bold ${PACKS_TW_CLASSES.textHeading} mb-3`}>{pack.name}</h3>
                  <p className={`${PACKS_TW_CLASSES.textNeutral} mb-4 line-clamp-2`}>{pack.description}</p>

                  {/* Features */}
                  <div className="mb-4">
                    <h4 className={`font-semibold ${PACKS_TW_CLASSES.textHeading} mb-2`}>{t("common.features")}:</h4>
                    <ul className="space-y-1">
                      {pack.features.map((feature, idx) => (
                        <li key={idx} className={`flex items-center text-sm ${PACKS_TW_CLASSES.textNeutral}`}>
                          <Star className={`w-4 h-4 mr-2 ${PACKS_TW_CLASSES.textPrimary} fill-current flex-shrink-0`} />
                          <span className="line-clamp-1">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Pricing */}
                  <div className="mb-6">
                    <div className="flex items-baseline gap-3 mb-2">
                      <span className={`${PACKS_TW_CLASSES.textMuted} line-through text-lg`}>
                        {pack.originalPrice.toLocaleString(isRTL ? "ar-DZ" : "fr-FR")} DA
                      </span>
                      <span className={`text-3xl font-extrabold ${PACKS_TW_CLASSES.textSecondary}`}>
                        {pack.packPrice.toLocaleString(isRTL ? "ar-DZ" : "fr-FR")} DA
                      </span>
                    </div>
                    <p className={`text-sm ${PACKS_TW_CLASSES.textSecondary} font-medium`}>
                      {t("common.youSave")} {pack.savings.toLocaleString(isRTL ? "ar-DZ" : "fr-FR")} DA (
                      {Math.round((pack.savings / pack.originalPrice) * 100)}%)
                    </p>
                  </div>

                  {/* Delivery Company */}
                  <div className="mb-4">
                    <DeliveryCompanyDisplay 
                      deliveryCompany={pack.deliveryCompany}
                      className="text-sm"
                    />
                  </div>

                  {/* Validity */}
                  {pack.validUntil && (
                    <div className={`text-xs ${PACKS_TW_CLASSES.textMuted} mb-4`}>
                      Offre valable jusqu'au {new Date(pack.validUntil).toLocaleDateString(isRTL ? "ar-DZ" : "fr-FR")}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-3">
                    <Button variant="order" asChild className={`${PACKS_TW_CLASSES.btnOrder} flex-1`} disabled={!pack.isAvailable}>
                      <Link href={`/commander?packId=${pack.id}&type=pack`}>
                        <ShoppingCart className="w-4 h-4 mr-2" />
                        {t("common.orderNow")}
                      </Link>
                    </Button>
                    <Button variant="outline" asChild className={PACKS_TW_CLASSES.btnSecondary}>
                      <Link href={`/packs/${pack.id}`}>
                        <Eye className="w-4 h-4 mr-2" />
                        {t("common.viewDetails")}
                      </Link>
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <EmptyState />
        )}

        {/* Infinite Scroll Sentinel / Manual Load More Fallback */}
        {filteredPacks.length > 0 && (
          <div className="mt-10 flex flex-col items-center">
            {loading && (
              <div className="py-6">
                <LoadingSpinner />
              </div>
            )}
            {!loading && hasMore && (
              <Button onClick={handleLoadMore} variant="outline">
                Charger plus
              </Button>
            )}
            {/* Sentinel for IntersectionObserver */}
            <div ref={loadingRef as any} className="h-1 w-full" />
          </div>
        )}
      </div>
    </div>
  )
}
