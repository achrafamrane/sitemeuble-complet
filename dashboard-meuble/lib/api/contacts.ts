/**
 * Contacts API Service
 */

import { apiFetch, API_CONFIG } from './config'
import { apiClientDelete } from './client'

export enum ContactStatus {
  UNREAD = 'UNREAD',
  READ = 'READ',
  REPLIED = 'REPLIED',
  ARCHIVED = 'ARCHIVED'
}

export interface ContactDTO {
  id: number
  name: string
  email: string
  phone?: string
  subject?: string
  message: string
  status: ContactStatus
  createdAt: string
  updatedAt?: string
}

export interface ContactStatistics {
  total: number
  unread: number
  read: number
  replied: number
  archived: number
}

export interface PaginatedContactsResponse {
  content: ContactDTO[]
  pageable: {
    pageNumber: number
    pageSize: number
  }
  totalElements: number
  totalPages: number
  first: boolean
  last: boolean
  numberOfElements: number
  size: number
  number: number
  empty: boolean
}

/**
 * Fetch all contacts with pagination
 */
export async function getAllContacts(
  page: number = 0,
  size: number = 10,
  search?: string,
  status?: ContactStatus
): Promise<PaginatedContactsResponse> {
  const params = new URLSearchParams()
  params.append('page', page.toString())
  params.append('size', size.toString())
  if (search) {
    params.append('search', search)
  }
  if (status) {
    params.append('status', status)
  }
  
  return apiFetch<PaginatedContactsResponse>(`${API_CONFIG.ENDPOINTS.CONTACTS}?${params.toString()}`)
}

/**
 * Fetch all contacts (no pagination)
 */
export async function getAllContactsNoPagination(): Promise<ContactDTO[]> {
  return apiFetch<ContactDTO[]>(`${API_CONFIG.ENDPOINTS.CONTACTS}/all`)
}

/**
 * Fetch a single contact by ID
 */
export async function getContactById(id: number): Promise<ContactDTO> {
  return apiFetch<ContactDTO>(`${API_CONFIG.ENDPOINTS.CONTACTS}/${id}`)
}

/**
 * Fetch contacts by status
 */
export async function getContactsByStatus(status: ContactStatus): Promise<ContactDTO[]> {
  return apiFetch<ContactDTO[]>(`${API_CONFIG.ENDPOINTS.CONTACTS}/status/${status}`)
}

/**
 * Fetch contacts by email
 */
export async function getContactsByEmail(email: string): Promise<ContactDTO[]> {
  return apiFetch<ContactDTO[]>(`${API_CONFIG.ENDPOINTS.CONTACTS}/email/${encodeURIComponent(email)}`)
}

/**
 * Get contact statistics
 */
export async function getContactStatistics(): Promise<ContactStatistics> {
  return apiFetch<ContactStatistics>(`${API_CONFIG.ENDPOINTS.CONTACTS}/statistics`)
}

/**
 * Create a new contact
 */
export async function createContact(
  contact: Omit<ContactDTO, 'id' | 'createdAt' | 'updatedAt'>
): Promise<ContactDTO> {
  return apiFetch<ContactDTO>(API_CONFIG.ENDPOINTS.CONTACTS, {
    method: 'POST',
    body: JSON.stringify(contact),
  })
}

/**
 * Update contact status
 */
export async function updateContactStatus(
  id: number,
  status: ContactStatus
): Promise<ContactDTO> {
  return apiFetch<ContactDTO>(`${API_CONFIG.ENDPOINTS.CONTACTS}/${id}/status?status=${status}`, {
    method: 'PUT',
  })
}

/**
 * Mark contact as read
 */
export async function markContactAsRead(id: number): Promise<ContactDTO> {
  return apiFetch<ContactDTO>(`${API_CONFIG.ENDPOINTS.CONTACTS}/${id}/read`, {
    method: 'PUT',
  })
}

/**
 * Mark contact as replied
 */
export async function markContactAsReplied(id: number): Promise<ContactDTO> {
  return apiFetch<ContactDTO>(`${API_CONFIG.ENDPOINTS.CONTACTS}/${id}/replied`, {
    method: 'PUT',
  })
}

/**
 * Archive contact
 */
export async function archiveContact(id: number): Promise<ContactDTO> {
  return apiFetch<ContactDTO>(`${API_CONFIG.ENDPOINTS.CONTACTS}/${id}/archive`, {
    method: 'PUT',
  })
}

/**
 * Update contact
 */
export async function updateContact(
  id: number,
  contact: Omit<ContactDTO, 'id' | 'createdAt' | 'updatedAt'>
): Promise<ContactDTO> {
  return apiFetch<ContactDTO>(`${API_CONFIG.ENDPOINTS.CONTACTS}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(contact),
  })
}

/**
 * Delete contact
 */
export async function deleteContact(id: number): Promise<void> {
  return apiClientDelete<void>(`${API_CONFIG.ENDPOINTS.CONTACTS}/${id}`)
}

