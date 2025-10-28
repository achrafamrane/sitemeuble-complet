/**
 * Delivery Companies API Service
 */

import { apiFetch, API_CONFIG } from './config'

export interface DeliveryCompanyDTO {
  id?: number
  name: string
  code: string
  description?: string
  estimatedDeliveryDays: number
  freeDeliveryThreshold?: number
  baseFee?: number
  active: boolean
}

/**
 * Fetch all delivery companies
 */
export async function getAllDeliveryCompanies(): Promise<DeliveryCompanyDTO[]> {
  return apiFetch<DeliveryCompanyDTO[]>(API_CONFIG.ENDPOINTS.DELIVERY_COMPANIES)
}

/**
 * Fetch active delivery companies only
 */
export async function getActiveDeliveryCompanies(): Promise<DeliveryCompanyDTO[]> {
  return apiFetch<DeliveryCompanyDTO[]>(`${API_CONFIG.ENDPOINTS.DELIVERY_COMPANIES}/active`)
}

/**
 * Fetch a single delivery company by ID
 */
export async function getDeliveryCompanyById(id: number): Promise<DeliveryCompanyDTO> {
  return apiFetch<DeliveryCompanyDTO>(`${API_CONFIG.ENDPOINTS.DELIVERY_COMPANIES}/${id}`)
}

/**
 * Fetch delivery company by name
 */
export async function getDeliveryCompanyByName(name: string): Promise<DeliveryCompanyDTO> {
  return apiFetch<DeliveryCompanyDTO>(`${API_CONFIG.ENDPOINTS.DELIVERY_COMPANIES}/name/${encodeURIComponent(name)}`)
}

/**
 * Create a new delivery company
 */
export async function createDeliveryCompany(company: Partial<DeliveryCompanyDTO>): Promise<DeliveryCompanyDTO> {
  return apiFetch<DeliveryCompanyDTO>(API_CONFIG.ENDPOINTS.DELIVERY_COMPANIES, {
    method: 'POST',
    body: JSON.stringify(company),
  })
}

/**
 * Update an existing delivery company
 */
export async function updateDeliveryCompany(id: number, company: Partial<DeliveryCompanyDTO>): Promise<DeliveryCompanyDTO> {
  return apiFetch<DeliveryCompanyDTO>(`${API_CONFIG.ENDPOINTS.DELIVERY_COMPANIES}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(company),
  })
}

/**
 * Delete a delivery company
 */
export async function deleteDeliveryCompany(id: number): Promise<void> {
  return apiFetch<void>(`${API_CONFIG.ENDPOINTS.DELIVERY_COMPANIES}/${id}`, {
    method: 'DELETE',
  })
}

/**
 * Toggle delivery company status
 */
export async function toggleDeliveryCompanyStatus(id: number): Promise<DeliveryCompanyDTO> {
  return apiFetch<DeliveryCompanyDTO>(`${API_CONFIG.ENDPOINTS.DELIVERY_COMPANIES}/${id}/toggle-status`, {
    method: 'PUT',
  })
}

/**
 * Search delivery companies by name
 */
export async function searchDeliveryCompanies(name: string): Promise<DeliveryCompanyDTO[]> {
  return apiFetch<DeliveryCompanyDTO[]>(`${API_CONFIG.ENDPOINTS.DELIVERY_COMPANIES}/search?name=${encodeURIComponent(name)}`)
}


