/**
 * Categories API Service
 */

import { apiClientGet, apiClientPost, apiClientPut, apiClientDelete } from './client'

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
  return apiClientGet<CategoryDTO[]>('/api/categories')
}

/**
 * Fetch active categories only
 */
export async function getActiveCategories(): Promise<CategoryDTO[]> {
  return apiClientGet<CategoryDTO[]>('/api/categories/active')
}

/**
 * Fetch a single category by ID
 */
export async function getCategoryById(id: number): Promise<CategoryDTO> {
  return apiClientGet<CategoryDTO>(`/api/categories/${id}`)
}

/**
 * Create a new category
 */
export async function createCategory(
  category: Omit<CategoryDTO, 'id' | 'productCount'>
): Promise<CategoryDTO> {
  return apiClientPost<CategoryDTO>('/api/categories', category)
}

/**
 * Update an existing category
 */
export async function updateCategory(
  id: number,
  category: Omit<CategoryDTO, 'id' | 'productCount'>
): Promise<CategoryDTO> {
  return apiClientPut<CategoryDTO>(`/api/categories/${id}`, category)
}

/**
 * Delete a category
 */
export async function deleteCategory(id: number): Promise<void> {
  return apiClientDelete<void>(`/api/categories/${id}`)
}

/**
 * Toggle category active status
 */
export async function toggleCategoryStatus(id: number): Promise<CategoryDTO> {
  return apiClientPut<CategoryDTO>(`/api/categories/${id}/toggle-status`, {})
}

/**
 * Search categories by name or description
 */
export async function searchCategories(query: string): Promise<CategoryDTO[]> {
  return apiClientGet<CategoryDTO[]>(`/api/categories/search?q=${encodeURIComponent(query)}`)
}

/**
 * Recalculate product counts for all categories
 */
export async function recalculateProductCounts(): Promise<{ message: string }> {
  return apiClientPost<{ message: string }>('/api/categories/recalculate-counts', {})
}

