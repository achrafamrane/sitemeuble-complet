"use client"
import { useState, useEffect } from "react"
import { useAppSelector, useAppDispatch } from "@/lib/hooks"
import { fetchActivePromotionsCount } from "@/lib/features/promotions/promotionsSlice"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ModernCard, StatCard, ModuleHeader } from "@/components/ui/modern-card"
import { Package, FolderTree, ShoppingCart, Truck, Tag, TrendingUp, Loader2, LayoutDashboard, DollarSign } from "lucide-react"
import { moduleColors } from "@/lib/moduleColors"
import {
  Bar,
  BarChart,
  Line,
  LineChart,
  Pie,
  PieChart,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Legend,
} from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

export default function DashboardPage() {
  const dispatch = useAppDispatch()
  const products = useAppSelector((state) => state.products.items)
  const categories = useAppSelector((state) => state.categories.items)
  const orders = useAppSelector((state) => state.orders.items)
  const deliveries = useAppSelector((state) => state.deliveries.items)
  const activePromotionsCount = useAppSelector((state) => state.promotions.activeCount)

  const [mounted, setMounted] = useState(false)
  const [today, setToday] = useState("")
  const [thisMonth, setThisMonth] = useState("")

  useEffect(() => {
    setMounted(true)
    const now = new Date()
    setToday(now.toISOString().split("T")[0])
    setThisMonth(now.toISOString().slice(0, 7))
    // Fetch active promotions count from backend
    dispatch(fetchActivePromotionsCount())
  }, [dispatch])

  // Calculate stats
  const totalProducts = products.length
  const activeProducts = products.filter((p) => p.status === "active").length
  const totalCategories = categories.filter((c) => c.active).length

  const todayOrders = orders.filter((o) => o.date && o.date.startsWith(today))
  const totalOrdersToday = todayOrders.length
  const revenueToday = todayOrders.reduce((sum, o) => sum + o.total, 0)

  const monthOrders = orders.filter((o) => o.date && o.date.startsWith(thisMonth))
  const totalOrdersMonth = monthOrders.length
  const revenueMonth = monthOrders.reduce((sum, o) => sum + o.total, 0)

  // Sales by month (mock data for chart)
  const salesByMonth = [
    { month: "Jan", sales: 120000 },
    { month: "Fév", sales: 150000 },
    { month: "Mar", sales: 180000 },
    { month: "Avr", sales: 160000 },
    { month: "Mai", sales: 200000 },
    { month: "Juin", sales: 220000 },
    { month: "Juil", sales: 190000 },
    { month: "Août", sales: 210000 },
    { month: "Sep", sales: 240000 },
    { month: "Oct", sales: revenueMonth },
  ]

  // Orders by day (last 7 days)
  const ordersByDay = [
    { day: "Lun", orders: 5 },
    { day: "Mar", orders: 8 },
    { day: "Mer", orders: 6 },
    { day: "Jeu", orders: 10 },
    { day: "Ven", orders: 7 },
    { day: "Sam", orders: 12 },
    { day: "Dim", orders: totalOrdersToday },
  ]

  // Deliveries by region
  const deliveriesByRegion = deliveries.map((d) => ({
    region: d.region,
    total: d.total,
  }))

  // Top products (mock data)
  const topProducts = [
    { name: "Canapé Moderne", sales: 45 },
    { name: "Table Basse", sales: 38 },
    { name: "Fauteuil Relax", sales: 32 },
    { name: "Bibliothèque", sales: 28 },
  ]

  const COLORS = ["hsl(var(--primary))", "hsl(var(--secondary))", "hsl(var(--accent))", "hsl(var(--muted))"]

  // Prevent hydration mismatch by not rendering until mounted on client
  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <ModuleHeader
        title="Tableau de bord"
        description="Vue d'ensemble de votre boutique"
        icon={LayoutDashboard}
        gradient={moduleColors.dashboard.bg}
      />

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <ModernCard
          title="Produits"
          value={totalProducts}
          description={`${activeProducts} actifs`}
          icon={Package}
          gradient={moduleColors.products.bg}
          trend={{ value: 12, isPositive: true }}
        />
        <ModernCard
          title="Commandes Aujourd'hui"
          value={totalOrdersToday}
          description={`${revenueToday.toLocaleString()} DA`}
          icon={ShoppingCart}
          gradient={moduleColors.orders.bg}
          trend={{ value: 8, isPositive: true }}
        />
        <ModernCard
          title="Revenu du Mois"
          value={`${Math.round(revenueMonth / 1000)}K DA`}
          description={`${totalOrdersMonth} commandes`}
          icon={DollarSign}
          gradient={moduleColors.dashboard.bg}
          trend={{ value: 15, isPositive: true }}
        />
        <ModernCard
          title="Promotions Actives"
          value={activePromotionsCount}
          description="En cours"
          icon={Tag}
          gradient={moduleColors.promotions.bg}
        />
      </div>

      {/* Charts Section */}
      <div className="grid gap-6 md:grid-cols-2">
        <StatCard
          title="Ventes Mensuelles"
          value={`${Math.round(revenueMonth / 1000)}K DA`}
          icon={TrendingUp}
          description="Évolution sur les 10 derniers mois"
          gradient={moduleColors.dashboard.bg}
        >
          <div className="h-[200px] mt-4">
            <ChartContainer
              config={{
                sales: {
                  label: "Ventes",
                  color: "hsl(var(--primary))",
                },
              }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={salesByMonth}>
                  <XAxis dataKey="month" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line type="monotone" dataKey="sales" stroke="hsl(var(--primary))" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>
        </StatCard>

        <StatCard
          title="Commandes Hebdomadaires"
          value={totalOrdersToday}
          icon={ShoppingCart}
          description="7 derniers jours"
          gradient={moduleColors.orders.bg}
        >
          <div className="h-[200px] mt-4">
            <ChartContainer
              config={{
                orders: {
                  label: "Commandes",
                  color: "hsl(45 100% 51%)",
                },
              }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ordersByDay}>
                  <XAxis dataKey="day" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="orders" fill="hsl(45 100% 51%)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>
        </StatCard>
      </div>

      {/* Regional Stats */}
      <div className="grid gap-6 md:grid-cols-2">
        <StatCard
          title="Livraisons par Région"
          value={deliveries.length}
          icon={Truck}
          description="Zones de livraison"
          gradient={moduleColors.deliveries.bg}
        >
          <div className="h-[250px] mt-4">
            <ChartContainer
              config={{
                total: {
                  label: "Total",
                  color: "hsl(var(--primary))",
                },
              }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={deliveriesByRegion}
                    dataKey="total"
                    nameKey="region"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {deliveriesByRegion.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>
        </StatCard>

        <StatCard
          title="Produits les Plus Vendus"
          value={topProducts[0]?.sales || 0}
          icon={Package}
          description="Top ventes"
          gradient={moduleColors.products.bg}
        >
          <div className="h-[250px] mt-4">
            <ChartContainer
              config={{
                sales: {
                  label: "Ventes",
                  color: "hsl(var(--primary))",
                },
              }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topProducts} layout="vertical">
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={120} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="sales" fill="hsl(var(--primary))" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>
        </StatCard>
      </div>
    </div>
  )
}
