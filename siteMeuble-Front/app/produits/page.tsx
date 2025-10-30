"use client"

import { useEffect, useMemo, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useSearchParams } from "next/navigation"
import { motion } from "framer-motion"
import { Search, Package, X, SlidersHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import LazyProductCard from "@/components/products/LazyProductCard"
import QuickPreview from "@/components/products/QuickPreview"
import LoadingSpinner from "@/components/ui/LoadingSpinner"
import ProductPagination from "@/components/ui/ProductPagination"
import { fetchProducts, setFilters, setSorting, clearFilters, type Product } from "@/store/slices/productsSlice"
import { addToCart } from "@/store/slices/cartSlice"
import { fetchCategories } from "@/store/slices/categoriesSlice"
import type { RootState, AppDispatch } from "@/store/store"
import { useTranslation } from "react-i18next"
import { toast } from "sonner"
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll"

const ITEMS_PER_PAGE = 9
const PAGINATION_THRESHOLD = 9

export default function ProductsPage() {
  const dispatch = useDispatch<AppDispatch>()
  const { t, i18n } = useTranslation()
  const searchParams = useSearchParams()
  const { 
    items: products, 
    loading, 
    loadingMore, 
    hasMore, 
    currentPage, 
    totalElements,
    error,
    filters, 
    sortBy, 
    sortOrder 
  } = useSelector((state: RootState) => state.products)
  const { items: categories } = useSelector((state: RootState) => state.categories)

  const [searchTerm, setSearchTerm] = useState(filters.search)
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [isQuickPreviewOpen, setIsQuickPreviewOpen] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const [localCurrentPage, setLocalCurrentPage] = useState(1)

  const isRTL = i18n.language === "ar"

  // Load more products function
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
  const { lastElementRef } = useInfiniteScroll({
    hasMore,
    isLoading: loadingMore,
    onLoadMore: loadMoreProducts,
    threshold: 200
  })

  useEffect(() => {
    // Only fetch if products are not already loaded
    if (products.length === 0) {
      dispatch(fetchProducts({ page: 0, size: ITEMS_PER_PAGE, reset: true }))
    }
    // Fetch categories
    dispatch(fetchCategories())
  }, [dispatch, products.length])

  // Handle URL query parameter for category filtering
  useEffect(() => {
    const categoryParam = searchParams.get('category')
    if (categoryParam && categoryParam !== filters.category) {
      dispatch(setFilters({ category: categoryParam }))
      setLocalCurrentPage(1)
    }
  }, [searchParams, dispatch])

  // Filter and sort products
  const filteredAndSortedProducts = useMemo(() => {
    const filtered = products.filter((product: Product) => {
      // Search filter
      const matchesSearch =
        searchTerm === "" ||
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase())

      // Category filter
      const matchesCategory = filters.category === "all" || product.category === filters.category

      // Price filter
      const matchesPrice = product.price >= filters.priceRange[0] && product.price <= filters.priceRange[1]

      // Stock filter
      const matchesStock = !filters.inStock || product.inStock

      // Active filter
      const matchesActive = product.active !== false

      return matchesSearch && matchesCategory && matchesPrice && matchesStock && matchesActive
    })

    // Sort products
    filtered.sort((a: Product, b: Product) => {
      let comparison = 0
      switch (sortBy) {
        case "name":
          comparison = a.name.localeCompare(b.name)
          break
        case "price":
          comparison = (a.price || 0) - (b.price || 0)
          break
        case "rating":
          comparison = (a.rating || 0) - (b.rating || 0)
          break
      }
      return sortOrder === "asc" ? comparison : -comparison
    })

    return filtered
  }, [products, searchTerm, filters, sortBy, sortOrder])

  // Pagination logic
  const totalPages = Math.ceil(filteredAndSortedProducts.length / ITEMS_PER_PAGE)
  const shouldUsePagination = filteredAndSortedProducts.length > PAGINATION_THRESHOLD
  
  // Get products for current page
  const paginatedProducts = shouldUsePagination 
    ? filteredAndSortedProducts.slice(
        (localCurrentPage - 1) * ITEMS_PER_PAGE,
        localCurrentPage * ITEMS_PER_PAGE
      )
    : filteredAndSortedProducts

  const handlePageChange = (page: number) => {
    setLocalCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSearch = (value: string) => {
    setSearchTerm(value)
    setIsSearching(true)
    dispatch(setFilters({ search: value }))
    setLocalCurrentPage(1) // Reset to first page
    
    // Simulate search delay for better UX
    setTimeout(() => {
      setIsSearching(false)
    }, 300)
  }

  const handleFilterChange = (key: string, value: any) => {
    dispatch(setFilters({ [key]: value }))
    setLocalCurrentPage(1) // Reset to first page
  }

  const handleSortChange = (value: string) => {
    const [newSortBy, newSortOrder] = value.split("-") as [typeof sortBy, typeof sortOrder]
    dispatch(setSorting({ sortBy: newSortBy, sortOrder: newSortOrder }))
    setLocalCurrentPage(1) // Reset to first page
  }

  const handleClearFilters = () => {
    dispatch(clearFilters())
    setSearchTerm("")
    setLocalCurrentPage(1) // Reset to first page
    toast.success(t("common.success"))
  }

  const handleQuickPreview = (product: Product) => {
    setSelectedProduct(product)
    setIsQuickPreviewOpen(true)
  }

  const handleAddToCart = (product: Product, quantity = 1) => {
    dispatch(addToCart({ product }))
    toast.success(t("common.addedToCart", { product: product.name }))
  }

  // Create categories for filter dropdown (only active categories)
  const filterCategories = [
    { value: "all", label: t("common.allCategories") },
    ...categories
      .filter(category => category.active)
      .map(category => ({
        value: category.slug,
        label: category.name
      }))
  ]

  const sortOptions = [
    { value: "name-asc", label: t("common.name") + " (A-Z)" },
    { value: "name-desc", label: t("common.name") + " (Z-A)" },
    { value: "price-asc", label: t("common.priceAsc") },
    { value: "price-desc", label: t("common.priceDesc") },
    { value: "rating-desc", label: t("common.ratingDesc") },
  ]

  const EmptyState = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16 text-center"
    >
     
      <Package className="h-16 w-16 text-gray-300 mb-4" />
      <h3 className="text-lg font-semibold text-gray-600 mb-2">{t("common.noProductsFound")}</h3>
      <p className="text-gray-500 mb-4">{t("common.tryDifferentFilters")}</p>
      <Button onClick={handleClearFilters} variant="outline">
        {t("common.clear")} {t("common.filter")}
      </Button>
    </motion.div>
  )

  const FilterContent = () => (
    <div className="space-y-6">
      <div>
        <label className="text-sm font-medium mb-2 block">{t("categories.title")}</label>
        <Select value={filters.category} onValueChange={(value) => handleFilterChange("category", value)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {filterCategories.map((category) => (
              <SelectItem key={category.value} value={category.value}>
                {category.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <label className="text-sm font-medium mb-2 block">
          {t("common.priceRange")}: {filters.priceRange[0].toLocaleString()} - {filters.priceRange[1].toLocaleString()}{" "}
          {t("common.currency")}
        </label>
        <Slider
          value={filters.priceRange}
          onValueChange={(value) => handleFilterChange("priceRange", value as [number, number])}
          max={200000}
          min={0}
          step={5000}
          className="mt-2"
        />
      </div>

      <div className="flex items-center justify-between">
        <label className="text-sm font-medium">{t("common.inStock")}</label>
        <Switch checked={filters.inStock} onCheckedChange={(checked) => handleFilterChange("inStock", checked)} />
      </div>

      <Button onClick={handleClearFilters} variant="outline" className="w-full bg-transparent">
        <X className="w-4 h-4 mr-2" />
        {t("common.clear")} {t("common.filter")}
      </Button>
    </div>
  )

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
          <LoadingSpinner size="lg" />
          <p className="text-gray-600 text-lg">{t("common.loading")}...</p>
        </div>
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
              Impossible de charger les produits. Veuillez vérifier votre connexion internet.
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

  if (products.length === 0 && !loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center py-16 px-4"
        >
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-3xl p-12 max-w-2xl mx-auto shadow-lg">
            <div className="text-green-400 mb-6">
              <Package className="w-24 h-24 mx-auto" />
            </div>
            <h3 className="text-3xl font-bold text-gray-900 mb-4">
              Aucun produit disponible
            </h3>
            <p className="text-lg text-gray-700 mb-6 max-w-xl mx-auto">
              Nous préparons de nouveaux produits exceptionnels pour vous. Revenez bientôt pour découvrir notre catalogue !
            </p>
            <div className="flex gap-4 justify-center">
              <Button 
                onClick={() => dispatch(fetchProducts({ page: 0, size: ITEMS_PER_PAGE, reset: true }))}
                className="bg-green-500 hover:bg-green-600 text-white font-semibold shadow-md"
              >
                Réessayer
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className={`container mx-auto px-4 py-8 ${isRTL ? "rtl" : "ltr"}`}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-bold mb-2">{t("products.title")}</h1>
        <p className="text-gray-600">{t("products.showingResults", { count: filteredAndSortedProducts.length })}</p>
      </motion.div>

      {/* Search and Filters */}
      <Card className="mb-8">
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              {isSearching ? (
                <LoadingSpinner size="sm" className={`absolute top-1/2 transform -translate-y-1/2 ${isRTL ? "right-3" : "left-3"}`} />
              ) : (
                <Search
                  className={`absolute top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 ${isRTL ? "right-3" : "left-3"}`}
                />
              )}
              <Input
                placeholder={t("products.searchPlaceholder")}
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                className={isRTL ? "pr-10" : "pl-10"}
                disabled={isSearching}
              />
            </div>

            {/* Sort */}
            <div className="w-full lg:w-64">
              <Select value={`${sortBy}-${sortOrder}`} onValueChange={handleSortChange}>
                <SelectTrigger>
                  <SelectValue placeholder={t("common.sortBy")} />
                </SelectTrigger>
                <SelectContent>
                  {sortOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Mobile Filter Button */}
            <Sheet open={isFilterOpen} onOpenChange={setIsFilterOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" className="lg:hidden bg-transparent">
                  <SlidersHorizontal className="h-4 w-4 mr-2" />
                  {t("common.filter")}
                </Button>
              </SheetTrigger>
              <SheetContent side={isRTL ? "right" : "left"}>
                <SheetHeader>
                  <SheetTitle>{t("common.filter")}</SheetTitle>
                </SheetHeader>
                <div className="mt-6">
                  <FilterContent />
                </div>
              </SheetContent>
            </Sheet>
          </div>

          {/* Active Filters */}
          {(filters.category !== "all" || searchTerm || filters.inStock) && (
            <div className="flex flex-wrap gap-2 mt-4">
              {filters.category !== "all" && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  {filterCategories.find((c) => c.value === filters.category)?.label}
                  <X className="h-3 w-3 cursor-pointer" onClick={() => handleFilterChange("category", "all")} />
                </Badge>
              )}
              {searchTerm && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  "{searchTerm}"
                  <X className="h-3 w-3 cursor-pointer" onClick={() => handleSearch("")} />
                </Badge>
              )}
              {filters.inStock && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  {t("common.inStock")}
                  <X className="h-3 w-3 cursor-pointer" onClick={() => handleFilterChange("inStock", false)} />
                </Badge>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex gap-8">
        {/* Desktop Filters */}
        <Card className="hidden lg:block w-80 h-fit sticky top-4">
          <CardContent className="p-6">
            <h3 className="font-semibold mb-4 flex items-center">
              <SlidersHorizontal className="w-5 h-5 mr-2" />
              {t("common.filter")}
            </h3>
            <FilterContent />
          </CardContent>
        </Card>

        {/* Products Grid */}
        <div className="flex-1">
          {isSearching ? (
            <div className="flex items-center justify-center py-16">
              <div className="flex flex-col items-center space-y-4">
                <LoadingSpinner size="lg" />
                <p className="text-gray-600">{t("common.searching")}...</p>
              </div>
            </div>
          ) : filteredAndSortedProducts.length === 0 ? (
            <EmptyState />
          ) : (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8"
              >
                {paginatedProducts.map((product, index) => (
                  <LazyProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={handleAddToCart}
                    onQuickPreview={handleQuickPreview}
                    index={index}
                  />
                ))}
              </motion.div>

              {/* Pagination */}
              {shouldUsePagination && totalPages > 1 && (
                <div className="flex flex-col items-center gap-4 py-8">
                  <ProductPagination
                    currentPage={localCurrentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                  />
                  <div className="text-sm text-gray-600">
                    {t("common.page")} {localCurrentPage} {t("common.of")} {totalPages} - {t("common.showingResults", { count: filteredAndSortedProducts.length })}
                  </div>
                </div>
              )}

              {/* Infinite Scroll for small datasets */}
              {!shouldUsePagination && hasMore && (
                <div ref={lastElementRef} className="flex items-center justify-center py-8">
                  {loadingMore ? (
                    <div className="flex flex-col items-center space-y-4">
                      <LoadingSpinner size="lg" />
                      <p className="text-gray-600">{t("common.loadingMore")}...</p>
                    </div>
                  ) : (
                    <Button
                      onClick={loadMoreProducts}
                      variant="outline"
                      className="px-8 py-2"
                    >
                      {t("common.loadMore")}
                    </Button>
                  )}
                </div>
              )}

              {/* Results Info for small datasets */}
              {!shouldUsePagination && (
                <div className="text-center text-sm text-gray-600 py-4">
                  {t("common.showingResults", { count: filteredAndSortedProducts.length })}
                  {totalElements > 0 && ` ${t("common.of")} ${totalElements}`}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Quick Preview Modal */}
      <QuickPreview
        product={selectedProduct}
        isOpen={isQuickPreviewOpen}
        onClose={() => {
          setIsQuickPreviewOpen(false)
          setSelectedProduct(null)
        }}
        onAddToCart={handleAddToCart}
      />

      {/* Debug Component - Remove in production */}
    </div>
  )
}
