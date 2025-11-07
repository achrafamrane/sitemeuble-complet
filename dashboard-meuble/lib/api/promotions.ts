/**
 * Promotions API Service
 */

import { apiFetch, API_CONFIG } from './config'

export interface PromotionDTO {
  id?: number
  title: string
  description: string
  image?: string
  type: 'PERCENTAGE' | 'FIXED_AMOUNT' | 'FREE_SHIPPING'
  discount: number
  code: string
  validFrom: string
  validUntil: string
  isActive: boolean
  minOrderAmount?: number
  scope: 'ALL_PRODUCTS' | 'SPECIFIC_CATEGORIES' | 'SPECIFIC_PRODUCTS' | 'ALL_PACKS'
  applicableCategories?: Array<{ id: number; name: string; slug: string }>
  applicableProducts?: Array<{ id: number; name: string; price: number }>
}

/**
 * Fetch all promotions
 */
export async function getAllPromotions(): Promise<PromotionDTO[]> {
  return apiFetch<PromotionDTO[]>(API_CONFIG.ENDPOINTS.PROMOTIONS)
}

/**
 * Fetch active promotions only
 */
export async function getActivePromotions(): Promise<PromotionDTO[]> {
  return apiFetch<PromotionDTO[]>(`${API_CONFIG.ENDPOINTS.PROMOTIONS}/active`)
}

/**
 * Get count of active promotions
 */
export async function getActivePromotionsCount(): Promise<number> {
  return apiFetch<number>(`${API_CONFIG.ENDPOINTS.PROMOTIONS}/active/count`)
}

/**
 * Fetch a single promotion by ID
 */
export async function getPromotionById(id: number): Promise<PromotionDTO> {
  return apiFetch<PromotionDTO>(`${API_CONFIG.ENDPOINTS.PROMOTIONS}/${id}/details`)
}

/**
 * Create a new promotion
 */
export async function createPromotion(promotion: Partial<PromotionDTO>): Promise<PromotionDTO> {
  const payload: any = { ...promotion }
  
  // Prepare the data for the create-with-scope endpoint
  payload.categoryIds = promotion.applicableCategories?.map(c => c.id) || []
  payload.productIds = promotion.applicableProducts?.map(p => p.id) || []
  
  delete payload.applicableCategories
  delete payload.applicableProducts
  
  // Always use the create-with-scope endpoint as it handles all scope types
  return apiFetch<PromotionDTO>(`${API_CONFIG.ENDPOINTS.PROMOTIONS}/create-with-scope`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

/**
 * Update an existing promotion
 */
export async function updatePromotion(id: number, promotion: Partial<PromotionDTO>): Promise<PromotionDTO> {
  const payload: any = { ...promotion }
  
  // If promotion has scope-specific data, prepare the data
  if (promotion.scope && (promotion.scope === 'SPECIFIC_CATEGORIES' || promotion.scope === 'SPECIFIC_PRODUCTS')) {
    payload.categoryIds = promotion.applicableCategories?.map(c => c.id) || []
    payload.productIds = promotion.applicableProducts?.map(p => p.id) || []
    
    delete payload.applicableCategories
    delete payload.applicableProducts
  }
  
  return apiFetch<PromotionDTO>(`${API_CONFIG.ENDPOINTS.PROMOTIONS}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

/**
 * Delete a promotion
 */
export async function deletePromotion(id: number): Promise<void> {
  return apiFetch<void>(`${API_CONFIG.ENDPOINTS.PROMOTIONS}/${id}`, {
    method: 'DELETE',
  })
}

/**
 * Toggle promotion status
 */
export async function togglePromotionStatus(id: number): Promise<PromotionDTO> {
  return apiFetch<PromotionDTO>(`${API_CONFIG.ENDPOINTS.PROMOTIONS}/${id}/toggle`, {
    method: 'PUT',
  })
}

/**
 * Validate a promotion code
 */
export async function validatePromotionCode(code: string, orderAmount: number): Promise<boolean> {
  return apiFetch<boolean>(`${API_CONFIG.ENDPOINTS.PROMOTIONS}/validate?code=${encodeURIComponent(code)}&orderAmount=${orderAmount}`, {
    method: 'POST',
  })
}

/**
 * Calculate discount for a promotion code
 */
export async function calculateDiscount(code: string, orderAmount: number): Promise<number> {
  return apiFetch<number>(`${API_CONFIG.ENDPOINTS.PROMOTIONS}/calculate-discount?code=${encodeURIComponent(code)}&orderAmount=${orderAmount}`, {
    method: 'POST',
  })
}

/**
 * Get promotions by scope
 */
export async function getPromotionsByScope(scope: string): Promise<PromotionDTO[]> {
  return apiFetch<PromotionDTO[]>(`${API_CONFIG.ENDPOINTS.PROMOTIONS}/scope/${scope}`)
}


