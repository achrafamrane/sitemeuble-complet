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
  scope: 'ALL_PRODUCTS' | 'CATEGORY' | 'PRODUCT' | 'PACK'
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
 * Fetch a single promotion by ID
 */
export async function getPromotionById(id: number): Promise<PromotionDTO> {
  return apiFetch<PromotionDTO>(`${API_CONFIG.ENDPOINTS.PROMOTIONS}/${id}/details`)
}

/**
 * Create a new promotion
 */
export async function createPromotion(promotion: Partial<PromotionDTO>): Promise<PromotionDTO> {
  // If promotion has scope-specific data, use the scope endpoint
  if (promotion.scope && (promotion.scope === 'CATEGORY' || promotion.scope === 'PRODUCT')) {
    return apiFetch<PromotionDTO>(`${API_CONFIG.ENDPOINTS.PROMOTIONS}/create-with-scope`, {
      method: 'POST',
      body: JSON.stringify({
        ...promotion,
        categoryIds: promotion.applicableCategories?.map(c => c.id) || [],
        productIds: promotion.applicableProducts?.map(p => p.id) || [],
      }),
    })
  }
  
  return apiFetch<PromotionDTO>(API_CONFIG.ENDPOINTS.PROMOTIONS, {
    method: 'POST',
    body: JSON.stringify(promotion),
  })
}

/**
 * Update an existing promotion
 */
export async function updatePromotion(id: number, promotion: Partial<PromotionDTO>): Promise<PromotionDTO> {
  return apiFetch<PromotionDTO>(`${API_CONFIG.ENDPOINTS.PROMOTIONS}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(promotion),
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


