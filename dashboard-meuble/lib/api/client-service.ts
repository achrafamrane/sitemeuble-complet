/**
 * Client Service API Service
 */

import { apiFetch, API_CONFIG } from './config'
import { apiClientPost, apiClientPut, apiClientDelete } from './client'

export interface ClientServiceDTO {
  id?: number
  companyName: string
  companyNameAr?: string
  subtitle?: string
  subtitleAr?: string
  showAddToCart?: boolean
  address: string
  phone: string
  email: string
  workingDays: string
  workingHours: string
  logoUrl?: string
  logoAltText?: string
  experienceYears?: number
  experienceDescription?: string
  experienceDescriptionAr?: string
  facebookUrl?: string
  instagramUrl?: string
  twitterUrl?: string
  linkedinUrl?: string
  youtubeUrl?: string
  tiktokUrl?: string
  websiteUrl?: string
  active: boolean
  createdAt?: string
  updatedAt?: string
}

/**
 * Fetch all client services
 */
export async function getAllClientServices(): Promise<ClientServiceDTO[]> {
  return apiFetch<ClientServiceDTO[]>(API_CONFIG.ENDPOINTS.CLIENT_SERVICE)
}

/**
 * Fetch active client service
 */
export async function getActiveClientService(): Promise<ClientServiceDTO | null> {
  const url = `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CLIENT_SERVICE}/active`
  
  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
      },
    })

    // Handle 404 silently - no active client service found
    if (response.status === 404) {
      return null
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.message || `HTTP error ${response.status}`)
    }

    return await response.json()
  } catch (error) {
    // Only throw non-404 errors
    if (error instanceof Error && !error.message.includes('404')) {
      throw error
    }
    return null
  }
}

/**
 * Fetch a single client service by ID
 */
export async function getClientServiceById(id: number): Promise<ClientServiceDTO> {
  return apiFetch<ClientServiceDTO>(`${API_CONFIG.ENDPOINTS.CLIENT_SERVICE}/${id}`)
}

/**
 * Create a new client service
 */
export async function createClientService(
  clientService: Omit<ClientServiceDTO, 'id' | 'createdAt' | 'updatedAt'>
): Promise<ClientServiceDTO> {
  return apiClientPost<ClientServiceDTO>(API_CONFIG.ENDPOINTS.CLIENT_SERVICE, clientService)
}

/**
 * Update an existing client service
 */
export async function updateClientService(
  id: number,
  clientService: Omit<ClientServiceDTO, 'id' | 'createdAt' | 'updatedAt'>
): Promise<ClientServiceDTO> {
  return apiClientPut<ClientServiceDTO>(`${API_CONFIG.ENDPOINTS.CLIENT_SERVICE}/${id}`, clientService)
}

/**
 * Delete a client service
 */
export async function deleteClientService(id: number): Promise<void> {
  return apiClientDelete<void>(`${API_CONFIG.ENDPOINTS.CLIENT_SERVICE}/${id}`)
}

/**
 * Activate a client service
 */
export async function activateClientService(id: number): Promise<ClientServiceDTO> {
  return apiClientPut<ClientServiceDTO>(`${API_CONFIG.ENDPOINTS.CLIENT_SERVICE}/${id}/activate`, {})
}

/**
 * Deactivate a client service
 */
export async function deactivateClientService(id: number): Promise<ClientServiceDTO> {
  return apiClientPut<ClientServiceDTO>(`${API_CONFIG.ENDPOINTS.CLIENT_SERVICE}/${id}/deactivate`, {})
}

/**
 * Search client services by company name
 */
export async function searchClientServices(query: string): Promise<ClientServiceDTO[]> {
  return apiFetch<ClientServiceDTO[]>(`${API_CONFIG.ENDPOINTS.CLIENT_SERVICE}/search?companyName=${encodeURIComponent(query)}`)
}

