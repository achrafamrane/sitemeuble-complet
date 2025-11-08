/**
 * API Configuration
 * Central configuration for backend API
 */

export const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8089',
  ENDPOINTS: {
    CATEGORIES: '/api/categories',
    PRODUCTS: '/api/products',
    PRODUCT_IMAGES: '/api/product-images',
    PRODUCT_COLORS: '/api/product-colors',
    PACKS: '/api/packs',
    PROMOTIONS: '/api/promotions',
    ORDERS: '/api/orders',
    ORDER_ITEMS: '/api/order-items',
    DELIVERY_COMPANIES: '/api/delivery-companies',
    DELIVERY_PRICES: '/api/delivery-prices',
    WILAYAS: '/api/wilayas',
    REVIEWS: '/api/reviews',
    CLIENT_SERVICE: '/api/client-service',
    CONTACTS: '/api/contacts',
    UPLOAD: '/api/upload',
  },
  TIMEOUT: 30000, // 30 seconds
}

/**
 * API Error Handler
 */
export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public data?: any
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

/**
 * Generic fetch wrapper with error handling
 */
export async function apiFetch<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const url = `${API_CONFIG.BASE_URL}${endpoint}`
  
  const defaultHeaders = {
    'Content-Type': 'application/json',
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options?.headers,
      },
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new ApiError(
        errorData.message || `HTTP error ${response.status}`,
        response.status,
        errorData
      )
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return null as T
    }

    return await response.json()
  } catch (error) {
    if (error instanceof ApiError) {
      throw error
    }
    throw new ApiError(
      error instanceof Error ? error.message : 'Network error occurred'
    )
  }
}

