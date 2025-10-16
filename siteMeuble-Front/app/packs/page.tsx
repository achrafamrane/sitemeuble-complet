"use client"

import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { motion } from "framer-motion"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import type { RootState, AppDispatch } from "@/store/store"
import { fetchPacks } from "@/store/slices/packsSlice"
import LoadingSpinner from "@/components/ui/LoadingSpinner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Search, Package, Star, ShoppingCart, Eye } from "lucide-react"
import DeliveryCompanyDisplay from "@/components/ui/DeliveryCompanyDisplay"
import { PACKS_COLORS, PACKS_TW_CLASSES } from "@/lib/packsColors"

export default function PacksPage() {
  const { t, i18n } = useTranslation()
  const isRTL = i18n.language === "ar"
  const dispatch = useDispatch<AppDispatch>()
  const { items: packs, loading, error } = useSelector((state: RootState) => state.packs)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    dispatch(fetchPacks())
  }, [dispatch])

  const filteredPacks = packs.filter(
    (pack) =>
      pack.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pack.description.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  // Empty state component
  const EmptyState = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="text-center py-16"
    >
      <div className="text-gray-400 mb-6">
        <Package className="w-20 h-20 mx-auto" />
      </div>
      <h3 className="text-2xl font-semibold text-gray-900 mb-3">{t("common.noPacksFound")}</h3>
      <p className="text-gray-600 mb-6 max-w-md mx-auto">{t("common.tryDifferentFilters")}</p>
    </motion.div>
  )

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
        {t("common.errorLoadingPacks")}: {error}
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
                  <img
                    src={pack.image || "/placeholder.svg"}
                    alt={pack.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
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
      </div>
    </div>
  )
}
