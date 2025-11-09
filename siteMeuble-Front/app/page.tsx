"use client"

import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { motion } from "framer-motion"
import { Search, Filter, Grid, List, Package } from "lucide-react"
import type { RootState, AppDispatch } from "@/store/store"
import { fetchProducts } from "@/store/slices/productsSlice"
import { addToCart } from "@/store/slices/cartSlice"
import ProductCard from "@/components/products/ProductCard"
import QuickPreview from "@/components/products/QuickPreview"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import LoadingSpinner from "@/components/ui/LoadingSpinner"
import { useTranslation } from "react-i18next"
import { toast } from "sonner"
import HeroSection from "@/components/home/HeroSection"
import type { Product } from "@/store/slices/productsSlice"
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll"

export default function HomePage() {
  const { t, i18n } = useTranslation()
  const dispatch = useDispatch<AppDispatch>()
  const isRTL = i18n.language === "ar"
  
  const { 
    items: products, 
    loading, 
    error, 
    hasMore, 
    loadingMore, 
    currentPage 
  } = useSelector((state: RootState) => state.products)
  const [searchTerm, setSearchTerm] = useState("")
  const [sortBy, setSortBy] = useState("name")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [quickPreviewProduct, setQuickPreviewProduct] = useState<Product | null>(null)
  const [isQuickPreviewOpen, setIsQuickPreviewOpen] = useState(false)

  const ITEMS_PER_PAGE = 12

  // Initial load - only load first page
  useEffect(() => {
    dispatch(fetchProducts({ page: 0, size: ITEMS_PER_PAGE, reset: true }))
  }, [dispatch])

  // Load more products function for infinite scroll
  const loadMoreProducts = () => {
    if (!loadingMore && hasMore) {
      dispatch(fetchProducts({ 
        page: currentPage + 1, 
        size: ITEMS_PER_PAGE, 
        reset: false 
      }))
    }
  }

  // Infinite scroll hook
  const { loadingRef } = useInfiniteScroll({
    hasMore,
    loading: loadingMore,
    onLoadMore: loadMoreProducts,
    threshold: 200
  })

  const handleAddToCart = (product: Product) => {
    dispatch(addToCart({ product }))
    toast.success(t("common.addedToCart", { product: product.name }))
  }

  const handleQuickPreview = (product: Product) => {
    setQuickPreviewProduct(product)
    setIsQuickPreviewOpen(true)
  }

  const handleCloseQuickPreview = () => {
    setIsQuickPreviewOpen(false)
    setQuickPreviewProduct(null)
  }

  const handleQuickPreviewAddToCart = (product: Product, quantity: number, selectedColor?: string) => {
    // Add the product to cart with quantity and color
    for (let i = 0; i < quantity; i++) {
      dispatch(addToCart({ product, selectedColor }))
    }
    toast.success(t("common.addedToCart", { product: product.name }))
    handleCloseQuickPreview()
  }

  const filteredProducts = products.filter(product => 
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.description.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case "price-low":
        return (a.discountPrice || a.price) - (b.discountPrice || b.price)
      case "price-high":
        return (b.discountPrice || b.price) - (a.discountPrice || a.price)
      case "rating":
        return b.rating - a.rating
      case "name":
      default:
        return a.name.localeCompare(b.name)
    }
  })

  if (loading && products.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  const isEmptyState = error && (
    error.includes("404") || 
    error.includes("No products") || 
    products.length === 0
  )

  if (error && !isEmptyState) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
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
              Impossible de charger le contenu. Veuillez vérifier votre connexion internet.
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
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <HeroSection />
      
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-20 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className={`absolute top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 ${isRTL ? "right-3" : "left-3"}`} />
              <Input
                type="search"
                placeholder={t("products.searchPlaceholder")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={isRTL ? "pr-10" : "pl-10"}
              />
            </div>

            {/* Controls */}
            <div className="flex items-center gap-4">
              {/* Sort */}
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder={t("products.sortBy")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="name">{t("products.sortByName")}</SelectItem>
                  <SelectItem value="price-low">{t("products.sortByPriceLow")}</SelectItem>
                  <SelectItem value="price-high">{t("products.sortByPriceHigh")}</SelectItem>
                  <SelectItem value="rating">{t("products.sortByRating")}</SelectItem>
                </SelectContent>
              </Select>

              {/* View Mode */}
              <div className="flex border border-gray-300 rounded-lg">
                <Button
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                  className="rounded-r-none"
                >
                  <Grid className="w-4 h-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("list")}
                  className="rounded-l-none"
                >
                  <List className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {sortedProducts.length > 0 ? (
          <>
            <div className={`grid gap-6 ${
              viewMode === "grid" 
                ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" 
                : "grid-cols-1"
            }`}>
              {sortedProducts.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                >
                  <ProductCard
                    product={product}
                    onAddToCart={handleAddToCart}
                    onQuickPreview={handleQuickPreview}
                    viewMode={viewMode}
                  />
                </motion.div>
              ))}
            </div>

            {/* Infinite Scroll Sentinel - Auto load when visible */}
            {hasMore && (
              <div ref={loadingRef} className="flex justify-center items-center py-8">
                {loadingMore && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <LoadingSpinner size="sm" />
                    <span>{t("common.loadingMore")}...</span>
                  </div>
                )}
              </div>
            )}
            
            {/* Show message when all products are loaded */}
            {!hasMore && products.length > 0 && (
              <div className="text-center py-4 text-gray-500 text-sm">
                {t("common.allProductsLoaded")}
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-16">
            <p className="text-gray-500 text-lg">{t("common.noProductsFound")}</p>
            {searchTerm && (
              <Button 
                onClick={() => setSearchTerm("")} 
                variant="outline" 
                className="mt-4"
              >
                {t("common.clearSearch")}
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Quick Preview Modal */}
      <QuickPreview
        product={quickPreviewProduct}
        isOpen={isQuickPreviewOpen}
        onClose={handleCloseQuickPreview}
        onAddToCart={handleQuickPreviewAddToCart}
      />
    </div>
  )
}
