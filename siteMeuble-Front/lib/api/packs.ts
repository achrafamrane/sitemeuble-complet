/**
 * Packs API Service
 */

import { apiFetch, API_CONFIG } from './config'
import { apiClientPost, apiClientPut, apiClientDelete } from './client'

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
  return apiClientPost<any>(API_CONFIG.ENDPOINTS.PACKS, pack)
}

/**
 * Update an existing pack
 */
export async function updatePack(id: number, pack: PackCreateUpdateDTO): Promise<any> {
  return apiClientPut<any>(`${API_CONFIG.ENDPOINTS.PACKS}/${id}`, pack)
}

/**
 * Delete a pack
 */
export async function deletePack(id: number): Promise<void> {
  return apiClientDelete<void>(`${API_CONFIG.ENDPOINTS.PACKS}/${id}`)
}

/**
 * Toggle pack availability
 */
export async function togglePackAvailability(id: number): Promise<any> {
  return apiClientPut<any>(`${API_CONFIG.ENDPOINTS.PACKS}/${id}/toggle`, {})
}

/**
 * Add product to pack
 */
export async function addProductToPack(packId: number, productId: number, quantity: number = 1): Promise<any> {
  return apiClientPost<any>(`${API_CONFIG.ENDPOINTS.PACKS}/${packId}/products/${productId}?quantity=${quantity}`, {})
}

/**
 * Remove product from pack
 */
export async function removeProductFromPack(packId: number, productId: number): Promise<any> {
  return apiClientDelete<any>(`${API_CONFIG.ENDPOINTS.PACKS}/${packId}/products/${productId}`)
}

/**
 * Search packs by name
 */
export async function searchPacks(name: string): Promise<PackDTO[]> {
  return apiFetch<PackDTO[]>(`${API_CONFIG.ENDPOINTS.PACKS}/search?name=${encodeURIComponent(name)}`)
}

