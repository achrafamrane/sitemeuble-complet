"use client"

import type React from "react"
import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { useAppSelector, useAppDispatch } from "@/lib/hooks"
import { logout } from "@/lib/features/auth/authSlice"
import { setThemeMode, type ThemeMode } from "@/lib/features/theme/themeSlice"
import { fetchActiveClientService, fetchClientServices } from "@/lib/features/client-service/clientServiceSlice"
import { API_CONFIG } from "@/lib/api/config"
import { useTheme } from "next-themes"
import { 
  selectAllNotifications, 
  selectUnreadCount, 
  selectNewOrderNotifications,
  markAsRead, 
  markAllAsRead, 
  removeNotification, 
  fetchAllNotifications,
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
  DropdownMenuGroup,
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
  User,
  ShieldCheck
} from "lucide-react"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"
import { moduleColors, type ModuleName } from "@/lib/moduleColors"

const navigationItems = [
  { name: "Tableau de bord", href: "/dashboard", icon: LayoutDashboard },
  { name: "Commandes", href: "/dashboard/orders", icon: ShoppingCart },
  { name: "Livraisons", href: "/dashboard/deliveries", icon: Truck },
  { name: "Produits", href: "/dashboard/products", icon: Package },
  { name: "Catégories", href: "/dashboard/categories", icon: FolderTree },
  { name: "Packs", href: "/dashboard/packs", icon: PackageOpen },
  { name: "Couleurs", href: "/dashboard/colors", icon: Palette },
  { name: "Promotions", href: "/dashboard/promotions", icon: Tag },
  { name: "Jours de livraison", href: "/dashboard/delivery-days", icon: Calendar },
  { name: "Prix de livraison", href: "/dashboard/delivery-prices", icon: DollarSign },
  { name: "Avis", href: "/dashboard/reviews", icon: Star },
  // { name: "Campagnes", href: "/dashboard/campaigns", icon: Megaphone },
  { name: "Contacts", href: "/dashboard/contacts", icon: Mail },
  { name: "Service Client", href: "/dashboard/client-service", icon: Building2 },
  { name: "Réseaux Sociaux", href: "/dashboard/social-media", icon: Share2 },
  { name: "Meta Pixels & CAPI", href: "/dashboard/meta-pixels", icon: ShieldCheck },
  { name: "Utilisateurs", href: "/dashboard/users", icon: User },
  // { name: "Paramètres", href: "/dashboard/settings", icon: Settings },
]

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch()
  const pathname = usePathname()
  const { theme, setTheme } = useTheme()
  
  // Auth state
  const { user } = useAppSelector((state) => state.auth)
  
  // Client service state
  const { activeService: clientService, items: clientServices } = useAppSelector((state) => state.clientService)
  const currentService = clientService || (clientServices && clientServices.length > 0 ? clientServices[0] : null)
  
  const logoUrl = currentService?.logoUrl
    ? (currentService.logoUrl.startsWith("http://") ||
       currentService.logoUrl.startsWith("https://") ||
       currentService.logoUrl.startsWith("data:")
      ? currentService.logoUrl
      : `${API_CONFIG.BASE_URL}${currentService.logoUrl.startsWith("/") ? "" : "/"}${currentService.logoUrl}`)
    : null
  
  // Notifications state
  const notifications = useAppSelector(selectAllNotifications)
  const unreadCount = useAppSelector(selectUnreadCount)
  const newOrderNotifications = useAppSelector(selectNewOrderNotifications)
  
  // Theme state
  const { mode: themeMode } = useAppSelector((state) => state.theme)
  
  // Order notifications hook
  useOrderNotifications()
  useBrowserNotifications()
  
  const [mounted, setMounted] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [notificationPanelOpen, setNotificationPanelOpen] = useState(false)
  
  useEffect(() => {
    setMounted(true)
  }, [])
  
  // Fetch active client service on mount
  useEffect(() => {
    dispatch(fetchActiveClientService())
    dispatch(fetchClientServices())
  }, [dispatch])
  
  // Fetch all notifications on mount
  useEffect(() => {
    dispatch(fetchAllNotifications())
  }, [dispatch])
  
  // Update theme mode in store when theme changes
  useEffect(() => {
    if (theme) {
      dispatch(setThemeMode(theme as ThemeMode))
    }
  }, [theme, dispatch])
  
  // Handle logout
  const handleLogout = () => {
    dispatch(logout())
  }
  
  // Handle theme toggle
  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark")
  }
  
  // Mark notification as read
  const markNotificationRead = (id: number | string) => {
    if (typeof id === "number") {
      dispatch(markNotificationAsReadAsync(id))
    }
  }
  
  // Mark all notifications as read
  const markAllNotificationsRead = () => {
    dispatch(markAllNotificationsAsReadAsync())
  }
  
  // Delete notification
  const deleteNotification = (id: number | string) => {
    if (typeof id === "number") {
      dispatch(deleteNotificationAsync(id))
    }
  }
  
  // Get module color based on current path
  const getActiveModuleColor = (): ModuleName => {
    if (pathname?.startsWith("/dashboard/orders")) return "orders"
    if (pathname?.startsWith("/dashboard/deliveries")) return "deliveries"
    if (pathname?.startsWith("/dashboard/products")) return "products"
    if (pathname?.startsWith("/dashboard/categories")) return "categories"
    if (pathname?.startsWith("/dashboard/packs")) return "packs"
    if (pathname?.startsWith("/dashboard/colors")) return "colors"
    if (pathname?.startsWith("/dashboard/promotions")) return "promotions"
    if (pathname?.startsWith("/dashboard/delivery-days")) return "delivery-days"
    if (pathname?.startsWith("/dashboard/delivery-prices")) return "delivery-prices"
    if (pathname?.startsWith("/dashboard/reviews")) return "reviews"
    if (pathname?.startsWith("/dashboard/campaigns")) return "campaigns"
    if (pathname?.startsWith("/dashboard/contacts")) return "contacts"
    if (pathname?.startsWith("/dashboard/client-service")) return "client-service"
    if (pathname?.startsWith("/dashboard/social-media")) return "social-media"
    if (pathname?.startsWith("/dashboard/meta-pixels")) return "social-media"
    if (pathname?.startsWith("/dashboard/settings")) return "settings"
    return "dashboard"
  }
  
  const activeModule = getActiveModuleColor()
  const moduleColor = moduleColors[activeModule]
  
  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-64 transform bg-white dark:bg-gray-800 shadow-lg transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:shadow-none ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
            <Link href="/dashboard" className="flex items-center space-x-3 min-w-0">
              {logoUrl ? (
                <div className="relative h-9 w-9 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 shrink-0 bg-white dark:bg-gray-800 shadow-sm">
                  <Image
                    src={logoUrl}
                    alt={currentService?.logoAltText || currentService?.companyName || "Logo"}
                    fill
                    className="object-contain p-0.5"
                    unoptimized
                    sizes="36px"
                  />
                </div>
              ) : (
                <div className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-600 shrink-0">
                  <Sofa className="h-6 w-6" />
                </div>
              )}
              <span className="text-lg font-bold text-gray-900 dark:text-white truncate">
                {currentService?.companyName || "Amrane Meuble"}
              </span>
            </Link>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden shrink-0"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
          
          {/* Navigation */}
          <nav className="flex-1 px-2 py-4 overflow-y-auto">
            <ul className="space-y-1">
              {navigationItems.map((item) => {
                const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname?.startsWith(item.href))
                const Icon = item.icon
                
                return (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors",
                        isActive
                          ? `bg-gradient-to-r ${moduleColor.bg} text-white shadow-md`
                          : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
                      )}
                      onClick={() => setSidebarOpen(false)}
                    >
                      <Icon className="h-5 w-5 mr-3" />
                      {item.name}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
          
          {/* Sidebar footer - removed user profile and logout button */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            {/* Placeholder for sidebar footer */}
          </div>
        </div>
      </aside>
      
      {/* Main content */}
      <div className="flex flex-col flex-1 w-full">
        {/* Header */}
        <header className="z-10 py-4 bg-white shadow-sm dark:bg-gray-800">
          <div className="flex items-center justify-between px-6">
            {/* Mobile menu button & logo */}
            <div className="flex items-center space-x-2 lg:hidden">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="h-6 w-6" />
              </Button>
              <Link href="/dashboard" className="flex items-center space-x-2">
                {logoUrl ? (
                  <div className="relative h-7 w-7 rounded-md overflow-hidden border border-gray-200 dark:border-gray-700 shrink-0 bg-white dark:bg-gray-800 shadow-sm">
                    <Image
                      src={logoUrl}
                      alt={currentService?.logoAltText || currentService?.companyName || "Logo"}
                      fill
                      className="object-contain p-0.5"
                      unoptimized
                      sizes="28px"
                    />
                  </div>
                ) : (
                  <Sofa className="h-5 w-5 text-amber-600" />
                )}
                <span className="text-sm font-bold text-gray-900 dark:text-white truncate max-w-[120px]">
                  {currentService?.companyName || "Amrane"}
                </span>
              </Link>
            </div>
            
            {/* Search */}
            <div className="relative flex-1 max-w-md mx-4">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <Input
                type="text"
                placeholder="Rechercher..."
                className="pl-10 w-full"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            {/* Right side */}
            <div className="flex items-center space-x-4">
              {/* Theme toggle */}
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                className="relative"
                suppressHydrationWarning
              >
                {mounted && themeMode === "dark" ? (
                  <Sun className="h-5 w-5" />
                ) : (
                  <Moon className="h-5 w-5" />
                )}
                <span className="sr-only">Toggle theme</span>
              </Button>
              
              {/* Notifications */}
              <DropdownMenu open={notificationPanelOpen} onOpenChange={setNotificationPanelOpen}>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="relative">
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                      <Badge className="absolute -top-1 -right-1 h-5 w-5 justify-center rounded-full p-0 text-xs">
                        {unreadCount}
                      </Badge>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80">
                  <DropdownMenuLabel className="flex justify-between items-center">
                    <span>Notifications</span>
                    {unreadCount > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 text-xs"
                        onClick={markAllNotificationsRead}
                      >
                        Tout marquer comme lu
                      </Button>
                    )}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="py-4 px-2 text-center text-sm text-gray-500">
                        Aucune notification
                      </div>
                    ) : (
                      notifications.map((notification) => (
                        <DropdownMenuItem
                          key={notification.id}
                          className="flex flex-col items-start p-3"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex w-full justify-between">
                            <p className={`text-sm font-medium ${!notification.read ? 'text-amber-600' : 'text-gray-900 dark:text-white'}`}>
                              {notification.title}
                            </p>
                            <div className="flex space-x-1">
                              {!notification.read && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-5 w-5"
                                  onClick={() => markNotificationRead(notification.id)}
                                >
                                  <Check className="h-3 w-3" />
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-5 w-5"
                                onClick={() => deleteNotification(notification.id)}
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            {notification.message}
                          </p>
                          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1" suppressHydrationWarning>
                            {new Date(notification.createdAt).toLocaleString('fr-FR')}
                          </p>
                        </DropdownMenuItem>
                      ))
                    )}
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>
              
              {/* User profile dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100">
                        {user?.name?.charAt(0)?.toUpperCase() || "A"}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {user?.name || "Administrateur"}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground">
                        Admin
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <Button
                      variant="ghost"
                      className="w-full justify-start"
                      onClick={handleLogout}
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Déconnexion</span>
                    </Button>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              
              {/* Client service status */}
              <div className="hidden md:flex items-center space-x-2 px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-700">
                <div className={`h-2 w-2 rounded-full ${clientService?.active ? 'bg-green-500' : 'bg-red-500'}`} />
                <span className="text-sm font-medium">
                  Service client: {clientService?.active ? 'En ligne' : 'Hors ligne'}
                </span>
              </div>
            </div>
          </div>
        </header>
        
        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6 bg-gray-50 dark:bg-gray-900">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  )
}