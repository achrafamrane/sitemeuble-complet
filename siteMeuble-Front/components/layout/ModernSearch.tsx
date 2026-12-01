"use client"

import { useState, useEffect, useRef, useMemo } from "react"
import { useRouter, usePathname, useSearchParams } from "next/navigation"
import { useDispatch, useSelector } from "react-redux"
import { useTranslation } from "react-i18next"
import { motion, AnimatePresence } from "framer-motion"
import { Search, X, Clock, TrendingUp, ArrowRight, Loader2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useDebounce } from "@/hooks/useDebounce"
import { useSearchHistory } from "@/hooks/useSearchHistory"
import { setFilters } from "@/store/slices/productsSlice"
import type { RootState, AppDispatch } from "@/store/store"
import type { Product } from "@/store/slices/productsSlice"
import { cn } from "@/lib/utils"
import { trackSearch } from "@/lib/pixel"

interface ModernSearchProps {
  isMobile?: boolean
  onClose?: () => void
}

export default function ModernSearch({ isMobile = false, onClose }: ModernSearchProps) {
  const { t, i18n } = useTranslation()
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const dispatch = useDispatch<AppDispatch>()
  const isRTL = i18n.language === "ar"

  const [searchTerm, setSearchTerm] = useState("")
  const [isOpen, setIsOpen] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const [isLoading, setIsLoading] = useState(false)

  const inputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const debouncedSearchTerm = useDebounce(searchTerm, 300)
  const { history, addToHistory, clearHistory, removeFromHistory } = useSearchHistory()

  const products = useSelector((state: RootState) => state.products.items)
  const productsFilters = useSelector((state: RootState) => state.products.filters)

  // Get search suggestions based on debounced term
  const suggestions = useMemo(() => {
    if (!debouncedSearchTerm.trim() || debouncedSearchTerm.length < 2) {
      return []
    }

    const term = debouncedSearchTerm.toLowerCase()
    const matches = products
      .filter((product: Product) => {
        const nameMatch = product.name.toLowerCase().includes(term)
        const descMatch = product.description?.toLowerCase().includes(term)
        const categoryMatch = product.category?.toLowerCase().includes(term)
        return (nameMatch || descMatch || categoryMatch) && product.active !== false
      })
      .slice(0, 5) // Limit to 5 suggestions

    return matches
  }, [debouncedSearchTerm, products])

  // Get popular/trending searches (products with highest ratings or reviews)
  const popularSearches = useMemo(() => {
    return products
      .filter((p: Product) => p.active !== false)
      .sort((a: Product, b: Product) => {
        const aScore = (a.rating || 0) * (a.reviewCount || 0)
        const bScore = (b.rating || 0) * (b.reviewCount || 0)
        return bScore - aScore
      })
      .slice(0, 5)
      .map((p: Product) => p.name)
  }, [products])

  // Initialize search term from URL
  useEffect(() => {
    const searchParam = searchParams.get("search")
    const urlSearch = searchParam ? decodeURIComponent(searchParam) : ""
    
    // Sync with URL parameter (source of truth) - only update if different to avoid loops
    if (urlSearch !== searchTerm) {
      setSearchTerm(urlSearch)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  // Handle input focus
  useEffect(() => {
    if (inputRef.current && isMobile) {
      inputRef.current.focus()
    }
  }, [isMobile])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
        setSelectedIndex(-1)
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside)
      return () => document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [isOpen])

  // Handle search submission
  const handleSearch = (term?: string) => {
    const searchValue = term || searchTerm.trim()
    if (!searchValue) return

    trackSearch(searchValue)
    setIsLoading(true)
    addToHistory(searchValue)
    dispatch(setFilters({ search: searchValue }))

    if (pathname === "/produits") {
      const currentParams = new URLSearchParams(searchParams.toString())
      currentParams.set("search", searchValue)
      router.replace(`/produits?${currentParams.toString()}`)
    } else {
      router.push(`/produits?search=${encodeURIComponent(searchValue)}`)
    }

    setIsOpen(false)
    setSelectedIndex(-1)
    if (onClose) onClose()

    setTimeout(() => setIsLoading(false), 300)
  }

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setSearchTerm(value)
    setIsOpen(value.length > 0 || history.length > 0 || popularSearches.length > 0)
    setSelectedIndex(-1)
  }

  // Auto-update filter when on products page and typing (with debounce)
  useEffect(() => {
    if (pathname === "/produits") {
      const timer = setTimeout(() => {
        const trimmedSearch = debouncedSearchTerm.trim()
        const currentSearch = productsFilters.search || ""
        
        // Only update if the debounced value is different from current filter
        if (trimmedSearch !== currentSearch) {
          dispatch(setFilters({ search: trimmedSearch }))
          // Update URL
          const currentParams = new URLSearchParams(searchParams.toString())
          if (trimmedSearch) {
            currentParams.set("search", trimmedSearch)
          } else {
            currentParams.delete("search")
          }
          const newParams = currentParams.toString()
          router.replace(newParams ? `/produits?${newParams}` : "/produits")
        }
      }, 500)

      return () => clearTimeout(timer)
    }
  }, [debouncedSearchTerm, pathname, productsFilters.search, dispatch, searchParams, router])

  // Get all items for keyboard navigation
  const getAllItems = () => {
    const items: Array<Product | string> = []
    if (suggestions.length > 0) {
      items.push(...suggestions)
    }
    if (searchTerm.trim().length < 2) {
      if (history.length > 0) {
        items.push(...history)
      }
      if (popularSearches.length > 0 && suggestions.length === 0) {
        items.push(...popularSearches)
      }
    }
    return items
  }

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const allItems = getAllItems()

    if (e.key === "ArrowDown") {
      e.preventDefault()
      setSelectedIndex((prev) => (prev < allItems.length - 1 ? prev + 1 : prev))
      setIsOpen(true)
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1))
    } else if (e.key === "Enter") {
      e.preventDefault()
      if (selectedIndex >= 0 && allItems[selectedIndex]) {
        const selected = allItems[selectedIndex]
        if (typeof selected === "string") {
          setSearchTerm(selected)
          handleSearch(selected)
        } else {
          handleSearch(selected.name)
        }
      } else {
        handleSearch()
      }
    } else if (e.key === "Escape") {
      setIsOpen(false)
      setSelectedIndex(-1)
      if (onClose) onClose()
    }
  }

  // Highlight matching text
  const highlightText = (text: string, query: string) => {
    if (!query.trim()) return text

    const parts = text.split(new RegExp(`(${query})`, "gi"))
    return parts.map((part, index) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <span key={index} className="font-semibold text-yellow-600 bg-yellow-50">
          {part}
        </span>
      ) : (
        part
      )
    )
  }

  const allItems = getAllItems()
  const showSuggestions = isOpen && (suggestions.length > 0 || history.length > 0 || popularSearches.length > 0)
  const showHistory = searchTerm.trim().length < 2 && history.length > 0
  const showPopular = searchTerm.trim().length < 2 && popularSearches.length > 0 && suggestions.length === 0

  // Calculate index offset for each section
  const getItemIndex = (section: "suggestions" | "history" | "popular", itemIndex: number): number => {
    if (section === "suggestions") return itemIndex
    if (section === "history") return suggestions.length + itemIndex
    return suggestions.length + history.length + itemIndex
  }

  return (
    <div ref={containerRef} className={cn("relative w-full", isMobile ? "max-w-full" : "max-w-md")}>
      <div className="relative flex items-center">
        <div
          className={cn(
            "absolute inset-y-0 flex items-center pointer-events-none text-gray-400 transition-colors z-10",
            isRTL ? "right-3.5" : "left-3.5"
          )}
        >
          <Search className="w-4 h-4 no-rtl-flip" />
        </div>
        <Input
          ref={inputRef}
          type="text"
          placeholder={t("products.searchPlaceholder") || "Rechercher des produits..."}
          value={searchTerm}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsOpen(true)}
          className={cn(
            "w-full h-10 border-gray-200 bg-gray-50/70 hover:bg-gray-50 focus:bg-white focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 rounded-full transition-all duration-300 text-sm shadow-sm",
            isRTL ? "pr-10 pl-16 text-right" : "pl-10 pr-16 text-left",
            isMobile && "text-base"
          )}
        />
        {searchTerm && (
          <div
            className={cn(
              "absolute inset-y-0 flex items-center gap-1 z-10",
              isRTL ? "left-2.5" : "right-2.5"
            )}
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 text-amber-600 animate-spin" />
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("")
                    setIsOpen(false)
                    dispatch(setFilters({ search: "" }))
                    if (pathname === "/produits") {
                      const currentParams = new URLSearchParams(searchParams.toString())
                      currentParams.delete("search")
                      const newParams = currentParams.toString()
                      router.replace(newParams ? `/produits?${newParams}` : "/produits")
                    }
                  }}
                  className="p-1 hover:bg-gray-200 text-gray-400 hover:text-gray-600 rounded-full transition-colors"
                  aria-label={t("common.clear") || "Clear"}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleSearch()}
                  className="p-1 hover:bg-amber-100 text-amber-600 rounded-full transition-colors"
                  aria-label={t("common.search") || "Search"}
                >
                  <Search className="w-4 h-4 no-rtl-flip" />
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Suggestions Dropdown */}
      <AnimatePresence>
        {showSuggestions && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className={cn(
              "absolute z-50 w-full mt-2 bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden",
              isMobile ? "max-h-[60vh]" : "max-h-96"
            )}
          >
            <div className="overflow-y-auto max-h-96">
              {/* Product Suggestions */}
              {suggestions.length > 0 && (
                <div className="p-2">
                  <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase">
                    {t("common.suggestions") || "Suggestions"}
                  </div>
                  {suggestions.map((product, index) => (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => handleSearch(product.name)}
                      className={cn(
                        "w-full px-3 py-2.5 rounded-lg hover:bg-yellow-50 transition-colors flex items-center gap-3 group",
                        isRTL ? "text-right" : "text-left",
                        selectedIndex === getItemIndex("suggestions", index) && "bg-yellow-50"
                      )}
                    >
                      <div className="flex-shrink-0 w-10 h-10 rounded-lg overflow-hidden bg-gray-100">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center">
                            <Search className="w-5 h-5 text-white" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-gray-900 truncate">
                          {highlightText(product.name, debouncedSearchTerm)}
                        </div>
                        {product.category && (
                          <div className="text-xs text-gray-500 truncate">{product.category}</div>
                        )}
                      </div>
                      <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-yellow-600 transition-colors opacity-0 group-hover:opacity-100" />
                    </button>
                  ))}
                </div>
              )}

              {/* Recent Searches */}
              {showHistory && (
                <div className="p-2 border-t border-gray-100">
                  <div className="flex items-center justify-between px-3 py-2">
                    <div className="text-xs font-semibold text-gray-500 uppercase flex items-center gap-2">
                      <Clock className="w-3 h-3" />
                      {t("common.recentSearches") || "Recent Searches"}
                    </div>
                    {history.length > 0 && (
                      <button
                        type="button"
                        onClick={clearHistory}
                        className="text-xs text-gray-400 hover:text-gray-600"
                      >
                        {t("common.clear") || "Clear"}
                      </button>
                    )}
                  </div>
                  {history.map((item, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => handleSearch(item)}
                      className={cn(
                        "w-full px-3 py-2 rounded-lg hover:bg-yellow-50 transition-colors flex items-center justify-between group",
                        isRTL ? "text-right" : "text-left",
                        selectedIndex === getItemIndex("history", index) && "bg-yellow-50"
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-700">{item}</span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          removeFromHistory(item)
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-200 rounded transition-opacity"
                      >
                        <X className="w-3 h-3 text-gray-400" />
                      </button>
                    </button>
                  ))}
                </div>
              )}

              {/* Popular Searches */}
              {showPopular && (
                <div className="p-2 border-t border-gray-100">
                  <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase flex items-center gap-2">
                    <TrendingUp className="w-3 h-3" />
                    {t("common.popularSearches") || "Popular Searches"}
                  </div>
                  {popularSearches.map((item, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => handleSearch(item)}
                      className={cn(
                        "w-full px-3 py-2 rounded-lg hover:bg-yellow-50 transition-colors",
                        isRTL ? "text-right" : "text-left",
                        selectedIndex === getItemIndex("popular", index) && "bg-yellow-50"
                      )}
                    >
                      <span className="text-sm text-gray-700">{item}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* No Results */}
              {searchTerm.trim().length >= 2 && suggestions.length === 0 && (
                <div className="p-6 text-center">
                  <div className="text-sm text-gray-500">
                    {t("common.noResults") || "No results found for"}{" "}
                    <span className="font-semibold">"{searchTerm}"</span>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

