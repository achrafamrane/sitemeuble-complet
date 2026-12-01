/**
 * Client Service (Settings/Contacts) API Service
 */

import { apiFetch, API_CONFIG } from './config'

const CLIENT_SERVICE_ENDPOINT = '/api/client-service'

export interface ClientServiceDTO {
  id?: number
  companyName: string
  companyNameAr?: string
  subtitle?: string
  subtitleAr?: string
  showAddToCart?: boolean
  companyEmail: string
  companyPhone: string
  companyAddress?: string
  companyDescription?: string
  companyDescriptionAr?: string
  experienceDescription?: string
  experienceDescriptionAr?: string
  experienceYears?: number
  supportHours?: string
  isActive: boolean
}

/**
 * Fetch all client services
 */
export async function getAllClientServices(): Promise<ClientServiceDTO[]> {
  return apiFetch<ClientServiceDTO[]>(CLIENT_SERVICE_ENDPOINT)
}

/**
 * Fetch active client service
 */
export async function getActiveClientService(): Promise<ClientServiceDTO> {
  return apiFetch<ClientServiceDTO>(`${CLIENT_SERVICE_ENDPOINT}/active`)
}

/**
 * Fetch a single client service by ID
 */
export async function getClientServiceById(id: number): Promise<ClientServiceDTO> {
  return apiFetch<ClientServiceDTO>(`${CLIENT_SERVICE_ENDPOINT}/${id}`)
}

/**
 * Create a new client service
 */
export async function createClientService(service: Partial<ClientServiceDTO>): Promise<ClientServiceDTO> {
  return apiFetch<ClientServiceDTO>(CLIENT_SERVICE_ENDPOINT, {
    method: 'POST',
    body: JSON.stringify(service),
  })
}

/**
 * Update an existing client service
 */
export async function updateClientService(id: number, service: Partial<ClientServiceDTO>): Promise<ClientServiceDTO> {
  return apiFetch<ClientServiceDTO>(`${CLIENT_SERVICE_ENDPOINT}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(service),
  })
}

/**
 * Delete a client service
 */
export async function deleteClientService(id: number): Promise<void> {
  return apiFetch<void>(`${CLIENT_SERVICE_ENDPOINT}/${id}`, {
    method: 'DELETE',
  })
}

/**
 * Activate client service
 */
export async function activateClientService(id: number): Promise<ClientServiceDTO> {
  return apiFetch<ClientServiceDTO>(`${CLIENT_SERVICE_ENDPOINT}/${id}/activate`, {
    method: 'PUT',
  })
}

/**
 * Deactivate client service
 */
export async function deactivateClientService(id: number): Promise<ClientServiceDTO> {
  return apiFetch<ClientServiceDTO>(`${CLIENT_SERVICE_ENDPOINT}/${id}/deactivate`, {
    method: 'PUT',
  })
}

/**
 * Search client services by company name
 */
export async function searchClientServices(companyName: string): Promise<ClientServiceDTO[]> {
  return apiFetch<ClientServiceDTO[]>(`${CLIENT_SERVICE_ENDPOINT}/search?companyName=${encodeURIComponent(companyName)}`)
}


