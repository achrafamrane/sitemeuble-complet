"use client"
import { useState, useEffect } from "react"
import { useAppSelector, useAppDispatch } from "@/lib/hooks"
import { fetchActivePromotionsCount } from "@/lib/features/promotions/promotionsSlice"
import { fetchProductsStatistics, fetchTopSellingProducts } from "@/lib/features/products/productsSlice"
import { fetchTodayOrdersStatistics, fetchMonthOrdersStatistics, fetchYearOrdersStatistics, fetchMonthlySales } from "@/lib/features/orders/ordersSlice"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ModernCard, StatCard, ModuleHeader } from "@/components/ui/modern-card"
import { Package, FolderTree, ShoppingCart, Truck, Tag, TrendingUp, Loader2, LayoutDashboard, DollarSign, Calendar, Award, Crown } from "lucide-react"
import { moduleColors } from "@/lib/moduleColors"
import {
  Bar,
  BarChart,
  Line,
  LineChart,
  Area,
  AreaChart,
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
  const categories = useAppSelector((state) => state.categories.items)
  const deliveries = useAppSelector((state) => state.deliveries.items)
  const activePromotionsCount = useAppSelector((state) => state.promotions.activeCount)
  const productsStatistics = useAppSelector((state) => state.products.statistics)
  const topSellingProducts = useAppSelector((state) => state.products.topSelling)
  const todayOrdersStatistics = useAppSelector((state) => state.orders.todayStatistics)
  const monthOrdersStatistics = useAppSelector((state) => state.orders.monthStatistics)
  const yearOrdersStatistics = useAppSelector((state) => state.orders.yearStatistics)
  const monthlySales = useAppSelector((state) => state.orders.monthlySales)

  // Format exact amount for display
  const formatExactAmount = (amount: number): string => {
    if (amount === 0) return "0 DA"
    if (amount < 1000) return `${amount.toLocaleString('fr-FR')} DA`
    if (amount % 1000 === 0) {
      return `${(amount / 1000).toLocaleString('fr-FR')}K DA`
    }
    // If not exact thousands, show with 1 decimal place
    return `${(amount / 1000).toFixed(1).replace('.', ',')}K DA`
  }

  const [mounted, setMounted] = useState(false)
  const [today, setToday] = useState("")
  const [thisMonth, setThisMonth] = useState("")

  useEffect(() => {
    setMounted(true)
    const now = new Date()
    setToday(now.toISOString().split("T")[0])
    setThisMonth(now.toISOString().slice(0, 7))
    // Fetch statistics from backend
    dispatch(fetchActivePromotionsCount())
    dispatch(fetchProductsStatistics())
    dispatch(fetchTopSellingProducts(4))
    dispatch(fetchTodayOrdersStatistics())
    dispatch(fetchMonthOrdersStatistics())
    dispatch(fetchYearOrdersStatistics())
    dispatch(fetchMonthlySales(10))
  }, [dispatch])

  // Calculate stats
  const totalProducts = productsStatistics?.totalProducts ?? 0
  const activeProducts = productsStatistics?.activeProducts ?? 0
  const productsTrend = productsStatistics ? {
    value: productsStatistics.trendPercentage,
    isPositive: productsStatistics.isPositive
  } : { value: 0, isPositive: true }
  const totalCategories = categories.filter((c) => c.active).length

  const totalOrdersToday = todayOrdersStatistics?.ordersCount ?? 0
  const revenueToday = todayOrdersStatistics?.revenue ?? 0
  const todayOrdersTrend = todayOrdersStatistics ? {
    value: todayOrdersStatistics.trendPercentage,
    isPositive: todayOrdersStatistics.isPositive
  } : { value: 0, isPositive: true }

  const confirmedOrdersMonth = monthOrdersStatistics?.ordersCount ?? 0
  const revenueMonth = monthOrdersStatistics?.revenue ?? 0
  const monthRevenueTrend = monthOrdersStatistics ? {
    value: monthOrdersStatistics.trendPercentage,
    isPositive: monthOrdersStatistics.isPositive
  } : { value: 0, isPositive: true }

  const confirmedOrdersYear = yearOrdersStatistics?.ordersCount ?? 0
  const revenueYear = yearOrdersStatistics?.revenue ?? 0
  const yearRevenueTrend = yearOrdersStatistics ? {
    value: yearOrdersStatistics.trendPercentage,
    isPositive: yearOrdersStatistics.isPositive
  } : { value: 0, isPositive: true }

  // Sales by month from backend
  const salesByMonth = monthlySales?.map((item) => ({
    month: item.monthName,
    sales: item.sales,
  })) || []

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

  // Top products from backend
  const topProducts = topSellingProducts?.map((product) => ({
    name: product.name,
    sales: product.sales,
  })) || []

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
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <ModernCard
          title="Produits"
          value={totalProducts}
          description={`${activeProducts} actifs`}
          icon={Package}
          gradient="from-violet-500 via-purple-600 to-fuchsia-600"
          trend={productsTrend}
        />
        <ModernCard
          title="Commandes Aujourd'hui"
          value={totalOrdersToday}
          description={`${revenueToday.toLocaleString()} DA`}
          icon={ShoppingCart}
          gradient="from-cyan-500 via-sky-600 to-blue-600"
          trend={todayOrdersTrend}
        />
        <ModernCard
          title="Revenu du Mois"
          value={formatExactAmount(revenueMonth)}
          description={`${confirmedOrdersMonth} commande${confirmedOrdersMonth > 1 ? 's' : ''} confirmée${confirmedOrdersMonth > 1 ? 's' : ''}`}
          icon={DollarSign}
          gradient="from-yellow-500 via-amber-600 to-orange-600"
          trend={monthRevenueTrend}
        />
        <ModernCard
          title="Revenu de l'Année"
          value={formatExactAmount(revenueYear)}
          description={`${confirmedOrdersYear} commande${confirmedOrdersYear > 1 ? 's' : ''} confirmée${confirmedOrdersYear > 1 ? 's' : ''}`}
          icon={Award}
          gradient="from-indigo-600 via-purple-600 to-pink-600"
          trend={yearRevenueTrend}
        />
        <ModernCard
          title="Promotions Actives"
          value={activePromotionsCount}
          description="En cours"
          icon={Tag}
          gradient="from-red-500 via-rose-600 to-orange-600"
        />
      </div>

      {/* Charts Section */}
      <div className="grid gap-6 md:grid-cols-2">
        <StatCard
          title="Ventes Mensuelles"
          value={monthlySales && monthlySales.length > 0 
            ? formatExactAmount(monthlySales[monthlySales.length - 1]?.sales || 0)
            : formatExactAmount(revenueMonth)}
          icon={TrendingUp}
          description={`Évolution sur les ${monthlySales?.length || 10} derniers mois`}
          gradient={moduleColors.dashboard.bg}
        >
          <div className="h-[220px] mt-4 relative">
            <ChartContainer
              config={{
                sales: {
                  label: "Ventes (DA)",
                  color: "hsl(45, 93%, 47%)",
                },
              }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart 
                  data={salesByMonth}
                  margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                >
                  <defs>
                    <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(45, 93%, 47%)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(45, 93%, 47%)" stopOpacity={0.05}/>
                    </linearGradient>
                  </defs>
                  <XAxis 
                    dataKey="month" 
                    tick={{ fill: 'hsl(215, 16%, 47%)', fontSize: 11, fontWeight: 500 }}
                    axisLine={{ stroke: 'hsl(215, 16%, 90%)', strokeWidth: 1 }}
                    tickLine={{ stroke: 'hsl(215, 16%, 90%)' }}
                  />
                  <YAxis 
                    tick={{ fill: 'hsl(215, 16%, 47%)', fontSize: 11, fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`}
                    width={50}
                  />
                  <ChartTooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl p-3">
                            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                              {payload[0].payload.month}
                            </p>
                            <p className="text-sm font-bold text-amber-600 dark:text-amber-400">
                              {Number(payload[0].value).toLocaleString('fr-FR')} DA
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="sales"
                    fill="url(#salesGradient)"
                    stroke="none"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="sales" 
                    stroke="hsl(45, 93%, 47%)" 
                    strokeWidth={3}
                    dot={{ fill: 'hsl(45, 93%, 47%)', strokeWidth: 2, r: 4, opacity: 0.8 }}
                    activeDot={{ r: 7, stroke: 'hsl(45, 93%, 47%)', strokeWidth: 3, fill: 'white', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))' }}
                  />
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
          gradient="from-violet-500 via-purple-600 to-fuchsia-600"
        >
          <div className="h-[250px] mt-4 relative">
            <ChartContainer
              config={{
                sales: {
                  label: "Ventes",
                  color: "hsl(262, 83%, 58%)",
                },
              }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart 
                  data={topProducts} 
                  layout="vertical"
                  margin={{ top: 5, right: 10, left: -10, bottom: 5 }}
                >
                  <defs>
                    <linearGradient id="productGradient" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="hsl(262, 83%, 58%)" stopOpacity={0.9}/>
                      <stop offset="100%" stopColor="hsl(292, 84%, 61%)" stopOpacity={0.9}/>
                    </linearGradient>
                  </defs>
                  <XAxis 
                    type="number" 
                    tick={{ fill: 'hsl(215, 16%, 47%)', fontSize: 11, fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    width={140}
                    tick={{ fill: 'hsl(215, 16%, 47%)', fontSize: 11, fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <ChartTooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl p-3">
                            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                              {payload[0].payload.name}
                            </p>
                            <p className="text-sm font-bold text-violet-600 dark:text-violet-400">
                              {Number(payload[0].value).toLocaleString('fr-FR')} ventes
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar 
                    dataKey="sales" 
                    fill="url(#productGradient)" 
                    radius={[0, 8, 8, 0]}
                    stroke="hsl(262, 83%, 58%)"
                    strokeWidth={1}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>
        </StatCard>
      </div>
    </div>
  )
}
