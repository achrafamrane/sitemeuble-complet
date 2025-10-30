/**
 * Categories API Service
 */

import { apiFetch, API_CONFIG } from './config'

export interface CategoryDTO {
  id?: number
  name: string
  description: string
  image: string
  icon?: string
  slug: string
  active: boolean
  productCount?: number
}

/**
 * Fetch all categories
 */
export async function getAllCategories(): Promise<CategoryDTO[]> {
  return apiFetch<CategoryDTO[]>(API_CONFIG.ENDPOINTS.CATEGORIES)
}

/**
 * Fetch active categories only
 */
export async function getActiveCategories(): Promise<CategoryDTO[]> {
  return apiFetch<CategoryDTO[]>(`${API_CONFIG.ENDPOINTS.CATEGORIES}/active`)
}

/**
 * Fetch a single category by ID
 */
export async function getCategoryById(id: number): Promise<CategoryDTO> {
  return apiFetch<CategoryDTO>(`${API_CONFIG.ENDPOINTS.CATEGORIES}/${id}`)
}

/**
 * Create a new category
 */
export async function createCategory(
  category: Omit<CategoryDTO, 'id' | 'productCount'>
): Promise<CategoryDTO> {
  return apiFetch<CategoryDTO>(API_CONFIG.ENDPOINTS.CATEGORIES, {
    method: 'POST',
    body: JSON.stringify(category),
  })
}

/**
 * Update an existing category
 */
export async function updateCategory(
  id: number,
  category: Omit<CategoryDTO, 'id' | 'productCount'>
): Promise<CategoryDTO> {
  return apiFetch<CategoryDTO>(`${API_CONFIG.ENDPOINTS.CATEGORIES}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(category),
  })
}

/**
 * Delete a category
 */
export async function deleteCategory(id: number): Promise<void> {
  return apiFetch<void>(`${API_CONFIG.ENDPOINTS.CATEGORIES}/${id}`, {
    method: 'DELETE',
  })
}

/**
 * Toggle category active status
 */
export async function toggleCategoryStatus(id: number): Promise<CategoryDTO> {
  return apiFetch<CategoryDTO>(`${API_CONFIG.ENDPOINTS.CATEGORIES}/${id}/toggle-status`, {
    method: 'PUT',
  })
}

/**
 * Search categories by name or description
 */
export async function searchCategories(query: string): Promise<CategoryDTO[]> {
  return apiFetch<CategoryDTO[]>(`${API_CONFIG.ENDPOINTS.CATEGORIES}/search?q=${encodeURIComponent(query)}`)
}

/**
 * Recalculate product counts for all categories
 */
export async function recalculateProductCounts(): Promise<{ message: string }> {
  return apiFetch<{ message: string }>(`${API_CONFIG.ENDPOINTS.CATEGORIES}/recalculate-counts`, {
    method: 'POST',
  })
}

