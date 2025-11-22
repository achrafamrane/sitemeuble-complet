/**
 * Products API Service
 */

import { apiFetch, API_CONFIG } from './config'
import { apiClientPost, apiClientPut, apiClientDelete } from './client'

export interface ProductDTO {
  id?: number
  name: string
  description: string
  price: number
  discountPrice?: number
  originalPrice?: number
  image: string
  images?: string[]
  category: string
  inStock: boolean
  rating?: number
  reviewCount?: number
  featured?: boolean
  availableColors?: Array<{ id?: number; name: string; hexCode: string }>
  specifications?: string
  features?: string[]
  dimensions?: string
  material?: string
  doorsDrawers?: string
  wardrobeType?: string
  additionalOptions?: string
  style?: string
  storage?: string
  idealUse?: string
  conditionPaiement?: string
  active?: boolean
  deliveryCompany?: string
  deliveryCompanyId?: number
}

export interface ProductsPageResponse {
  content: ProductDTO[]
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

export interface ProductsQueryParams {
  page?: number
  size?: number
  sortBy?: string
  sortDir?: 'asc' | 'desc'
  search?: string
  category?: string
  minPrice?: number
  maxPrice?: number
  inStock?: boolean
}

/**
 * Fetch all products with pagination
 */
export async function getAllProducts(params: ProductsQueryParams = {}): Promise<ProductsPageResponse> {
  const queryParams = new URLSearchParams()
  
  // Always include page and size with defaults if not provided
  queryParams.append('page', (params.page ?? 0).toString())
  queryParams.append('size', (params.size ?? 10).toString())
  
  if (params.sortBy) queryParams.append('sortBy', params.sortBy)
  if (params.sortDir) queryParams.append('sortDir', params.sortDir)
  if (params.search) queryParams.append('search', params.search)
  if (params.category) queryParams.append('category', params.category)
  if (params.minPrice !== undefined) queryParams.append('minPrice', params.minPrice.toString())
  if (params.maxPrice !== undefined) queryParams.append('maxPrice', params.maxPrice.toString())
  if (params.inStock !== undefined) queryParams.append('inStock', params.inStock.toString())

  const endpoint = `${API_CONFIG.ENDPOINTS.PRODUCTS}?${queryParams.toString()}`
  return apiFetch<ProductsPageResponse>(endpoint)
}

/**
 * Fetch active products with pagination
 */
export async function getActiveProducts(params: ProductsQueryParams = {}): Promise<ProductsPageResponse> {
  const queryParams = new URLSearchParams()
  
  // Always include page and size with defaults if not provided
  queryParams.append('page', (params.page ?? 0).toString())
  queryParams.append('size', (params.size ?? 10).toString())
  
  if (params.sortBy) queryParams.append('sortBy', params.sortBy)
  if (params.sortDir) queryParams.append('sortDir', params.sortDir)

  const endpoint = `${API_CONFIG.ENDPOINTS.PRODUCTS}/active?${queryParams.toString()}`
  return apiFetch<ProductsPageResponse>(endpoint)
}

/**
 * Fetch a single product by ID
 */
export async function getProductById(id: number): Promise<ProductDTO> {
  return apiFetch<ProductDTO>(`${API_CONFIG.ENDPOINTS.PRODUCTS}/${id}`)
}

/**
 * Create a new product
 */
export async function createProduct(product: Partial<ProductDTO>): Promise<ProductDTO> {
  return apiClientPost<ProductDTO>(API_CONFIG.ENDPOINTS.PRODUCTS, product)
}

/**
 * Update an existing product
 */
export async function updateProduct(id: number, product: Partial<ProductDTO>): Promise<ProductDTO> {
  return apiClientPut<ProductDTO>(`${API_CONFIG.ENDPOINTS.PRODUCTS}/${id}`, product)
}

/**
 * Delete a product
 */
export async function deleteProduct(id: number): Promise<void> {
  try {
    const response = await apiClientDelete<void>(`${API_CONFIG.ENDPOINTS.PRODUCTS}/${id}`);
    return response;
  } catch (error) {
    console.error(`Failed to delete product with ID ${id}:`, error);
    throw error;
  }
}

/**
 * Toggle product active status
 */
export async function toggleProductStatus(id: number): Promise<ProductDTO> {
  return apiClientPut<ProductDTO>(`${API_CONFIG.ENDPOINTS.PRODUCTS}/${id}/toggle-status`, {})
}

/**
 * Search products
 */
export async function searchProducts(params: ProductsQueryParams = {}): Promise<ProductsPageResponse> {
  const queryParams = new URLSearchParams()
  
  // Always include page and size with defaults if not provided
  queryParams.append('page', (params.page ?? 0).toString())
  queryParams.append('size', (params.size ?? 10).toString())
  
  if (params.search) queryParams.append('search', params.search)
  if (params.category) queryParams.append('category', params.category)
  if (params.minPrice !== undefined) queryParams.append('minPrice', params.minPrice.toString())
  if (params.maxPrice !== undefined) queryParams.append('maxPrice', params.maxPrice.toString())
  if (params.inStock !== undefined) queryParams.append('inStock', params.inStock.toString())
  if (params.sortBy) queryParams.append('sortBy', params.sortBy)
  if (params.sortDir) queryParams.append('sortDir', params.sortDir)

  const endpoint = `${API_CONFIG.ENDPOINTS.PRODUCTS}/search?${queryParams.toString()}`
  return apiFetch<ProductsPageResponse>(endpoint)
}

/**
 * Get featured products
 */
export async function getFeaturedProducts(): Promise<ProductDTO[]> {
  return apiFetch<ProductDTO[]>(`${API_CONFIG.ENDPOINTS.PRODUCTS}/featured`)
}

/**
 * Get in-stock products
 */
export async function getInStockProducts(params: { page?: number; size?: number } = {}): Promise<ProductsPageResponse> {
  const queryParams = new URLSearchParams()
  if (params.page !== undefined) queryParams.append('page', params.page.toString())
  if (params.size !== undefined) queryParams.append('size', params.size.toString())
  
  return apiFetch<ProductsPageResponse>(`${API_CONFIG.ENDPOINTS.PRODUCTS}/in-stock?${queryParams.toString()}`)
}

/**
 * Get products statistics (total, active, trend)
 */
export async function getProductsStatistics(): Promise<{
  totalProducts: number
  activeProducts: number
  trendPercentage: number
  isPositive: boolean
}> {
  return apiFetch<{
    totalProducts: number
    activeProducts: number
    trendPercentage: number
    isPositive: boolean
  }>(`${API_CONFIG.ENDPOINTS.PRODUCTS}/statistics`)
}

/**
 * Get top selling products
 */
export async function getTopSellingProducts(limit: number = 4): Promise<Array<{
  id: number
  name: string
  sales: number
}>> {
  return apiFetch<Array<{
    id: number
    name: string
    sales: number
  }>>(`${API_CONFIG.ENDPOINTS.ORDER_ITEMS}/top-selling?limit=${limit}`)
}

/**
 * Get top selling packs
 */
export async function getTopSellingPacks(limit: number = 4): Promise<Array<{
  id: number
  name: string
  sales: number
}>> {
  return apiFetch<Array<{
    id: number
    name: string
    sales: number
  }>>(`${API_CONFIG.ENDPOINTS.ORDER_ITEMS}/top-selling-packs?limit=${limit}`)
}


