"use client"
import { useState, useEffect } from "react"
import { useAppSelector } from "@/lib/hooks"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, FolderTree, ShoppingCart, Truck, Tag, TrendingUp } from "lucide-react"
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
  const products = useAppSelector((state) => state.products.items)
  const categories = useAppSelector((state) => state.categories.items)
  const orders = useAppSelector((state) => state.orders.items)
  const deliveries = useAppSelector((state) => state.deliveries.items)
  const promotions = useAppSelector((state) => state.promotions.items)

  // Calculate stats
  const totalProducts = products.length
  const activeProducts = products.filter((p) => p.status === "active").length
  const totalCategories = categories.filter((c) => c.active).length

  const [today, setToday] = useState("")
  const [thisMonth, setThisMonth] = useState("")

  useEffect(() => {
    const now = new Date()
    setToday(now.toISOString().split("T")[0])
    setThisMonth(now.toISOString().slice(0, 7))
  }, [])

  const todayOrders = orders.filter((o) => o.date.startsWith(today))
  const totalOrdersToday = todayOrders.length
  const revenueToday = todayOrders.reduce((sum, o) => sum + o.total, 0)

  const monthOrders = orders.filter((o) => o.date.startsWith(thisMonth))
  const totalOrdersMonth = monthOrders.length
  const revenueMonth = monthOrders.reduce((sum, o) => sum + o.total, 0)

  const activePromotions = promotions.filter((p) => p.active).length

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

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-serif font-bold text-balance">Tableau de bord</h1>
        <p className="text-muted-foreground mt-1">Vue d'ensemble de votre boutique</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Produits</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProducts}</div>
            <p className="text-xs text-muted-foreground mt-1">{activeProducts} actifs</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Catégories</CardTitle>
            <FolderTree className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCategories}</div>
            <p className="text-xs text-muted-foreground mt-1">Catégories actives</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Commandes (Aujourd'hui)</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalOrdersToday}</div>
            <p className="text-xs text-green-600 flex items-center gap-1 mt-1">
              <TrendingUp className="h-3 w-3" />
              {revenueToday.toLocaleString()} DA
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Commandes (Ce mois)</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalOrdersMonth}</div>
            <p className="text-xs text-green-600 flex items-center gap-1 mt-1">
              <TrendingUp className="h-3 w-3" />
              {revenueMonth.toLocaleString()} DA
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Additional Stats */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Livraisons par région</CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {deliveries.map((d) => (
                <div key={d.id} className="flex items-center justify-between">
                  <span className="text-sm">{d.region}</span>
                  <span className="text-sm font-medium">{d.total.toLocaleString()} DA</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Promotions actives</CardTitle>
            <Tag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activePromotions}</div>
            <p className="text-xs text-muted-foreground mt-1">Promotions en cours</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Sales by Month */}
        <Card>
          <CardHeader>
            <CardTitle>Ventes mensuelles</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                sales: {
                  label: "Ventes",
                  color: "hsl(var(--primary))",
                },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={salesByMonth}>
                  <XAxis dataKey="month" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line type="monotone" dataKey="sales" stroke="hsl(var(--primary))" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Orders by Day */}
        <Card>
          <CardHeader>
            <CardTitle>Commandes par jour</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                orders: {
                  label: "Commandes",
                  color: "hsl(var(--primary))",
                },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ordersByDay}>
                  <XAxis dataKey="day" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="orders" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Deliveries by Region Pie */}
        <Card>
          <CardHeader>
            <CardTitle>Répartition des livraisons</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                total: {
                  label: "Total",
                  color: "hsl(var(--primary))",
                },
              }}
              className="h-[300px]"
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
          </CardContent>
        </Card>

        {/* Top Products */}
        <Card>
          <CardHeader>
            <CardTitle>Produits les plus vendus</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                sales: {
                  label: "Ventes",
                  color: "hsl(var(--primary))",
                },
              }}
              className="h-[300px]"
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
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
