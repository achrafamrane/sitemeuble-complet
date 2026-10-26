"use client"
import { useState, useEffect, useMemo, useCallback } from "react"
import { useAppSelector, useAppDispatch } from "@/lib/hooks"
import { fetchDashboardStatistics } from "@/lib/features/dashboard/dashboardSlice"
import { fetchCategories } from "@/lib/features/categories/categoriesSlice"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ModernCard, StatCard, ModuleHeader } from "@/components/ui/modern-card"
import { Package, ShoppingCart, Truck, Tag, TrendingUp, Loader2, LayoutDashboard, DollarSign, Award, Box } from "lucide-react"
import { moduleColors } from "@/lib/moduleColors"
import {
  Bar,
  BarChart,
  Line,
  LineChart,
  Area,
  AreaChart,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts"
import { ChartContainer, ChartTooltip } from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import { useOrderNotifications } from "@/hooks/useOrderNotifications"


export default function DashboardPage() {
  const dispatch = useAppDispatch()
  const categories = useAppSelector((state) => state.categories.items)
  const { statistics, loading, error } = useAppSelector((state) => state.dashboard)
  
  // Enable WebSocket notifications for real-time dashboard updates
  useOrderNotifications(true)

  // Format exact amount for display - memoized
  const formatExactAmount = useCallback((amount: number): string => {
    if (amount === 0) return "0 DA"
    if (amount < 1000) return `${amount.toLocaleString('fr-FR')} DA`
    if (amount % 1000 === 0) {
      return `${(amount / 1000).toLocaleString('fr-FR')}K DA`
    }
    // If not exact thousands, show with 1 decimal place
    return `${(amount / 1000).toFixed(1).replace('.', ',')}K DA`
  }, [])

  const [mounted, setMounted] = useState(false)

  // Load dashboard statistics (with caching)
  useEffect(() => {
    setMounted(true)
    // Load categories if not already loaded
    if (categories.length === 0) {
      dispatch(fetchCategories()).catch(() => {})
    }
    // Load dashboard statistics (uses cache if available)
    dispatch(fetchDashboardStatistics()).catch(() => {})
  }, [dispatch, categories.length])

  // Memoize stats calculations from consolidated dashboard statistics
  const totalProducts = useMemo(() => statistics?.productsStatistics?.totalProducts ?? 0, [statistics?.productsStatistics?.totalProducts])
  const activeProducts = useMemo(() => statistics?.productsStatistics?.activeProducts ?? 0, [statistics?.productsStatistics?.activeProducts])
  const productsTrend = useMemo(() => statistics?.productsStatistics ? {
    value: statistics.productsStatistics.trendPercentage ?? 0,
    isPositive: statistics.productsStatistics.isPositive ?? true
  } : { value: 0, isPositive: true }, [statistics?.productsStatistics])
  const totalCategories = useMemo(() => categories.filter((c) => c.active).length, [categories])

  const totalOrdersToday = useMemo(() => statistics?.todayStatistics?.ordersCount ?? 0, [statistics?.todayStatistics?.ordersCount])
  const revenueToday = useMemo(() => statistics?.todayStatistics?.revenue ?? 0, [statistics?.todayStatistics?.revenue])
  const todayOrdersTrend = useMemo(() => statistics?.todayStatistics ? {
    value: statistics.todayStatistics.trendPercentage ?? 0,
    isPositive: statistics.todayStatistics.isPositive ?? true
  } : { value: 0, isPositive: true }, [statistics?.todayStatistics])

  const confirmedOrdersMonth = useMemo(() => statistics?.monthStatistics?.ordersCount ?? 0, [statistics?.monthStatistics?.ordersCount])
  const revenueMonth = useMemo(() => statistics?.monthStatistics?.revenue ?? 0, [statistics?.monthStatistics?.revenue])
  const monthRevenueTrend = useMemo(() => statistics?.monthStatistics ? {
    value: statistics.monthStatistics.trendPercentage ?? 0,
    isPositive: statistics.monthStatistics.isPositive ?? true
  } : { value: 0, isPositive: true }, [statistics?.monthStatistics])

  const confirmedOrdersYear = useMemo(() => statistics?.yearStatistics?.ordersCount ?? 0, [statistics?.yearStatistics?.ordersCount])
  const revenueYear = useMemo(() => statistics?.yearStatistics?.revenue ?? 0, [statistics?.yearStatistics?.revenue])
  const yearRevenueTrend = useMemo(() => statistics?.yearStatistics ? {
    value: statistics.yearStatistics.trendPercentage ?? 0,
    isPositive: statistics.yearStatistics.isPositive ?? true
  } : { value: 0, isPositive: true }, [statistics?.yearStatistics])

  // Memoize sales by month to prevent recalculation
  const salesByMonth = useMemo(() => 
    statistics?.monthlySales?.map((item) => ({
      month: item.monthName,
      sales: item.sales,
    })) || [], 
    [statistics?.monthlySales]
  )

  // Orders by day (last 7 days) from backend - optimized
  const ordersByDay = useMemo(() => {
    if (statistics?.weeklyOrders && statistics.weeklyOrders.length > 0) {
      return statistics.weeklyOrders.map((item) => ({
        day: item.day,
        orders: Number(item.orders) || 0,
      }))
    } else {
      return [
        { day: "Dim", orders: 0 },
        { day: "Lun", orders: 0 },
        { day: "Mar", orders: 0 },
        { day: "Mer", orders: 0 },
        { day: "Jeu", orders: 0 },
        { day: "Ven", orders: 0 },
        { day: "Sam", orders: 0 },
      ]
    }
  }, [statistics?.weeklyOrders])

  // Confirmed orders by wilaya from backend - All wilayas - optimized
  const ordersByWilayaData = useMemo(() => {
    if (statistics?.confirmedOrdersByWilaya && statistics.confirmedOrdersByWilaya.length > 0) {
      // Return all wilayas with confirmed orders (no limit)
      return statistics.confirmedOrdersByWilaya.map((item) => ({
        wilaya: item.wilaya,
        count: Number(item.count) || 0,
      }))
    } else {
      return []
    }
  }, [statistics?.confirmedOrdersByWilaya])

  // Top products from backend - memoized
  const topProducts = useMemo(() => 
    statistics?.topSellingProducts?.map((product) => ({
      name: product.name,
      sales: product.sales,
    })) || [], 
    [statistics?.topSellingProducts]
  )

  // Top packs from backend - memoized
  const topPacks = useMemo(() => 
    statistics?.topSellingPacks?.map((pack) => ({
      name: pack.name,
      sales: pack.sales,
    })) || [], 
    [statistics?.topSellingPacks]
  )
  
  const activePromotionsCount = useMemo(() => statistics?.activePromotionsCount ?? 0, [statistics?.activePromotionsCount])

  // Prevent hydration mismatch by not rendering until mounted on client
  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  // Show loading state for stats cards
  if (loading && !statistics) {
    return (
      <div className="space-y-8">
        <ModuleHeader
          title="Tableau de bord"
          description="Vue d'ensemble de votre boutique"
          icon={LayoutDashboard}
          gradient={moduleColors.dashboard.bg}
        />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-5 w-5 rounded" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-20 mb-2" />
                <Skeleton className="h-3 w-32" />
              </CardContent>
            </Card>
          ))}
        </div>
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
          value={salesByMonth && salesByMonth.length > 0 
            ? formatExactAmount(salesByMonth[salesByMonth.length - 1]?.sales || 0)
            : formatExactAmount(revenueMonth)}
          icon={TrendingUp}
          description={`Évolution sur les ${salesByMonth?.length || 10} derniers mois`}
          gradient={moduleColors.dashboard.bg}
        >
          <div className="h-[280px] mt-4 relative">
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
                  margin={{ top: 10, right: 15, left: 5, bottom: 40 }}
                >
                  <defs>
                    <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(45, 93%, 47%)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(45, 93%, 47%)" stopOpacity={0.05}/>
                    </linearGradient>
                  </defs>
                  <XAxis 
                    dataKey="month" 
                    tick={{ fill: 'hsl(215, 16%, 47%)', fontSize: 10, fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                    angle={-45}
                    textAnchor="end"
                    height={60}
                    interval={0}
                  />
                  <YAxis 
                    tick={{ fill: 'hsl(215, 16%, 47%)', fontSize: 10, fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`}
                    width={60}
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
          value={ordersByDay.reduce((sum, d) => sum + (Number(d.orders) || 0), 0)}
          icon={ShoppingCart}
          description={`${ordersByDay.length} derniers jours`}
          gradient={moduleColors.orders.bg}
        >
          <div className="h-[300px] mt-4">
            <ChartContainer
              config={{
                orders: {
                  label: "Commandes",
                  color: "hsl(45, 100%, 51%)",
                },
              }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart 
                  data={ordersByDay} 
                  margin={{ top: 10, right: 15, left: 5, bottom: 45 }}
                >
                  <defs>
                    <linearGradient id="ordersGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(45, 100%, 51%)" stopOpacity={0.95}/>
                      <stop offset="50%" stopColor="hsl(45, 96%, 49%)" stopOpacity={0.85}/>
                      <stop offset="100%" stopColor="hsl(45, 93%, 47%)" stopOpacity={0.75}/>
                    </linearGradient>
                    <filter id="ordersShadow" x="-20%" y="-20%" width="140%" height="140%">
                      <feGaussianBlur in="SourceAlpha" stdDeviation="2"/>
                      <feOffset dx="0" dy="2" result="offsetblur"/>
                      <feComponentTransfer>
                        <feFuncA type="linear" slope="0.3"/>
                      </feComponentTransfer>
                      <feMerge>
                        <feMergeNode/>
                        <feMergeNode in="SourceGraphic"/>
                      </feMerge>
                    </filter>
                  </defs>
                  <XAxis 
                    dataKey="day" 
                    tick={{ 
                      fill: 'hsl(222, 47%, 11%)', 
                      fontSize: 12, 
                      fontWeight: 600,
                      fontFamily: 'system-ui, sans-serif'
                    }}
                    axisLine={false}
                    tickLine={false}
                    interval={0}
                    height={70}
                    angle={0}
                    textAnchor="middle"
                    padding={{ left: 5, right: 5 }}
                  />
                  <YAxis 
                    tick={{ 
                      fill: 'hsl(215, 16%, 47%)', 
                      fontSize: 11, 
                      fontWeight: 500 
                    }}
                    axisLine={false}
                    tickLine={false}
                    width={45}
                    domain={[0, 'dataMax + 1']}
                  />
                  <ChartTooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const value = Number(payload[0].value) || 0
                        return (
                          <div className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl p-3">
                            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                              {payload[0].payload.day}
                            </p>
                            <p className="text-sm font-bold text-amber-600 dark:text-amber-400">
                              {value.toLocaleString('fr-FR')} commande{value > 1 ? 's' : ''}
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar 
                    dataKey="orders" 
                    fill="url(#ordersGradient)" 
                    radius={[10, 10, 0, 0]}
                    stroke="hsl(45, 100%, 51%)"
                    strokeWidth={1.5}
                    filter="url(#ordersShadow)"
                  >
                    {ordersByDay.map((entry, index) => (
                      <Cell 
                        key={`orders-cell-${index}`} 
                        fill="url(#ordersGradient)"
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>
        </StatCard>
      </div>

      {/* Charts Section */}
      <div className="grid gap-6 md:grid-cols-2">
        <StatCard
          title="Produits les Plus Vendus"
          value={topProducts[0]?.sales || 0}
          icon={Package}
          description="Top ventes"
          gradient="from-violet-500 via-purple-600 to-fuchsia-600"
        >
          <div className="h-[280px] mt-4 relative">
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
                  margin={{ top: 5, right: 15, left: 10, bottom: 5 }}
                >
                  <defs>
                    <linearGradient id="productGradient" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="hsl(262, 83%, 58%)" stopOpacity={0.9}/>
                      <stop offset="100%" stopColor="hsl(292, 84%, 61%)" stopOpacity={0.9}/>
                    </linearGradient>
                  </defs>
                  <XAxis 
                    type="number" 
                    tick={{ fill: 'hsl(215, 16%, 47%)', fontSize: 10, fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    width={150}
                    tick={{ fill: 'hsl(215, 16%, 47%)', fontSize: 10, fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                    interval={0}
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

      {/* Top Selling Packs and Top Wilayas - Same Row */}
      <div className="grid gap-6 md:grid-cols-2">
        <StatCard
          title="Packs les Plus Vendus"
          value={topPacks[0]?.sales || 0}
          icon={Box}
          description="Top ventes confirmées"
          gradient="from-emerald-500 via-teal-600 to-cyan-600"
        >
          <div className="h-[280px] mt-4 relative">
            <ChartContainer
              config={{
                sales: {
                  label: "Ventes",
                  color: "hsl(159, 64%, 52%)",
                },
              }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart 
                  data={topPacks}
                  margin={{ top: 10, right: 15, left: 5, bottom: 50 }}
                >
                  <defs>
                    <linearGradient id="packGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(159, 64%, 52%)" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="hsl(159, 64%, 52%)" stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                  <XAxis 
                    dataKey="name"
                    tick={{ fill: 'hsl(215, 16%, 47%)', fontSize: 10, fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                    angle={-45}
                    textAnchor="end"
                    height={70}
                    interval={0}
                  />
                  <YAxis 
                    tick={{ fill: 'hsl(215, 16%, 47%)', fontSize: 10, fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                    width={60}
                  />
                  <ChartTooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl p-3">
                            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                              {payload[0].payload.name}
                            </p>
                            <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                              {Number(payload[0].value).toLocaleString('fr-FR')} ventes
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
                    stroke="hsl(159, 64%, 52%)" 
                    strokeWidth={2}
                    fill="url(#packGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>
        </StatCard>

        {ordersByWilayaData.length > 0 && (
          <StatCard
            title="Wilayas les Plus Commandées"
            value={ordersByWilayaData.reduce((sum, w) => sum + w.count, 0)}
            icon={Truck}
            description={`${ordersByWilayaData.length} wilaya${ordersByWilayaData.length > 1 ? 's' : ''} avec commandes confirmées`}
            gradient={moduleColors.dashboard.bg}
          >
            <div className="h-[280px] mt-4 relative">
              <ChartContainer
                config={{
                  count: {
                    label: "Commandes",
                    color: "hsl(45, 93%, 47%)",
                  },
                }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart 
                    data={ordersByWilayaData}
                    margin={{ top: 10, right: 15, left: 5, bottom: 70 }}
                  >
                    <defs>
                      <linearGradient id="wilayaSalesGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(45, 93%, 47%)" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(45, 93%, 47%)" stopOpacity={0.05}/>
                      </linearGradient>
                    </defs>
                    <XAxis 
                      dataKey="wilaya" 
                      tick={{ 
                        fill: 'hsl(222, 47%, 11%)', 
                        fontSize: 11, 
                        fontWeight: 600,
                        fontFamily: 'system-ui, sans-serif'
                      }}
                      axisLine={false}
                      tickLine={false}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                      interval={0}
                      dy={10}
                    />
                    <YAxis 
                      tick={{ fill: 'hsl(215, 16%, 47%)', fontSize: 10, fontWeight: 500 }}
                      axisLine={false}
                      tickLine={false}
                      width={60}
                    />
                    <ChartTooltip 
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl p-3">
                              <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                                {payload[0].payload.wilaya}
                              </p>
                              <p className="text-sm font-bold text-amber-600 dark:text-amber-400">
                                {Number(payload[0].value).toLocaleString('fr-FR')} commandes
                              </p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="count"
                      fill="url(#wilayaSalesGradient)"
                      stroke="none"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="count" 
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
        )}
      </div>
    </div>
  )
}
