"use client"

import { useEffect, useState, useRef } from "react"
import { useDispatch, useSelector } from "react-redux"
import { motion } from "framer-motion"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import type { RootState, AppDispatch } from "@/store/store"
import { fetchCategories } from "@/store/slices/categoriesSlice"
import LoadingSpinner from "@/components/ui/LoadingSpinner"
import CategoriesDebug from "@/components/debug/CategoriesDebug"
import { Input } from "@/components/ui/input"
import { Search, Grid3X3 } from "lucide-react"

export default function CategoriesPage() {
  const { t, i18n } = useTranslation()
  const isRTL = i18n.language === "ar"
  const dispatch = useDispatch<AppDispatch>()
  const { items: categories, loading, error } = useSelector((state: RootState) => state.categories)
  const [searchTerm, setSearchTerm] = useState("")
  const hasFetched = useRef(false)

  useEffect(() => {
    console.log('CategoriesPage: useEffect triggered');
    console.log('CategoriesPage: hasFetched.current =', hasFetched.current);
    console.log('CategoriesPage: categories.length =', categories.length);
    console.log('CategoriesPage: loading =', loading);
    console.log('CategoriesPage: error =', error);
    
    // Only fetch once when component mounts
    if (!hasFetched.current) {
      console.log('CategoriesPage: First time - dispatching fetchCategories');
      hasFetched.current = true;
      dispatch(fetchCategories());
    } else {
      console.log('CategoriesPage: Already fetched - skipping');
    }
  }, [dispatch])

  const filteredCategories = categories.filter(
    (category) =>
      category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      category.description.toLowerCase().includes(searchTerm.toLowerCase()),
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
        <Grid3X3 className="w-20 h-20 mx-auto" />
      </div>
      <h3 className="text-2xl font-semibold text-gray-900 mb-3">{t("common.noCategoriesFound")}</h3>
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
        {t("common.errorLoadingCategories")}: {error}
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
          <div className="relative max-w-md">
            <Search
              className={`absolute top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 ${isRTL ? "right-3" : "left-3"}`}
            />
            <Input
              type="search"
              placeholder={t("common.search")}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={isRTL ? "pr-10" : "pl-10"}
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
                <Link href={`/produits?category=${category.id}`}>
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
