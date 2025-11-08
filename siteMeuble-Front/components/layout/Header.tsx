"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useSelector } from "react-redux"
import { useTranslation } from "react-i18next"
import { motion } from "framer-motion"
import type { RootState } from "@/store/store"
import { Menu, X, ShoppingCart, Search, User, Heart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { COMPANY_CONFIG } from "@/lib/config"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import LanguageSwitcher from "@/components/ui/LanguageSwitcher"
import { useClientService } from "@/hooks/useClientService"
import LoadingSpinner from "@/components/ui/LoadingSpinner"

export default function Header() {
  const { t, i18n } = useTranslation()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isMenuLoading, setIsMenuLoading] = useState(false)
  const [mounted, setMounted] = useState(false)
  const cartItemCount = useSelector((state: RootState) => state.cart.itemCount)
  const { clientService } = useClientService()
  const isRTL = i18n.language === "ar"

  useEffect(() => {
    setMounted(true)
  }, [])

  // Handle menu loading state - hide spinner after menu is fully rendered
  useEffect(() => {
    if (isMenuOpen && isMenuLoading) {
      // Hide spinner after menu animation completes (300ms + small buffer for rendering)
      const timer = setTimeout(() => {
        setIsMenuLoading(false)
      }, 350)
      return () => clearTimeout(timer)
    } else if (!isMenuOpen) {
      // Reset loading state immediately when menu closes
      setIsMenuLoading(false)
    }
  }, [isMenuOpen, isMenuLoading])

  const navigation = [
    { name: t("navigation.home"), href: "/" },
    { name: t("navigation.products"), href: "/produits" },
    { name: t("navigation.categories"), href: "/categories" },
    { name: t("navigation.promotions"), href: "/promotions" },
    { name: t("navigation.packs"), href: "/packs" },
    { name: t("navigation.orders"), href: "/commandes" },
    { name: t("navigation.contact"), href: "/contact" },
  ]

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6 }}
      className="bg-white shadow-lg sticky top-0 z-50"
    >
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link href="/" className={`flex items-center ${isRTL ? "space-x-reverse space-x-3" : "space-x-3"}`}>
            {mounted && clientService?.logoUrl ? (
              <div className="w-12 h-12 rounded-full overflow-hidden shadow-lg btn-hover-lift">
                <img 
                  src={clientService.logoUrl} 
                  alt={clientService.logoAltText || clientService.companyName}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="w-12 h-12 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center shadow-lg btn-hover-lift">
                <span className="text-white font-bold text-lg">AM</span>
              </div>
            )}
            {mounted && clientService?.companyName && (
              <div>
                <span className="text-2xl font-bold text-gray-900">
                  {clientService.companyName}
                </span>
                <div className="text-xs text-yellow-600 font-medium">{t("hero.subtitle")}</div>
              </div>
            )}
          </Link>

          {/* Desktop Navigation */}
          <nav className={`hidden lg:flex ${isRTL ? "space-x-reverse space-x-8" : "space-x-8"}`}>
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="text-gray-700 hover:text-yellow-600 px-3 py-2 text-sm font-medium transition-all duration-300 relative group"
              >
                {item.name}
                <span
                  className={`absolute bottom-0 w-0 h-0.5 bg-yellow-400 group-hover:w-full transition-all duration-300 ${isRTL ? "right-0" : "left-0"}`}
                ></span>
              </Link>
            ))}
          </nav>

          {/* Search Bar */}
          <div className={`hidden xl:flex items-center ${isRTL ? "space-x-reverse space-x-4" : "space-x-4"}`}>
            <div className="relative">
              <Search
                className={`absolute top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 ${isRTL ? "right-3" : "left-3"}`}
              />
              <Input
                type="search"
                placeholder={t("products.searchPlaceholder")}
                className={`w-80 border-gray-200 focus:border-yellow-400 focus:ring-yellow-400 ${isRTL ? "pr-10" : "pl-10"}`}
              />
            </div>
          </div>

          {/* Actions */}
          <div className={`flex items-center ${isRTL ? "space-x-reverse space-x-4" : "space-x-4"}`}>
            <LanguageSwitcher />

            <Button
              variant="ghost"
              size="icon"
              className="hidden md:flex hover:bg-yellow-50 hover:text-yellow-600 btn-hover-lift"
            >
              <Heart className="w-5 h-5" />
            </Button>

            <Link href="/panier">
              <Button
                variant="ghost"
                size="icon"
                className="relative hover:bg-yellow-50 hover:text-yellow-600 btn-hover-lift"
              >
                <ShoppingCart className="w-5 h-5" />
                {cartItemCount > 0 && (
                  <Badge
                    className={`absolute w-6 h-6 flex items-center justify-center p-0 text-xs bg-yellow-400 text-gray-900 hover:bg-yellow-500 ${isRTL ? "-left-2 -top-2" : "-right-2 -top-2"}`}
                  >
                    {cartItemCount}
                  </Badge>
                )}
              </Button>
            </Link>

            <Button
              variant="ghost"
              size="icon"
              className="hidden md:flex hover:bg-yellow-50 hover:text-yellow-600 btn-hover-lift"
            >
              <User className="w-5 h-5" />
            </Button>

            {/* Mobile menu button */}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden hover:bg-yellow-50 btn-hover-lift"
              onClick={() => {
                setIsMenuLoading(true)
                setIsMenuOpen(!isMenuOpen)
              }}
              disabled={isMenuLoading}
            >
              {isMenuLoading ? (
                <LoadingSpinner size="sm" />
              ) : isMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="lg:hidden"
          >
            <div className="px-2 pt-2 pb-6 space-y-1 bg-white border-t border-gray-100">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="text-gray-700 hover:text-yellow-600 hover:bg-yellow-50 block px-4 py-3 text-base font-medium rounded-lg transition-all duration-200"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
              <div className="pt-4 px-4">
                <div className="relative">
                  <Search
                    className={`absolute top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 ${isRTL ? "right-3" : "left-3"}`}
                  />
                  <Input
                    type="search"
                    placeholder={t("common.search")}
                    className={`w-full border-gray-200 focus:border-yellow-400 ${isRTL ? "pr-10" : "pl-10"}`}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </motion.header>
  )
}
