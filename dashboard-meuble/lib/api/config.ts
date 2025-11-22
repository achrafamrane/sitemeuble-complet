/**
 * API Configuration
 * Central configuration for backend API
 */

export const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8089',
  ENDPOINTS: {
    AUTH: '/api/auth',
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
    NOTIFICATIONS: '/api/notifications',
    UPLOAD: '/api/upload',
    USERS: '/api/users'
  },
  TIMEOUT: 10000, // 10 seconds - optimized timeout for better UX
}

// Export individual endpoints for easier import
export const API_ENDPOINTS = API_CONFIG.ENDPOINTS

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
 * Generic fetch wrapper with error handling and timeout support
 */
export async function apiFetch<T>(
  endpoint: string,
  options?: RequestInit & { timeout?: number }
): Promise<T> {
  const url = `${API_CONFIG.BASE_URL}${endpoint}`
  const timeout = options?.timeout ?? API_CONFIG.TIMEOUT
  
  console.log(`Fetching from URL: ${url}`, options);

  const defaultHeaders = {
    'Content-Type': 'application/json',
  }

  // Create AbortController for timeout
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeout)

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        ...defaultHeaders,
        ...options?.headers,
      },
    })

    clearTimeout(timeoutId)

    if (!response.ok) {
      let errorData: any = {}
      try {
        const contentType = response.headers.get('content-type')
        if (contentType && contentType.includes('application/json')) {
          errorData = await response.json()
        } else {
          const text = await response.text()
          errorData = { message: text || `HTTP error ${response.status}` }
        }
      } catch {
        errorData = { message: `HTTP error ${response.status}` }
      }
      
      console.error(`API request failed with status ${response.status}:`, errorData);
      
      throw new ApiError(
        errorData.message || errorData.error || `HTTP error ${response.status}`,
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
    clearTimeout(timeoutId)
    
    if (error instanceof ApiError) {
      throw error
    }
    
    // Handle AbortError (timeout)
    if (error instanceof Error && error.name === 'AbortError') {
      console.error("Request timeout:", error);
      throw new ApiError(
        `Request timeout after ${timeout}ms`,
        408,
        { timeout: true }
      )
    }
    
    // Handle network errors
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      console.error("Network error:", error);
      throw new ApiError(
        'Network error: Unable to connect to server. Please check your connection.',
        0,
        { networkError: true }
      )
    }
    
    console.error("Unknown error:", error);
    throw new ApiError(
      error instanceof Error ? error.message : 'Unknown error occurred',
      0
    )
  }
}

