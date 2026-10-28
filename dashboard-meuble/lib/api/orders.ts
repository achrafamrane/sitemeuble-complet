/**
 * Orders API Service
 */

import { apiFetch, API_CONFIG } from './config'
import { apiClientPut, apiClientDelete } from './client'

export interface OrderDTO {
  id?: number
  orderNumber?: string
  total: number
  shippingCost?: number
  status: 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'
  createdAt?: string
  updatedAt?: string
  deliveryNom: string
  deliveryPrenom: string
  deliveryEmail: string
  deliveryTelephone: string
  deliveryWilaya: string
  deliveryWilayaName?: string
  deliveryCommune: string
  deliveryAdresse: string
  deliveryDays?: number
  items: Array<{
    id?: number
    quantity: number
    unitPrice: number
    totalPrice: number
    selectedColor?: string
    product?: {
      id: number
      name: string
      price: number
      image?: string
      category?: string
      inStock?: boolean
    }
    pack?: {
      id: number
      name: string
      packPrice: number
      image?: string
      isAvailable?: boolean
    }
  }>
}

export interface OrdersPageResponse {
  content: OrderDTO[]
  pageable: {
    pageNumber: number
    pageSize: number
    sort: string
  }
  totalElements: number
  totalPages: number
  first: boolean
  last: boolean
  numberOfElements: number
  size: number
  number: number
  empty: boolean
}

export interface OrdersQueryParams {
  page?: number
  size?: number
  status?: string
  email?: string
  phone?: string
  search?: string
}

/**
 * Fetch all orders with pagination
 */
export async function getAllOrders(params: OrdersQueryParams = {}): Promise<OrdersPageResponse> {
  const queryParams = new URLSearchParams()
  
  // Always include page and size with defaults if not provided
  queryParams.append('page', (params.page ?? 0).toString())
  queryParams.append('size', (params.size ?? 10).toString())
  
  if (params.search !== undefined && params.search.trim() !== '') {
    queryParams.append('search', params.search.trim())
  }
  if (params.status !== undefined && params.status !== 'all') {
    queryParams.append('status', params.status)
  }

  const endpoint = `${API_CONFIG.ENDPOINTS.ORDERS}?${queryParams.toString()}`
  return apiFetch<OrdersPageResponse>(endpoint)
}

/**
 * Fetch a single order by ID
 */
export async function getOrderById(id: number): Promise<OrderDTO> {
  return apiFetch<OrderDTO>(`${API_CONFIG.ENDPOINTS.ORDERS}/${id}`)
}

/**
 * Fetch orders by email
 */
export async function getOrdersByEmail(email: string, params: { page?: number; size?: number } = {}): Promise<OrdersPageResponse> {
  const queryParams = new URLSearchParams()
  // Always include page and size with defaults if not provided
  queryParams.append('page', (params.page ?? 0).toString())
  queryParams.append('size', (params.size ?? 5).toString())
  
  return apiFetch<OrdersPageResponse>(`${API_CONFIG.ENDPOINTS.ORDERS}/email/${encodeURIComponent(email)}?${queryParams.toString()}`)
}

/**
 * Fetch orders by phone
 */
export async function getOrdersByPhone(phone: string, params: { page?: number; size?: number } = {}): Promise<OrdersPageResponse> {
  const queryParams = new URLSearchParams()
  // Always include page and size with defaults if not provided
  queryParams.append('page', (params.page ?? 0).toString())
  queryParams.append('size', (params.size ?? 5).toString())
  
  return apiFetch<OrdersPageResponse>(`${API_CONFIG.ENDPOINTS.ORDERS}/phone/${encodeURIComponent(phone)}?${queryParams.toString()}`)
}

/**
 * Fetch orders by status
 */
export async function getOrdersByStatus(status: string, params: { page?: number; size?: number } = {}): Promise<OrdersPageResponse> {
  const queryParams = new URLSearchParams()
  // Always include page and size with defaults if not provided
  queryParams.append('page', (params.page ?? 0).toString())
  queryParams.append('size', (params.size ?? 10).toString())
  
  return apiFetch<OrdersPageResponse>(`${API_CONFIG.ENDPOINTS.ORDERS}/status/${status}?${queryParams.toString()}`)
}

