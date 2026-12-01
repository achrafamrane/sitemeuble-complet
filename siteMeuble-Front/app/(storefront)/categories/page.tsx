"use client"

import { useEffect, useState, useRef } from "react"
import { useDispatch, useSelector } from "react-redux"
import { motion } from "framer-motion"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import type { RootState, AppDispatch } from "@/store/store"
import { fetchCategories } from "@/store/slices/categoriesSlice"
import LoadingSpinner from "@/components/ui/LoadingSpinner"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, Grid3X3 } from "lucide-react"

export default function CategoriesPage() {
  const { t, i18n } = useTranslation()
  const isRTL = i18n.language === "ar"
  const dispatch = useDispatch<AppDispatch>()
  const { items: categories, loading, error } = useSelector((state: RootState) => state.categories)
  const [searchTerm, setSearchTerm] = useState("")
  const hasFetched = useRef(false)

  useEffect(() => {
    
    // Only fetch once when component mounts
    if (!hasFetched.current) {
      hasFetched.current = true;
      dispatch(fetchCategories());
    }
  }, [dispatch])

  const filteredCategories = categories.filter(
    (category) =>
      category.active && (
        category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        category.description.toLowerCase().includes(searchTerm.toLowerCase())
      )
  )

  const EmptyState = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="text-center py-16"
    >
      <div className="bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-3xl p-12 max-w-2xl mx-auto shadow-lg">
        <div className="text-blue-400 mb-6">
          <Grid3X3 className="w-24 h-24 mx-auto" />
        </div>
        <h3 className="text-3xl font-bold text-gray-900 mb-4">
          {searchTerm ? "Aucune catégorie trouvée" : "Aucune catégorie disponible"}
        </h3>
        <p className="text-lg text-gray-700 mb-6 max-w-xl mx-auto">
          {searchTerm 
            ? `Aucune catégorie ne correspond à votre recherche "${searchTerm}". Essayez avec d'autres mots-clés.`
            : "Nous organisons nos catégories pour vous offrir la meilleure expérience. Revenez bientôt !"
          }
        </p>
        <div className="flex gap-4 justify-center">
          {searchTerm ? (
            <Button 
              onClick={() => setSearchTerm("")}
              className="bg-blue-500 hover:bg-blue-600 text-white font-semibold shadow-md"
            >
              Effacer la recherche
            </Button>
          ) : (
            <Button 
              asChild
              className="bg-blue-500 hover:bg-blue-600 text-white font-semibold shadow-md"
            >
              <Link href="/produits">
                <Search className="w-4 h-4 mr-2" />
                Voir tous les produits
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
    error.includes("No categories") || 
    categories.length === 0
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
              <Grid3X3 className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-2xl font-semibold text-red-900 mb-3">
              Erreur de connexion
            </h3>
            <p className="text-red-700 mb-4">
              Impossible de charger les catégories. Veuillez vérifier votre connexion internet.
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
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">{t("common.categories")}</h1>
          <p className="text-xl text-gray-600">{t("categories.subtitle")}</p>
        </motion.div>

       

        {/* Search */}
        <div className="mb-8">
          <div className="relative max-w-md group">
            <div
              className={`absolute inset-y-0 flex items-center pointer-events-none text-gray-400 group-focus-within:text-amber-500 transition-colors z-10 ${
                isRTL ? "right-4" : "left-4"
              }`}
            >
              <Search className="w-4 h-4 no-rtl-flip" />
            </div>
            <Input
              type="text"
              placeholder={t("common.search")}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`h-11 w-full rounded-full bg-white border-gray-200 hover:border-amber-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15 shadow-2xs text-sm transition-all ${
                isRTL ? "pr-12 pl-10 text-right" : "pl-12 pr-10 text-left"
              }`}
            />
          </div>
        </div>

        {/* Categories Grid or Empty State */}
        {filteredCategories.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredCategories.map((category, index) => (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <Link href={`/produits?category=${category.slug}`}>
                  <div className="group relative overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105 bg-white">
                    <div className="relative overflow-hidden h-64">
                      <img
                        src={category.image || "/placeholder.svg"}
                        alt={category.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
                      <div className="absolute inset-0 flex flex-col justify-end p-6 text-white">
                        <div className="text-4xl mb-2">{category.icon}</div>
                        <h3 className="text-2xl font-bold mb-2">{category.name}</h3>
                        <p className="text-sm mb-3 opacity-90 line-clamp-2">{category.description}</p>
                        <div className="text-sm font-medium text-yellow-400">
                          {category.productCount} {t("common.products")}
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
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
