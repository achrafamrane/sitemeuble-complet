/**
 * Wilayas API Service
 */

import { apiFetch, API_CONFIG } from './config'

export interface WilayaDTO {
  id: number
  code: string
  name: string
  communes?: string[]
  region?: string
}

/**
 * Fetch all wilayas
 */
export async function getAllWilayas(): Promise<WilayaDTO[]> {
  return apiFetch<WilayaDTO[]>(API_CONFIG.ENDPOINTS.WILAYAS)
}

/**
 * Fetch a single wilaya by ID
 */
export async function getWilayaById(id: number): Promise<WilayaDTO> {
  return apiFetch<WilayaDTO>(`${API_CONFIG.ENDPOINTS.WILAYAS}/${id}`)
}

/**
 * Fetch wilaya by code
 */
export async function getWilayaByCode(code: string): Promise<WilayaDTO> {
  return apiFetch<WilayaDTO>(`${API_CONFIG.ENDPOINTS.WILAYAS}/code/${code}`)
}