/**
 * Create a new order
 */
export async function createOrder(order: Partial<OrderDTO>): Promise<OrderDTO> {
  return apiFetch<OrderDTO>(API_CONFIG.ENDPOINTS.ORDERS, {
    method: 'POST',
    body: JSON.stringify(order),
  })
}

/**
 * Update order status
 */
export async function updateOrderStatus(id: number, status: OrderDTO['status']): Promise<OrderDTO> {
  // Only allow specific status values
  const allowedStatuses = ['PENDING', 'CONFIRMED', 'CANCELLED'] as const;
  if (!allowedStatuses.includes(status as any)) {
    throw new Error('Statut non autorisé');
  }
  
  const params = new URLSearchParams({ status });
  return apiClientPut<OrderDTO>(`${API_CONFIG.ENDPOINTS.ORDERS}/${id}/status?${params.toString()}`, {})
}

/**
 * Update order delivery days
 */
export async function updateOrderDeliveryDays(id: number, deliveryDays: number): Promise<OrderDTO> {
  const params = new URLSearchParams({ deliveryDays: deliveryDays.toString() });
  return apiClientPut<OrderDTO>(`${API_CONFIG.ENDPOINTS.ORDERS}/${id}/delivery-days?${params.toString()}`, {})
}

/**
 * Update an existing order
 */
export async function updateOrder(id: number, order: Partial<OrderDTO>): Promise<OrderDTO> {
  return apiClientPut<OrderDTO>(`${API_CONFIG.ENDPOINTS.ORDERS}/${id}`, order)
}

/**
 * Delete an order
 */
export async function deleteOrder(id: number): Promise<void> {
  return apiClientDelete<void>(`${API_CONFIG.ENDPOINTS.ORDERS}/${id}`)
}

/**
 * Get order count by status
 */
export async function getOrderCountByStatus(status: string): Promise<number> {
  return apiFetch<number>(`${API_CONFIG.ENDPOINTS.ORDERS}/count/status/${status}`)
}

/**
 * Get today's orders statistics
 */
export async function getTodayOrdersStatistics(): Promise<{
  ordersCount: number
  revenue: number
  trendPercentage: number
  isPositive: boolean
}> {
  return apiFetch<{
    ordersCount: number
    revenue: number
    trendPercentage: number
    isPositive: boolean
  }>(`${API_CONFIG.ENDPOINTS.ORDERS}/statistics/today`)
}

/**
 * Get month's orders statistics
 */
export async function getMonthOrdersStatistics(): Promise<{
  ordersCount: number
  revenue: number
  trendPercentage: number
  isPositive: boolean
}> {
  return apiFetch<{
    ordersCount: number
    revenue: number
    trendPercentage: number
    isPositive: boolean
  }>(`${API_CONFIG.ENDPOINTS.ORDERS}/statistics/month`)
}

/**
 * Get year's orders statistics
 */
export async function getYearOrdersStatistics(): Promise<{
  ordersCount: number
  revenue: number
  trendPercentage: number
  isPositive: boolean
}> {
  return apiFetch<{
    ordersCount: number
    revenue: number
    trendPercentage: number
    isPositive: boolean
  }>(`${API_CONFIG.ENDPOINTS.ORDERS}/statistics/year`)
}

/**
 * Get monthly sales data
 */
export async function getMonthlySales(months: number = 10): Promise<Array<{
  year: number
  month: number
  monthName: string
  sales: number
}>> {
  return apiFetch<Array<{
    year: number
    month: number
    monthName: string
    sales: number
  }>>(`${API_CONFIG.ENDPOINTS.ORDERS}/statistics/monthly-sales?months=${months}`)
}

/**
 * Get deliveries by region
 */
export async function getDeliveriesByRegion(): Promise<Array<{
  region: string
  total: number
}>> {
  return apiFetch<Array<{
    region: string
    total: number
  }>>(`${API_CONFIG.ENDPOINTS.ORDERS}/statistics/deliveries-by-region`)
}

