"use client"

import { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { motion } from "framer-motion"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import ProductCard from "@/components/products/ProductCard"
import { useTranslation } from "react-i18next"
import type { RootState, AppDispatch } from "@/store/store"
import { fetchProducts } from "@/store/slices/productsSlice"
import { addToCart } from "@/store/slices/cartSlice"
import { toast } from "sonner"

export default function FeaturedProducts() {
  const { t, i18n } = useTranslation()
  const dispatch = useDispatch<AppDispatch>()
  const isRTL = i18n.language === "ar"

  // Utiliser le sélecteur avec une valeur par défaut
  const { items: allProducts, loading, error } = useSelector((state: RootState) => state.products)
  const featuredProducts = allProducts.filter((product) => product.featured && product.active !== false) || []

  useEffect(() => {
    // Charger les produits si pas encore chargés
    if (featuredProducts.length === 0 && !loading) {
      dispatch(fetchProducts())
    }
  }, [dispatch, featuredProducts.length, loading])

  // Prendre seulement les 4 premiers produits vedettes
  const displayProducts = Array.isArray(featuredProducts) ? featuredProducts.slice(0, 4) : []

  if (loading) {
    return (
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="h-8 bg-gray-200 rounded w-64 mx-auto mb-4 animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded w-96 mx-auto animate-pulse"></div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, index) => (
              <div key={`featured-product-skeleton-${index}`} className="bg-white rounded-2xl shadow-lg overflow-hidden animate-pulse">
                <div className="aspect-square bg-gray-200"></div>
                <div className="p-6">
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                  <div className="h-6 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-red-500">{t("common.errorLoadingProducts")}</p>
          <Button onClick={() => dispatch(fetchProducts())} className="mt-4">
            {t("common.tryAgain")}
          </Button>
        </div>
      </section>
    )
  }

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className={`text-center mb-12 ${isRTL ? "rtl" : ""}`}
        >
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">{t("home.featuredProducts")}</h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">{t("home.featuredProductsSubtitle")}</p>
        </motion.div>

        {/* Products Grid */}
        {displayProducts.length > 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12"
          >
            {displayProducts.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <ProductCard
                  product={product}
                  onAddToCart={(product) => {
                    dispatch(addToCart({ product }))
                    toast.success(t("common.addedToCart", { product: product.name }))
                  }}
                />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">{t("common.noProductsFound")}</p>
            <Button onClick={() => dispatch(fetchProducts())}>{t("common.refresh")}</Button>
          </div>
        )}

        {/* View All Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <Button asChild className="btn-primary ripple">
            <Link href="/produits" className={`inline-flex items-center ${isRTL ? "flex-row-reverse" : ""}`}>
              {t("home.viewAllProducts")}
              <ArrowRight className={`w-5 h-5 ${isRTL ? "mr-2 rotate-180" : "ml-2"}`} />
            </Link>
          </Button>
        </motion.div>
      </div>
    </section>
  )
}
