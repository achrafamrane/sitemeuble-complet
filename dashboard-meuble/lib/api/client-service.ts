/**
 * Client Service API Service
 */

import { apiFetch, API_CONFIG } from './config'

export interface ClientServiceDTO {
  id?: number
  companyName: string
  address: string
  phone: string
  email: string
  workingDays: string
  workingHours: string
  logoUrl?: string
  logoAltText?: string
  experienceYears?: number
  experienceDescription?: string
  facebookUrl?: string
  instagramUrl?: string
  twitterUrl?: string
  linkedinUrl?: string
  youtubeUrl?: string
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
export async function getActiveClientService(): Promise<ClientServiceDTO> {
  return apiFetch<ClientServiceDTO>(`${API_CONFIG.ENDPOINTS.CLIENT_SERVICE}/active`)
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
  return apiFetch<ClientServiceDTO>(API_CONFIG.ENDPOINTS.CLIENT_SERVICE, {
    method: 'POST',
    body: JSON.stringify(clientService),
  })
}

/**
 * Update an existing client service
 */
export async function updateClientService(
  id: number,
  clientService: Omit<ClientServiceDTO, 'id' | 'createdAt' | 'updatedAt'>
): Promise<ClientServiceDTO> {
  return apiFetch<ClientServiceDTO>(`${API_CONFIG.ENDPOINTS.CLIENT_SERVICE}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(clientService),
  })
}

/**
 * Delete a client service
 */
export async function deleteClientService(id: number): Promise<void> {
  return apiFetch<void>(`${API_CONFIG.ENDPOINTS.CLIENT_SERVICE}/${id}`, {
    method: 'DELETE',
  })
}

/**
 * Activate a client service
 */
export async function activateClientService(id: number): Promise<ClientServiceDTO> {
  return apiFetch<ClientServiceDTO>(`${API_CONFIG.ENDPOINTS.CLIENT_SERVICE}/${id}/activate`, {
    method: 'PUT',
  })
}

/**
 * Deactivate a client service
 */
export async function deactivateClientService(id: number): Promise<ClientServiceDTO> {
  return apiFetch<ClientServiceDTO>(`${API_CONFIG.ENDPOINTS.CLIENT_SERVICE}/${id}/deactivate`, {
    method: 'PUT',
  })
}

/**
 * Search client services by company name
 */
export async function searchClientServices(query: string): Promise<ClientServiceDTO[]> {
  return apiFetch<ClientServiceDTO[]>(`${API_CONFIG.ENDPOINTS.CLIENT_SERVICE}/search?companyName=${encodeURIComponent(query)}`)
}

