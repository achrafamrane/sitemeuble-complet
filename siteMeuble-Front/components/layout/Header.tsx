"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useSelector } from "react-redux"
import { useTranslation } from "react-i18next"
import { motion, AnimatePresence } from "framer-motion"
import type { RootState } from "@/store/store"
import { Menu, X, ShoppingCart, Search, User, Heart, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { COMPANY_CONFIG } from "@/lib/config"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import LanguageSwitcher from "@/components/ui/LanguageSwitcher"
import { useClientService } from "@/hooks/useClientService"
import LoadingSpinner from "@/components/ui/LoadingSpinner"

export default function Header() {
  const { t, i18n } = useTranslation()
  const pathname = usePathname()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isMenuLoading, setIsMenuLoading] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const cartItemCount = useSelector((state: RootState) => state.cart.itemCount)
  const { clientService } = useClientService()
  const isRTL = i18n.language === "ar"

  useEffect(() => {
    setMounted(true)
  }, [])

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  // Handle menu loading state
  useEffect(() => {
    if (isMenuOpen && isMenuLoading) {
      const timer = setTimeout(() => {
        setIsMenuLoading(false)
      }, 350)
      return () => clearTimeout(timer)
    } else if (!isMenuOpen) {
      setIsMenuLoading(false)
    }
  }, [isMenuOpen, isMenuLoading])

  // Close menu when route changes
  useEffect(() => {
    setIsMenuOpen(false)
  }, [pathname])

  const navigation = [
    { name: t("navigation.home"), href: "/" },
    { name: t("navigation.products"), href: "/produits" },
    { name: t("navigation.categories"), href: "/categories" },
    { name: t("navigation.promotions"), href: "/promotions" },
    { name: t("navigation.packs"), href: "/packs" },
    { name: t("navigation.orders"), href: "/commandes" },
    { name: t("navigation.contact"), href: "/contact" },
  ]

  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/"
    }
    return pathname?.startsWith(href)
  }

  return (
    <>
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-white/95 backdrop-blur-md shadow-lg shadow-yellow-100/20 border-b border-yellow-100/30"
            : "bg-white/80 backdrop-blur-sm shadow-md"
        }`}
      >
        <div className="w-full px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="flex justify-between items-center h-20 lg:h-24">
            {/* Logo */}
            <Link 
              href="/" 
              className={`flex items-center group ${isRTL ? "space-x-reverse space-x-3" : "space-x-3"}`}
            >
              <motion.div
                whileHover={{ scale: 1.05, rotate: 5 }}
                whileTap={{ scale: 0.95 }}
                className="relative"
              >
                {mounted && clientService?.logoUrl ? (
                  <div className="w-14 h-14 lg:w-16 lg:h-16 rounded-2xl overflow-hidden shadow-xl ring-2 ring-yellow-200/50 group-hover:ring-yellow-400/70 transition-all duration-300">
                    <img 
                      src={clientService.logoUrl} 
                      alt={clientService.logoAltText || clientService.companyName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-14 h-14 lg:w-16 lg:h-16 bg-gradient-to-br from-yellow-400 via-yellow-500 to-amber-600 rounded-2xl flex items-center justify-center shadow-xl ring-2 ring-yellow-200/50 group-hover:ring-yellow-400/70 transition-all duration-300">
                    <span className="text-white font-bold text-xl lg:text-2xl">AM</span>
                  </div>
                )}
                <motion.div
                  className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              </motion.div>
              {mounted && clientService?.companyName && (
                <div className="hidden sm:block">
                  <span className="text-xl lg:text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent group-hover:from-yellow-600 group-hover:to-amber-600 transition-all duration-300 pr-5">
                    {clientService.companyName}
                  </span>
                 
                </div>
              )}
            </Link>

            {/* Desktop Navigation */}
            <nav className={`hidden lg:flex items-center ${isRTL ? "space-x-reverse space-x-1" : "space-x-1"}`}>
              {navigation.map((item, index) => {
                const active = isActive(item.href)
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className="relative"
                  >
                    <motion.div
                      initial={{ opacity: 0, y: -20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05, duration: 0.3 }}
                      className={`relative px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
                        active
                          ? "text-yellow-600 bg-yellow-50/80 shadow-sm"
                          : "text-gray-700 hover:text-yellow-600 hover:bg-yellow-50/50"
                      }`}
                    >
                      {item.name}
                      {active && (
                        <motion.div
                          layoutId="activeNav"
                          className="absolute inset-0 bg-gradient-to-r from-yellow-100/60 to-amber-50/60 rounded-xl -z-10"
                          initial={false}
                          transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                        />
                      )}
                    </motion.div>
                  </Link>
                )
              })}
            </nav>

            {/* Actions */}
            <div className={`flex items-center ${isRTL ? "space-x-reverse space-x-2" : "space-x-2"}`}>
              {/* Search Button (Mobile/Tablet) */}
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden hover:bg-yellow-50 hover:text-yellow-600 btn-hover-lift relative"
                onClick={() => setSearchOpen(!searchOpen)}
              >
                <Search className="w-5 h-5" />
              </Button>

              {/* Search Bar (Desktop) */}
              <div className={`hidden xl:flex items-center ${isRTL ? "mr-4" : "mr-4"}`}>
                <motion.div
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 280, opacity: 1 }}
                  transition={{ delay: 0.3, duration: 0.4 }}
                  className="relative"
                >
                  <Search
                    className={`absolute top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 ${isRTL ? "right-3" : "left-3"}`}
                  />
                  <Input
                    type="search"
                    placeholder={t("products.searchPlaceholder")}
                    className={`w-full border-gray-200 bg-gray-50/50 focus:bg-white focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/20 rounded-xl transition-all duration-300 ${isRTL ? "pr-10" : "pl-10"}`}
                  />
                </motion.div>
              </div>

              <LanguageSwitcher />

              <Button
                variant="ghost"
                size="icon"
                className="hidden md:flex hover:bg-yellow-50 hover:text-yellow-600 btn-hover-lift relative group"
              >
                <Heart className="w-5 h-5 transition-transform duration-300 group-hover:scale-110 group-hover:fill-yellow-400" />
              </Button>

              <Link href="/panier">
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative hover:bg-yellow-50 hover:text-yellow-600 btn-hover-lift group"
                >
                  <ShoppingCart className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
                  {cartItemCount > 0 && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className={`absolute ${isRTL ? "-left-1 -top-1" : "-right-1 -top-1"}`}
                    >
                      <Badge className="w-6 h-6 flex items-center justify-center p-0 text-xs font-bold bg-gradient-to-r from-yellow-400 to-amber-500 text-white shadow-lg ring-2 ring-white">
                        {cartItemCount > 99 ? "99+" : cartItemCount}
                      </Badge>
                    </motion.div>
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
                className="lg:hidden hover:bg-yellow-50 hover:text-yellow-600 btn-hover-lift relative"
                onClick={() => {
                  setIsMenuLoading(true)
                  setIsMenuOpen(!isMenuOpen)
                }}
                disabled={isMenuLoading}
              >
                <AnimatePresence mode="wait">
                  {isMenuLoading ? (
                    <motion.div
                      key="loading"
                      initial={{ opacity: 0, rotate: -90 }}
                      animate={{ opacity: 1, rotate: 0 }}
                      exit={{ opacity: 0, rotate: 90 }}
                    >
                      <LoadingSpinner size="sm" />
                    </motion.div>
                  ) : isMenuOpen ? (
                    <motion.div
                      key="close"
                      initial={{ opacity: 0, rotate: -90 }}
                      animate={{ opacity: 1, rotate: 0 }}
                      exit={{ opacity: 0, rotate: 90 }}
                    >
                      <X className="w-6 h-6" />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="menu"
                      initial={{ opacity: 0, rotate: 90 }}
                      animate={{ opacity: 1, rotate: 0 }}
                      exit={{ opacity: 0, rotate: -90 }}
                    >
                      <Menu className="w-6 h-6" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="lg:hidden border-t border-gray-100 px-4 py-3"
            >
              <div className="relative">
                <Search
                  className={`absolute top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 ${isRTL ? "right-3" : "left-3"}`}
                />
                <Input
                  type="search"
                  placeholder={t("products.searchPlaceholder")}
                  className={`w-full border-gray-200 bg-gray-50 focus:bg-white focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/20 rounded-xl ${isRTL ? "pr-10" : "pl-10"}`}
                  autoFocus
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="lg:hidden overflow-hidden"
            >
              <div className="px-4 pt-4 pb-6 space-y-2 bg-gradient-to-b from-white to-yellow-50/30 border-t border-yellow-100/50">
                {navigation.map((item, index) => {
                  const active = isActive(item.href)
                  return (
                    <motion.div
                      key={item.name}
                      initial={{ opacity: 0, x: isRTL ? 20 : -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05, duration: 0.3 }}
                    >
                      <Link
                        href={item.href}
                        className={`block px-4 py-3 text-base font-semibold rounded-xl transition-all duration-200 ${
                          active
                            ? "bg-gradient-to-r from-yellow-100 to-amber-50 text-yellow-700 shadow-sm"
                            : "text-gray-700 hover:bg-yellow-50 hover:text-yellow-600"
                        }`}
                        onClick={() => setIsMenuOpen(false)}
                      >
                        {item.name}
                      </Link>
                    </motion.div>
                  )
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>
    </>
  )
}
