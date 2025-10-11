"use client";

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux"
import { motion } from "framer-motion"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import type { RootState, AppDispatch } from "@/store/store"
import { fetchPromotions } from "@/store/slices/promotionsSlice"
import LoadingSpinner from "@/components/ui/LoadingSpinner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Search, Clock, Tag, Gift, Copy } from "lucide-react"
import { toast } from "@/hooks/use-toast"

export default function PromotionsPage() {
  const { t, i18n } = useTranslation()
  const isRTL = i18n.language === "ar"
  const dispatch = useDispatch<AppDispatch>()
  const { items: promotions, loading, error } = useSelector((state: RootState) => state.promotions)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    dispatch(fetchPromotions())
  }, [dispatch])

  const filteredPromotions = promotions.filter(
    (promotion) =>
      promotion.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      promotion.description.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString(isRTL ? "ar-DZ" : "fr-FR")
  }

  const isExpired = (dateString: string) => {
    return new Date(dateString) < new Date()
  }

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code)
    toast({
      title: t("promotions.codeCopied"),
      description: t("promotions.codeMessage", { code }),
    })
  }

  // Empty state component
  const EmptyState = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="text-center py-16"
    >
      <div className="text-gray-400 mb-6">
        <Gift className="w-20 h-20 mx-auto" />
      </div>
      <h3 className="text-2xl font-semibold text-gray-900 mb-3">{t("common.noPromotionsFound")}</h3>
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
        {t("common.errorLoadingPromotions")}: {error}
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50" dir={isRTL ? "rtl" : "ltr"}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">{t("common.promotions")}</h1>
          <p className="text-xl text-gray-600">{t("promotions.subtitle")}</p>
        </motion.div>

        {/* Search */}
        <div className="mb-8">
          <div className="relative max-w-md">
            <Search
              className={`absolute top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 ${isRTL ? "right-3" : "left-3"}`}
            />
            <Input
              type="search"
              placeholder={t("common.searchPromotions")}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={isRTL ? "pr-10" : "pl-10"}
            />
          </div>
        </div>

        {/* Promotions Grid or Empty State */}
        {filteredPromotions.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredPromotions.map((promotion, index) => (
              <motion.div
                key={promotion.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
              >
                <div className="relative overflow-hidden h-48">
                  <img
                    src={promotion.image || "/placeholder.svg"}
                    alt={promotion.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute top-4 left-4 flex flex-col gap-2">
                    {promotion.type === "PERCENTAGE" && (
                      <Badge className="bg-red-500 text-white font-bold text-lg px-3 py-1">
                        -{promotion.discount}%
                      </Badge>
                    )}
                    {promotion.type === "SHIPPING" && (
                      <Badge className="bg-green-500 text-white font-bold px-3 py-1">{t("common.freeShipping")}</Badge>
                    )}
                    {promotion.type === "FIXED" && (
                      <Badge className="bg-blue-500 text-white font-bold px-3 py-1">-{promotion.discount}DA</Badge>
                    )}
                    {/* Scope badge */}
                    <Badge className="bg-purple-500 text-white font-bold px-3 py-1 text-xs">
                      {promotion.scope === "ALL_PRODUCTS" && t("promotions.scope.allProducts")}
                      {promotion.scope === "SPECIFIC_CATEGORIES" && t("promotions.scope.specificCategories")}
                      {promotion.scope === "ALL_PACKS" && t("promotions.scope.allPacks")}
                      {promotion.scope === "SPECIFIC_PRODUCTS" && t("promotions.scope.specificProducts")}
                    </Badge>
                  </div>
                  {isExpired(promotion.validUntil) && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <Badge variant="destructive" className="text-lg px-4 py-2">
                        {t("promotions.expired")}
                      </Badge>
                    </div>
                  )}
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{promotion.title}</h3>
                  <p className="text-gray-600 mb-4 line-clamp-2">{promotion.description}</p>

                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center text-gray-500">
                      <Clock className="w-4 h-4 mr-2" />
                      <span className="text-sm">
                        {t("promotions.validUntil")} {formatDate(promotion.validUntil)}
                      </span>
                    </div>
                  </div>

                  {promotion.code && (
                    <div className="bg-gray-100 rounded-lg p-3 mb-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <Tag className="w-4 h-4 mr-2 text-gray-600" />
                          <span className="text-sm text-gray-600">{t("promotions.code")}:</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <code className="bg-white px-2 py-1 rounded text-sm font-mono font-bold">
                            {promotion.code}
                          </code>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => copyCode(promotion.code!)}
                            className="h-6 w-6 p-0"
                          >
                            <Copy className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  {promotion.minOrderAmount && (
                    <div className="text-xs text-gray-500 mb-4">
                      {t("promotions.minOrder")}: {promotion.minOrderAmount.toLocaleString()}{t("common.currency")}
                    </div>
                  )}

                  {/* Scope information */}
                  <div className="mb-4">
                    <div className="text-xs text-gray-500 mb-2">
                      {t("promotions.appliesTo")}:
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {promotion.scope === "ALL_PRODUCTS" && (
                        <Badge variant="outline" className="text-xs">
                          {t("promotions.scope.allProducts")}
                        </Badge>
                      )}
                      {promotion.scope === "ALL_PACKS" && (
                        <Badge variant="outline" className="text-xs">
                          {t("promotions.scope.allPacks")}
                        </Badge>
                      )}
                      {promotion.scope === "SPECIFIC_CATEGORIES" && promotion.applicableCategories && promotion.applicableCategories.length > 0 && (
                        <>
                          <Badge variant="outline" className="text-xs">
                            {t("promotions.scope.specificCategories")}
                          </Badge>
                          {promotion.applicableCategories.map((category, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {category.name}
                            </Badge>
                          ))}
                        </>
                      )}
                      {promotion.scope === "SPECIFIC_PRODUCTS" && promotion.applicableProducts && promotion.applicableProducts.length > 0 && (
                        <>
                          <Badge variant="outline" className="text-xs">
                            {t("promotions.scope.specificProducts")}
                          </Badge>
                          {promotion.applicableProducts.slice(0, 3).map((product, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {product.name}
                            </Badge>
                          ))}
                          {promotion.applicableProducts.length > 3 && (
                            <Badge variant="secondary" className="text-xs">
                              +{promotion.applicableProducts.length - 3} {t("promotions.more")}
                            </Badge>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button asChild className="flex-1" disabled={isExpired(promotion.validUntil)}>
                      <Link href="/produits">
                        <Gift className="w-4 h-4 mr-2" />
                        {t("promotions.getOffer")}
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
