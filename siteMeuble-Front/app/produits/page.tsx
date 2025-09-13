"use client"

import { useEffect, useMemo, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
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
import ProductCard from "@/components/products/ProductCard"
import QuickPreview from "@/components/products/QuickPreview"
import LoadingSpinner from "@/components/ui/LoadingSpinner"
import ProductPagination from "@/components/ui/ProductPagination"
import { fetchProducts, setFilters, setSorting, clearFilters, type Product } from "@/store/slices/productsSlice"
import type { RootState, AppDispatch } from "@/store/store"
import { useTranslation } from "react-i18next"
import { toast } from "sonner"

const ITEMS_PER_PAGE = 9

export default function ProductsPage() {
  const dispatch = useDispatch<AppDispatch>()
  const { t, i18n } = useTranslation()
  const { items: products, loading, filters, sortBy, sortOrder } = useSelector((state: RootState) => state.products)

  const [currentPage, setCurrentPage] = useState(1)
  const [searchTerm, setSearchTerm] = useState(filters.search)
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [isQuickPreviewOpen, setIsQuickPreviewOpen] = useState(false)

  const isRTL = i18n.language === "ar"

  useEffect(() => {
    dispatch(fetchProducts())
  }, [dispatch])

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

      return matchesSearch && matchesCategory && matchesPrice && matchesStock
    })

    // Sort products
    filtered.sort((a: Product, b: Product) => {
      let comparison = 0
      switch (sortBy) {
        case "name":
          comparison = a.name.localeCompare(b.name)
          break
        case "price":
          comparison = a.price - b.price
          break
        case "rating":
          comparison = a.rating - b.rating
          break
      }
      return sortOrder === "asc" ? comparison : -comparison
    })

    return filtered
  }, [products, searchTerm, filters, sortBy, sortOrder])

  // Pagination
  const totalPages = Math.ceil(filteredAndSortedProducts.length / ITEMS_PER_PAGE)
  const paginatedProducts = filteredAndSortedProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  )

  const handleSearch = (value: string) => {
    setSearchTerm(value)
    dispatch(setFilters({ search: value }))
    setCurrentPage(1)
  }

  const handleFilterChange = (key: string, value: any) => {
    dispatch(setFilters({ [key]: value }))
    setCurrentPage(1)
  }

  const handleSortChange = (value: string) => {
    const [newSortBy, newSortOrder] = value.split("-") as [typeof sortBy, typeof sortOrder]
    dispatch(setSorting({ sortBy: newSortBy, sortOrder: newSortOrder }))
    setCurrentPage(1)
  }

  const handleClearFilters = () => {
    dispatch(clearFilters())
    setSearchTerm("")
    setCurrentPage(1)
    toast.success(t("common.success"))
  }

  const handleQuickPreview = (product: Product) => {
    setSelectedProduct(product)
    setIsQuickPreviewOpen(true)
  }

  const handleAddToCart = (product: Product, quantity = 1) => {
    // Add to cart logic here
    toast.success(`${product.name} ${t("common.addToCart")}`)
  }

  const categories = [
    { value: "all", label: t("common.allCategories") },
    { value: "canapes", label: t("common.canapes") },
    { value: "tables-basses", label: t("common.tables-basses") },
    { value: "armoires", label: t("common.armoires") },
    { value: "bureaux", label: t("common.bureaux") },
    { value: "chambres-a-coucher", label: t("common.chambres-a-coucher") },
    { value: "ensembles", label: t("common.ensembles") },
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
            {categories.map((category) => (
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
        <div className="flex items-center justify-center min-h-[400px]">
          <LoadingSpinner size="lg" />
        </div>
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
              <Search
                className={`absolute top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 ${isRTL ? "right-3" : "left-3"}`}
              />
              <Input
                placeholder={t("products.searchPlaceholder")}
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                className={isRTL ? "pr-10" : "pl-10"}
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
                  {categories.find((c) => c.value === filters.category)?.label}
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
          {paginatedProducts.length === 0 ? (
            <EmptyState />
          ) : (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8"
              >
                {paginatedProducts.map((product, index) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <ProductCard product={product} onAddToCart={handleAddToCart} onQuickPreview={handleQuickPreview} />
                  </motion.div>
                ))}
              </motion.div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex flex-col items-center gap-4">
                  <div className="text-sm text-gray-600">
                    {t("common.page")} {currentPage} {t("common.of")} {totalPages} - {t("common.showingResults", { count: filteredAndSortedProducts.length })}
                  </div>
                  <ProductPagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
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
    </div>
  )
}
