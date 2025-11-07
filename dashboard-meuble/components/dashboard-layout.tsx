"use client"

import type React from "react"
import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import Image from "next/image"
import { useAppSelector, useAppDispatch } from "@/lib/hooks"
import { logout } from "@/lib/features/auth/authSlice"
import { setThemeMode } from "@/lib/features/theme/themeSlice"
import { fetchActiveClientService } from "@/lib/features/client-service/clientServiceSlice"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import {
  LayoutDashboard,
  Package,
  FolderTree,
  PackageOpen,
  Mail,
  ShoppingCart,
  Truck,
  Calendar,
  Megaphone,
  Tag,
  Share2,
  Settings,
  Search,
  Bell,
  Moon,
  Sun,
  Menu,
  LogOut,
  Sofa,
  Building2,
  DollarSign,
  Palette,
  Star,
  Loader2,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"
import { moduleColors, getModuleColor, type ModuleName } from "@/lib/moduleColors"

const navigation = [
  { name: "Tableau de bord", href: "/dashboard", icon: LayoutDashboard, module: "dashboard" as ModuleName },
  { name: "Produits", href: "/dashboard/products", icon: Package, module: "products" as ModuleName },
  { name: "Catégories", href: "/dashboard/categories", icon: FolderTree, module: "categories" as ModuleName },
  { name: "Couleurs", href: "/dashboard/colors", icon: Palette, module: "colors" as ModuleName },
  { name: "Packs", href: "/dashboard/packs", icon: PackageOpen, module: "packs" as ModuleName },
  { name: "Contacts", href: "/dashboard/contacts", icon: Mail, badge: true, module: "contacts" as ModuleName },
  { name: "Commandes", href: "/dashboard/orders", icon: ShoppingCart, module: "orders" as ModuleName },
  { name: "Avis", href: "/dashboard/reviews", icon: Star, module: "reviews" as ModuleName },
  { name: "Livraisons", href: "/dashboard/deliveries", icon: Truck, module: "deliveries" as ModuleName },
  { name: "Jours de livraison", href: "/dashboard/delivery-days", icon: Calendar, module: "delivery-days" as ModuleName },
  { name: "Prix de livraison", href: "/dashboard/delivery-prices", icon: DollarSign, module: "delivery-prices" as ModuleName },
  { name: "Campagnes", href: "/dashboard/campaigns", icon: Megaphone, module: "campaigns" as ModuleName },
  { name: "Promotions", href: "/dashboard/promotions", icon: Tag, module: "promotions" as ModuleName },
  { name: "Réseaux sociaux", href: "/dashboard/social-media", icon: Share2, module: "social-media" as ModuleName },
  { name: "Service Client", href: "/dashboard/client-service", icon: Building2, module: "client-service" as ModuleName },
  { name: "Paramètres", href: "/dashboard/settings", icon: Settings, module: "settings" as ModuleName },
]

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const dispatch = useAppDispatch()
  const user = useAppSelector((state) => state.auth.user)
  const contacts = useAppSelector((state) => state.contacts.items)
  const themeState = useAppSelector((state) => state.theme)
  const activeService = useAppSelector((state) => state.clientService.activeService)
  const { theme, setTheme } = useTheme()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isMenuLoading, setIsMenuLoading] = useState(false)

  const unreadContacts = contacts.filter((c) => c.status === "unread").length

  useEffect(() => {
    dispatch(fetchActiveClientService())
  }, [dispatch])

  useEffect(() => {
    setTheme(themeState.mode)
  }, [themeState.mode, setTheme])

  // Handle menu loading state - hide spinner after menu is fully rendered
  useEffect(() => {
    if (sidebarOpen && isMenuLoading) {
      // Hide spinner after menu animation completes (Sheet animation is typically 300ms)
      const timer = setTimeout(() => {
        setIsMenuLoading(false)
      }, 350)
      return () => clearTimeout(timer)
    } else if (!sidebarOpen) {
      // Reset loading state immediately when menu closes
      setIsMenuLoading(false)
    }
  }, [sidebarOpen, isMenuLoading])

  useEffect(() => {
    const body = document.body
    body.classList.remove("bg-pattern-dots", "bg-pattern-grid", "bg-gradient-animated")

    if (themeState.backgroundTexture === "dots") {
      body.classList.add("bg-pattern-dots")
    } else if (themeState.backgroundTexture === "grid") {
      body.classList.add("bg-pattern-grid")
    } else if (themeState.backgroundTexture === "gradient") {
      body.classList.add("bg-gradient-animated")
    }
  }, [themeState.backgroundTexture])

  const handleLogout = () => {
    dispatch(logout())
    window.location.href = "/login"
  }

  const cycleTheme = () => {
    const modes = ["light", "dark"] as const
    const currentIndex = modes.indexOf(themeState.mode)
    const nextMode = modes[(currentIndex + 1) % modes.length]
    dispatch(setThemeMode(nextMode))
  }

  const getThemeIcon = () => {
    if (themeState.mode === "dark") return <Sun className="h-5 w-5" />
    return <Moon className="h-5 w-5" />
  }

  return (
    <div className="min-h-screen bg-background transition-smooth">
      {/* Sidebar - Desktop */}
      <motion.aside
        initial={false}
        animate={{ x: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-72 lg:flex-col border-r border-border/50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-lg"
      >
        <motion.div
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex h-16 items-center gap-3 border-b border-border px-6"
        >
          {activeService?.logoUrl ? (
            <div className="relative w-10 h-10 rounded-xl overflow-hidden shadow-lg">
              <Image
                src={activeService.logoUrl}
                alt={activeService.logoAltText || activeService.companyName || "Company Logo"}
                fill
                className="object-cover"
              />
            </div>
          ) : (
            <div className="bg-gradient-primary text-primary-foreground p-2 rounded-xl shadow-lg">
              <Sofa className="h-6 w-6" />
            </div>
          )}
          <div>
            <h1 className="text-xl font-serif font-semibold">{activeService?.companyName || ""}</h1>
            <p className="text-xs text-muted-foreground">Admin Dashboard</p>
          </div>
        </motion.div>

        <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto dashboard-scroll">
          {navigation.map((item, index) => {
            const isActive = pathname === item.href
            const Icon = item.icon
            const colors = moduleColors[item.module]
            return (
              <motion.div
                key={item.name}
                initial={false}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.05 * index }}
              >
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-300 relative group",
                    isActive
                      ? cn("text-white shadow-lg", `bg-gradient-to-r ${colors.bg}`)
                      : cn("text-muted-foreground hover:text-foreground", colors.hover),
                  )}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeNav"
                      className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent rounded-xl"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                  <Icon className={cn("h-5 w-5 shrink-0 relative z-10", isActive && "drop-shadow-sm")} />
                  <span className="flex-1 relative z-10">{item.name}</span>
                  {item.badge && unreadContacts > 0 && (
                    <Badge variant="destructive" className="h-5 min-w-5 px-1 text-xs animate-pulse relative z-10">
                      {unreadContacts}
                    </Badge>
                  )}
                </Link>
              </motion.div>
            )
          })}
        </nav>
      </motion.aside>

      {/* Main Content */}
      <div className="lg:pl-72">
        <motion.header
          initial={false}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b border-border/50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-sm px-4 lg:px-6"
        >
          {/* Mobile Menu */}
          <Sheet open={sidebarOpen} onOpenChange={(open) => {
            if (open) {
              setIsMenuLoading(true)
            }
            setSidebarOpen(open)
          }}>
            <SheetTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                className="lg:hidden"
                disabled={isMenuLoading}
                onClick={() => setIsMenuLoading(true)}
              >
                {isMenuLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0">
              <div className="flex h-16 items-center gap-3 border-b border-border px-6">
                {activeService?.logoUrl ? (
                  <div className="relative w-10 h-10 rounded-xl overflow-hidden shadow-lg">
                    <Image
                      src={activeService.logoUrl}
                      alt={activeService.logoAltText || activeService.companyName || "Company Logo"}
                      fill
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="bg-gradient-primary text-primary-foreground p-2 rounded-xl shadow-lg">
                    <Sofa className="h-6 w-6" />
                  </div>
                )}
                <div>
                  <h1 className="text-xl font-serif font-semibold">{activeService?.companyName || ""}</h1>
                  <p className="text-xs text-muted-foreground">Admin Dashboard</p>
                </div>
              </div>
              <nav className="flex-1 space-y-1 px-3 py-4 dashboard-scroll">
                {navigation.map((item) => {
                  const isActive = pathname === item.href
                  const Icon = item.icon
                  const colors = moduleColors[item.module]
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-300",
                        isActive
                          ? cn("text-white shadow-lg", `bg-gradient-to-r ${colors.bg}`)
                          : cn("text-muted-foreground hover:text-foreground", colors.hover),
                      )}
                    >
                      <Icon className={cn("h-5 w-5 shrink-0", isActive && "drop-shadow-sm")} />
                      <span className="flex-1">{item.name}</span>
                      {item.badge && unreadContacts > 0 && (
                        <Badge variant="destructive" className="h-5 min-w-5 px-1 text-xs">
                          {unreadContacts}
                        </Badge>
                      )}
                    </Link>
                  )
                })}
              </nav>
            </SheetContent>
          </Sheet>

          {/* Search */}
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Rechercher..."
                className="pl-9 bg-background/50 backdrop-blur-sm border-border/50 focus:border-primary transition-all duration-300"
              />
            </div>
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center gap-2">
            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
              <Button variant="ghost" size="icon" onClick={cycleTheme} className="transition-smooth">
                {getThemeIcon()}
              </Button>
            </motion.div>

            {/* Notifications */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
                  <Button variant="ghost" size="icon" className="relative transition-smooth">
                    <Bell className="h-5 w-5" />
                    <AnimatePresence>
                      {unreadContacts > 0 && (
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                          className="absolute top-1 right-1 h-2 w-2 rounded-full bg-destructive animate-pulse"
                        />
                      )}
                    </AnimatePresence>
                  </Button>
                </motion.div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80 glass-card">
                <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {unreadContacts > 0 ? (
                  <DropdownMenuItem>
                    <div className="flex flex-col gap-1">
                      <p className="text-sm font-medium">Nouveaux messages</p>
                      <p className="text-xs text-muted-foreground">
                        Vous avez {unreadContacts} message{unreadContacts > 1 ? "s" : ""} non lu
                        {unreadContacts > 1 ? "s" : ""}
                      </p>
                    </div>
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem>
                    <p className="text-sm text-muted-foreground">Aucune notification</p>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button variant="ghost" className="gap-2 transition-smooth">
                    <Avatar className="h-8 w-8 ring-2 ring-primary/20">
                      <AvatarFallback className="bg-gradient-primary text-primary-foreground">
                        {user?.name.charAt(0) || "A"}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden md:inline text-sm">{user?.name}</span>
                  </Button>
                </motion.div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="glass-card">
                <DropdownMenuLabel>Mon compte</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Déconnexion
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </motion.header>

        <motion.main
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="p-4 lg:p-8 min-h-[calc(100vh-4rem)] bg-gradient-to-br from-slate-50 via-white to-yellow-50/30 dark:from-slate-950 dark:via-slate-900 dark:to-yellow-950/10"
        >
          <div className="max-w-[1800px] mx-auto animate-fade-in-up">
            {children}
          </div>
        </motion.main>
      </div>
    </div>
  )
}
