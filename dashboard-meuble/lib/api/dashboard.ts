/**
 * Dashboard API Service
 * Consolidated dashboard statistics endpoint
 */

import { apiFetch, API_CONFIG } from './config'

export interface DashboardStatistics {
  // Products
  productsStatistics: {
    totalProducts: number
    activeProducts: number
    trendPercentage: number
    isPositive: boolean
  }
  topSellingProducts: Array<{
    id: number
    name: string
    sales: number
  }>

  // Orders
  todayStatistics: {
    ordersCount: number
    revenue: number
    trendPercentage: number
    isPositive: boolean
  }
  monthStatistics: {
    ordersCount: number
    revenue: number
    trendPercentage: number
    isPositive: boolean
  }
  yearStatistics: {
    ordersCount: number
    revenue: number
    trendPercentage: number
    isPositive: boolean
  }
  monthlySales: Array<{
    year: number
    month: number
    monthName: string
    sales: number
  }>
  weeklyOrders: Array<{
    day: string
    orders: number
    date: string
  }>
  confirmedOrdersByWilaya: Array<{
    wilaya: string
    count: number
  }>

  // Packs
  topSellingPacks: Array<{
    id: number
    name: string
    sales: number
  }>

  // Promotions
  activePromotionsCount: number
}

/**
 * Fetch all dashboard statistics in a single call
 * This batches all 10 API calls into one Promise.all for better performance
 * TODO: Backend should provide a single /api/dashboard/statistics endpoint to reduce HTTP overhead
 */
export async function getDashboardStatistics(): Promise<DashboardStatistics> {
  // Batch all API calls in parallel - this is much faster than sequential calls
  // Each call has error handling to prevent one failure from breaking the entire dashboard
  const [productsStats, topProducts, todayStats, monthStats, yearStats, monthlySales, weeklyOrders, wilayaOrders, topPacks, promotionsCount] = await Promise.all([
    // Products statistics
    apiFetch<{ totalProducts: number; activeProducts: number; trendPercentage: number; isPositive: boolean }>(
      `${API_CONFIG.ENDPOINTS.PRODUCTS}/statistics`
    ).catch(() => ({ totalProducts: 0, activeProducts: 0, trendPercentage: 0, isPositive: true })),
    
    // Top selling products
    apiFetch<Array<{ id: number; name: string; sales: number }>>(
      `${API_CONFIG.ENDPOINTS.ORDER_ITEMS}/top-selling?limit=4`
    ).catch(() => []),
    
    // Today's orders statistics
    apiFetch<{ ordersCount: number; revenue: number; trendPercentage: number; isPositive: boolean }>(
      `${API_CONFIG.ENDPOINTS.ORDERS}/statistics/today`
    ).catch(() => ({ ordersCount: 0, revenue: 0, trendPercentage: 0, isPositive: true })),
    
    // Month's orders statistics
    apiFetch<{ ordersCount: number; revenue: number; trendPercentage: number; isPositive: boolean }>(
      `${API_CONFIG.ENDPOINTS.ORDERS}/statistics/month`
    ).catch(() => ({ ordersCount: 0, revenue: 0, trendPercentage: 0, isPositive: true })),
    
    // Year's orders statistics
    apiFetch<{ ordersCount: number; revenue: number; trendPercentage: number; isPositive: boolean }>(
      `${API_CONFIG.ENDPOINTS.ORDERS}/statistics/year`
    ).catch(() => ({ ordersCount: 0, revenue: 0, trendPercentage: 0, isPositive: true })),
    
    // Monthly sales (last 10 months)
    apiFetch<Array<{ year: number; month: number; monthName: string; sales: number }>>(
      `${API_CONFIG.ENDPOINTS.ORDERS}/statistics/monthly-sales?months=10`
    ).catch(() => []),
    
    // Weekly orders (last 7 days)
    apiFetch<Array<{ day: string; orders: number; date: string }>>(
      `${API_CONFIG.ENDPOINTS.ORDERS}/statistics/weekly-orders`
    ).catch(() => []),
    
    // Confirmed orders by wilaya
    apiFetch<Array<{ wilaya: string; count: number }>>(
      `${API_CONFIG.ENDPOINTS.ORDERS}/statistics/confirmed-by-wilaya`
    ).catch(() => []),
    
    // Top selling packs
    apiFetch<Array<{ id: number; name: string; sales: number }>>(
      `${API_CONFIG.ENDPOINTS.ORDER_ITEMS}/top-selling-packs?limit=4`
    ).catch(() => []),
    
    // Active promotions count
    apiFetch<number>(
      `${API_CONFIG.ENDPOINTS.PROMOTIONS}/active/count`
    ).catch(() => 0),
  ])

  return {
    productsStatistics: productsStats,
    topSellingProducts: topProducts,
    todayStatistics: todayStats,
    monthStatistics: monthStats,
    yearStatistics: yearStats,
    monthlySales,
    weeklyOrders,
    confirmedOrdersByWilaya: wilayaOrders,
    topSellingPacks: topPacks,
    activePromotionsCount: promotionsCount,
  }
}

