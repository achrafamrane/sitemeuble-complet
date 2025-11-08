"use client"

import type React from "react"
import { useState, useEffect, useMemo } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import Image from "next/image"
import { useAppSelector, useAppDispatch } from "@/lib/hooks"
import { logout } from "@/lib/features/auth/authSlice"
import { setThemeMode } from "@/lib/features/theme/themeSlice"
import { fetchActiveClientService } from "@/lib/features/client-service/clientServiceSlice"
import { ContactStatus } from "@/lib/api/contacts"
import { useTheme } from "next-themes"
import { 
  selectAllNotifications, 
  selectUnreadCount, 
  markAsRead, 
  markAllAsRead, 
  removeNotification, 
  fetchNotifications,
  markNotificationAsReadAsync, 
  markAllNotificationsAsReadAsync, 
  deleteNotificationAsync 
} from "@/lib/features/notifications/notificationsSlice"
import { useOrderNotifications } from "@/hooks/useOrderNotifications"
import { useBrowserNotifications } from "@/hooks/useBrowserNotifications"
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
  Check,
  X,
  Trash2,
  Clock,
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
  const [mounted, setMounted] = useState(false)
  
  // Enable WebSocket notifications
  useOrderNotifications(true)
  
  // Request browser notification permission on mount
  const { requestPermission, permission } = useBrowserNotifications()
  
  // Get notifications from Redux store
  const notifications = useAppSelector(selectAllNotifications)
  const unreadNotificationsCount = useAppSelector(selectUnreadCount)
  const unreadContacts = useMemo(() => contacts.filter((c) => c.status === ContactStatus.UNREAD).length, [contacts])
  
  // Total unread count (notifications + contacts)
  const totalUnreadCount = unreadNotificationsCount + unreadContacts

  useEffect(() => {
    setMounted(true)
    // Fetch notifications from database on mount
    dispatch(fetchNotifications())
  }, [dispatch])

  useEffect(() => {
    // Request browser notification permission when component mounts
    // This allows desktop notifications even when tab is in background
    if (mounted && permission === "default") {
      requestPermission()
    }
  }, [mounted, permission, requestPermission])

  useEffect(() => {
    dispatch(fetchActiveClientService())
  }, [dispatch])

  useEffect(() => {
    if (mounted && themeState.mode) {
      setTheme(themeState.mode)
    }
  }, [themeState.mode, setTheme, mounted])

  // Close sidebar when pathname changes (navigation happens)
  useEffect(() => {
    setSidebarOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!mounted) return
    
    const body = document.body
    body.classList.remove("bg-pattern-dots", "bg-pattern-grid", "bg-gradient-animated")

    if (themeState.backgroundTexture === "dots") {
      body.classList.add("bg-pattern-dots")
    } else if (themeState.backgroundTexture === "grid") {
      body.classList.add("bg-pattern-grid")
    } else if (themeState.backgroundTexture === "gradient") {
      body.classList.add("bg-gradient-animated")
    }
  }, [themeState.backgroundTexture, mounted])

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
    <div className="min-h-screen bg-background transition-smooth" suppressHydrationWarning>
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
          <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
            <SheetTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                className="lg:hidden"
              >
                <Menu className="h-5 w-5" />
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
                      onClick={() => {
                        // Close sidebar immediately when clicking a menu item
                        setSidebarOpen(false)
                      }}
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
                      {totalUnreadCount > 0 && (
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                          className="absolute top-1 right-1 h-5 w-5 rounded-full bg-destructive text-destructive-foreground text-xs flex items-center justify-center font-bold animate-pulse"
                        >
                          {totalUnreadCount > 99 ? "99+" : totalUnreadCount}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </Button>
                </motion.div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-96 max-h-[600px] glass-card overflow-hidden flex flex-col p-0">
                <div className="flex items-center justify-between px-4 py-3 border-b">
                  <DropdownMenuLabel className="p-0 font-semibold">Notifications</DropdownMenuLabel>
                  {totalUnreadCount > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs"
                      onClick={(e) => {
                        e.stopPropagation()
                        dispatch(markAllNotificationsAsReadAsync())
                      }}
                    >
                      Tout marquer comme lu
                    </Button>
                  )}
                </div>
                <div className="flex-1 overflow-y-auto">
                  {notifications.length === 0 && unreadContacts === 0 ? (
                    <div className="p-4 text-center text-sm text-muted-foreground">
                      Aucune notification
                    </div>
                  ) : (
                    <div className="py-2">
                      {/* Contact notifications */}
                      {unreadContacts > 0 && (
                        <div
                          className="px-4 py-3 hover:bg-accent cursor-pointer border-b transition-colors"
                          onClick={() => {
                            window.location.href = "/dashboard/contacts"
                          }}
                        >
                          <div className="flex items-start gap-3">
                            <div className="mt-1 p-2 rounded-full bg-blue-500/10">
                              <Mail className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium">Nouveaux messages</p>
                              <p className="text-xs text-muted-foreground mt-1">
                                Vous avez {unreadContacts} message{unreadContacts > 1 ? "s" : ""} non lu{unreadContacts > 1 ? "s" : ""}
                              </p>
                            </div>
                            <Badge variant="destructive" className="ml-2">
                              {unreadContacts}
                            </Badge>
                          </div>
                        </div>
                      )}
                      
                      {/* Order notifications */}
                      {notifications.map((notification) => (
                        <div
                          key={notification.id}
                          className={`px-4 py-3 hover:bg-accent cursor-pointer border-b transition-colors group ${
                            !notification.read ? "bg-primary/5" : ""
                          }`}
                          onClick={() => {
                            if (!notification.read && typeof notification.id === 'number') {
                              dispatch(markNotificationAsReadAsync(notification.id))
                            } else if (!notification.read) {
                              dispatch(markAsRead(notification.id))
                            }
                            if (notification.orderId) {
                              window.location.href = `/dashboard/orders?orderId=${notification.orderId}`
                            }
                          }}
                        >
                          <div className="flex items-start gap-3">
                            <div className={`mt-1 p-2 rounded-full shrink-0 ${
                              notification.type === "NEW_ORDER" 
                                ? "bg-green-500/10" 
                                : "bg-yellow-500/10"
                            }`}>
                              {notification.type === "NEW_ORDER" ? (
                                <ShoppingCart className="h-4 w-4 text-green-600 dark:text-green-400" />
                              ) : (
                                <Clock className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-sm font-medium">{notification.title}</p>
                                {!notification.read && (
                                  <span className="h-2 w-2 rounded-full bg-primary shrink-0" />
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                                {notification.message}
                              </p>
                              {notification.orderNumber && (
                                <p className="text-xs text-muted-foreground mt-1">
                                  Commande: {notification.orderNumber}
                                </p>
                              )}
                              <p className="text-xs text-muted-foreground mt-1">
                                {new Date(notification.createdAt).toLocaleString("fr-FR", {
                                  day: "2-digit",
                                  month: "short",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 shrink-0 opacity-0 group-hover:opacity-100 hover:bg-destructive/10"
                              onClick={(e) => {
                                e.stopPropagation()
                                if (typeof notification.id === 'number') {
                                  dispatch(deleteNotificationAsync(notification.id))
                                } else {
                                  dispatch(removeNotification(notification.id))
                                }
                              }}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {notifications.length > 0 && (
                  <div className="border-t p-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full text-xs"
                      onClick={() => {
                        window.location.href = "/dashboard/orders"
                      }}
                    >
                      Voir toutes les commandes
                    </Button>
                  </div>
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