/**
 * Get weekly orders statistics (last 7 days)
 */
export async function getWeeklyOrdersStatistics(): Promise<Array<{
  day: string
  orders: number
  date: string
}>> {
  return apiFetch<Array<{
    day: string
    orders: number
    date: string
  }>>(`${API_CONFIG.ENDPOINTS.ORDERS}/statistics/weekly-orders`)
}

/**
 * Get confirmed orders by wilaya
 */
export async function getConfirmedOrdersByWilaya(): Promise<Array<{
  wilaya: string
  count: number
}>> {
  return apiFetch<Array<{
    wilaya: string
    count: number
  }>>(`${API_CONFIG.ENDPOINTS.ORDERS}/statistics/confirmed-by-wilaya`)
}

/**
 * Download orders PDF by email
 * Returns a blob that can be used to open in a new tab or download
 */
export async function downloadOrdersPdfByEmail(email: string): Promise<Blob> {
  const url = `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.ORDERS}/pdf/email/${encodeURIComponent(email)}`
  
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Accept': 'application/pdf',
    },
  })

  if (!response.ok) {
    // Try to get error message from JSON, but PDF endpoints might return text/html
    let errorMessage = `HTTP error ${response.status}`
    try {
      const contentType = response.headers.get('content-type')
      if (contentType && contentType.includes('application/json')) {
        const errorData = await response.json()
        errorMessage = errorData.message || errorMessage
      } else {
        const errorText = await response.text()
        if (errorText) {
          errorMessage = errorText.substring(0, 200) // Limit error message length
        }
      }
    } catch {
      // If we can't parse the error, use the default message
    }
    throw new Error(errorMessage)
  }

  return await response.blob()
}

/**
 * Download orders PDF by phone
 * Returns a blob that can be used to open in a new tab or download
 */
export async function downloadOrdersPdfByPhone(phone: string): Promise<Blob> {
  const url = `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.ORDERS}/pdf/phone/${encodeURIComponent(phone)}`
  
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Accept': 'application/pdf',
    },
  })

  if (!response.ok) {
    // Try to get error message from JSON, but PDF endpoints might return text/html
    let errorMessage = `HTTP error ${response.status}`
    try {
      const contentType = response.headers.get('content-type')
      if (contentType && contentType.includes('application/json')) {
        const errorData = await response.json()
        errorMessage = errorData.message || errorMessage
      } else {
        const errorText = await response.text()
        if (errorText) {
          errorMessage = errorText.substring(0, 200) // Limit error message length
        }
      }
    } catch {
      // If we can't parse the error, use the default message
    }
    throw new Error(errorMessage)
  }

  return await response.blob()
}

/**
 * Download single order PDF by ID or Order Number
 */
export async function downloadOrderPdf(orderId: number | string, orderNumber?: string): Promise<Blob> {
  const url = orderNumber
    ? `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.ORDERS}/pdf/order/${encodeURIComponent(orderNumber)}`
    : `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.ORDERS}/${orderId}/pdf`
  
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Accept': 'application/pdf',
    },
  })

  if (!response.ok) {
    let errorMessage = `HTTP error ${response.status}`
    try {
      const errorData = await response.json()
      errorMessage = errorData.message || errorMessage
    } catch {}
    throw new Error(errorMessage)
  }

  return await response.blob()
}

/**
 * Download global orders report PDF
 */
export async function downloadOrdersReportPdf(status?: string, search?: string): Promise<Blob> {
  const query = new URLSearchParams()
  if (status && status !== 'all') query.append('status', status)
  if (search && search.trim()) query.append('search', search.trim())

  const url = `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.ORDERS}/pdf/report?${query.toString()}`
  
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Accept': 'application/pdf',
    },
  })

  if (!response.ok) {
    let errorMessage = `HTTP error ${response.status}`
    try {
      const errorData = await response.json()
      errorMessage = errorData.message || errorMessage
    } catch {}
    throw new Error(errorMessage)
  }

  return await response.blob()
}


