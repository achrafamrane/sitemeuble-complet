/**
 * Packs API Service
 */

import { apiFetch, API_CONFIG } from './config'

export interface PackProductDTO {
  productId: number
  quantity: number
}

export interface PackDTO {
  id?: number
  name: string
  description: string
  image: string
  products?: string[]
  originalPrice: number
  packPrice: number
  savings?: number
  features?: string[]
  category: string
  isAvailable?: boolean
  validUntil?: string
  deliveryCompany?: string
}

export interface PackCreateUpdateDTO {
  id?: number
  name: string
  description: string
  image: string
  originalPrice: number
  packPrice: number
  features?: string
  category: string
  isAvailable?: boolean
  validUntil?: string
  deliveryCompanyId?: number
}

/**
 * Fetch all packs
 */
export async function getAllPacks(): Promise<PackDTO[]> {
  return apiFetch<PackDTO[]>(API_CONFIG.ENDPOINTS.PACKS)
}

/**
 * Fetch available packs only
 */
export async function getAvailablePacks(): Promise<PackDTO[]> {
  return apiFetch<PackDTO[]>(`${API_CONFIG.ENDPOINTS.PACKS}/available`)
}

/**
 * Fetch a single pack by ID
 */
export async function getPackById(id: number): Promise<PackDTO> {
  return apiFetch<PackDTO>(`${API_CONFIG.ENDPOINTS.PACKS}/${id}`)
}

/**
 * Create a new pack
 */
export async function createPack(pack: PackCreateUpdateDTO): Promise<any> {
  return apiFetch<any>(API_CONFIG.ENDPOINTS.PACKS, {
    method: 'POST',
    body: JSON.stringify(pack),
  })
}

/**
 * Update an existing pack
 */
export async function updatePack(id: number, pack: PackCreateUpdateDTO): Promise<any> {
  return apiFetch<any>(`${API_CONFIG.ENDPOINTS.PACKS}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(pack),
  })
}

/**
 * Delete a pack
 */
export async function deletePack(id: number): Promise<void> {
  return apiFetch<void>(`${API_CONFIG.ENDPOINTS.PACKS}/${id}`, {
    method: 'DELETE',
  })
}

/**
 * Toggle pack availability
 */
export async function togglePackAvailability(id: number): Promise<any> {
  return apiFetch<any>(`${API_CONFIG.ENDPOINTS.PACKS}/${id}/toggle`, {
    method: 'PUT',
  })
}

/**
 * Add product to pack
 */
export async function addProductToPack(packId: number, productId: number, quantity: number = 1): Promise<any> {
  return apiFetch<any>(`${API_CONFIG.ENDPOINTS.PACKS}/${packId}/products/${productId}?quantity=${quantity}`, {
    method: 'POST',
  })
}

/**
 * Remove product from pack
 */
export async function removeProductFromPack(packId: number, productId: number): Promise<any> {
  return apiFetch<any>(`${API_CONFIG.ENDPOINTS.PACKS}/${packId}/products/${productId}`, {
    method: 'DELETE',
  })
}

/**
 * Search packs by name
 */
export async function searchPacks(name: string): Promise<PackDTO[]> {
  return apiFetch<PackDTO[]>(`${API_CONFIG.ENDPOINTS.PACKS}/search?name=${encodeURIComponent(name)}`)
}

/**
 * Get packs by category
 */
export async function getPacksByCategory(category: string): Promise<PackDTO[]> {
  return apiFetch<PackDTO[]>(`${API_CONFIG.ENDPOINTS.PACKS}/category/${encodeURIComponent(category)}`)
}


