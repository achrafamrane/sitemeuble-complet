"use client";

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux"
import { motion } from "framer-motion"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import type { RootState, AppDispatch } from "@/store/store"
import { fetchPromotions, fetchPromotionsByScope } from "@/store/slices/promotionsSlice"
import { fetchProducts } from "@/store/slices/productsSlice"
import { fetchPacks } from "@/store/slices/packsSlice"
import LoadingSpinner from "@/components/ui/LoadingSpinner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Search, Gift } from "lucide-react"
import PromotionalItems from "@/components/promotions/PromotionalItems"

export default function PromotionsPage() {
  const { t, i18n } = useTranslation()
  const isRTL = i18n.language === "ar"
  const dispatch = useDispatch<AppDispatch>()
  const { items: promotions, loading, error } = useSelector((state: RootState) => state.promotions)
  
  const { items: products } = useSelector((state: RootState) => state.products)
  const { items: packs } = useSelector((state: RootState) => state.packs)
  const [searchTerm, setSearchTerm] = useState("")
  const [activeTab, setActiveTab] = useState<"all" | "products" | "packs">("all")

  useEffect(() => {
    // Fetch products and packs data on component mount
    dispatch(fetchProducts({ page: 0, size: 100, reset: true }))
    dispatch(fetchPacks({ page: 0, size: 100, reset: true }))
    // Also fetch promotions
    dispatch(fetchPromotions({ page: 0, size: 100, reset: true }))
  }, [dispatch])


  // All promotion logic is now handled in PromotionalItems component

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

  // Show loading state only when initially loading data
  if (loading && promotions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  // Check if it's a real error or just empty promotions
  const isEmptyState = error && (
    error.includes("404") || 
    error.includes("No promotions") || 
    promotions.length === 0
  )

  // Show error only if it's a real network/server error, not an empty state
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
              <Gift className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-2xl font-semibold text-red-900 mb-3">
              Erreur de connexion
            </h3>
            <p className="text-red-700 mb-4">
              Impossible de charger les promotions. Veuillez vérifier votre connexion internet.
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


        {/* Combined Promotions Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{t("promotions.allPromotions")}</h2>
            <p className="text-gray-600">{t("promotions.allPromotionsDesc")}</p>
          </div>
          
          <PromotionalItems searchTerm={searchTerm} itemsPerPage={12} />
        </motion.div>
      </div>
    </div>
  )
}