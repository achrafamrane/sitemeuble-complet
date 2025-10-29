/**
 * Product Colors API Service
 */

import { apiFetch, API_CONFIG } from './config'

export interface ProductColorDTO {
  id?: number
  name: string
  hex: string
  product?: {
    id: number
    name?: string
  }
}

export interface ProductColorCreateDTO {
  name: string
  hex: string
  product: {
    id: number
  }
}

/**
 * Fetch all product colors
 */
export async function getAllProductColors(): Promise<ProductColorDTO[]> {
  return apiFetch<ProductColorDTO[]>(API_CONFIG.ENDPOINTS.PRODUCT_COLORS)
}

/**
 * Fetch a single product color by ID
 */
export async function getProductColorById(id: number): Promise<ProductColorDTO> {
  return apiFetch<ProductColorDTO>(`${API_CONFIG.ENDPOINTS.PRODUCT_COLORS}/${id}`)
}

/**
 * Fetch colors by product ID
 */
export async function getColorsByProductId(productId: number): Promise<ProductColorDTO[]> {
  return apiFetch<ProductColorDTO[]>(`${API_CONFIG.ENDPOINTS.PRODUCT_COLORS}/product/${productId}`)
}

/**
 * Create a new product color
 */
export async function createProductColor(
  color: ProductColorCreateDTO
): Promise<ProductColorDTO> {
  return apiFetch<ProductColorDTO>(API_CONFIG.ENDPOINTS.PRODUCT_COLORS, {
    method: 'POST',
    body: JSON.stringify(color),
  })
}

/**
 * Update an existing product color
 */
export async function updateProductColor(
  id: number,
  color: Partial<ProductColorCreateDTO>
): Promise<ProductColorDTO> {
  return apiFetch<ProductColorDTO>(`${API_CONFIG.ENDPOINTS.PRODUCT_COLORS}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(color),
  })
}

/**
 * Delete a product color
 */
export async function deleteProductColor(id: number): Promise<void> {
  return apiFetch<void>(`${API_CONFIG.ENDPOINTS.PRODUCT_COLORS}/${id}`, {
    method: 'DELETE',
  })
}

/**
 * Delete all colors for a product
 */
export async function deleteColorsByProductId(productId: number): Promise<void> {
  return apiFetch<void>(`${API_CONFIG.ENDPOINTS.PRODUCT_COLORS}/product/${productId}`, {
    method: 'DELETE',
  })
}

/**
 * Get color count for a product
 */
export async function getColorCountByProductId(productId: number): Promise<{ productId: number; colorCount: number }> {
  return apiFetch<{ productId: number; colorCount: number }>(
    `${API_CONFIG.ENDPOINTS.PRODUCT_COLORS}/product/${productId}/count`
  )
}

