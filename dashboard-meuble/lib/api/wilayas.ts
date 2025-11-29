/**
 * Wilayas API Service
 */

import { apiClientGet, apiClientPost, apiClientPut, apiClientDelete } from './client'

export interface WilayaDTO {
  id?: number
  code: string
  name: string
  communes: string[]
  region: string
}

export interface Page<T> {
  content: T[]
  totalElements: number
  totalPages: number
  size: number
  number: number
}

/**
 * Fetch all wilayas
 */
export async function getAllWilayas(): Promise<WilayaDTO[]> {
  return apiClientGet<WilayaDTO[]>('/api/wilayas')
}

/**
 * Fetch all wilayas with pagination
 */
export async function getAllWilayasPaged(
  page: number = 0,
  size: number = 10,
  sortBy: string = 'code',
  sortDir: string = 'asc'
): Promise<Page<WilayaDTO>> {
  return apiClientGet<Page<WilayaDTO>>(
    `/api/wilayas/paged?page=${page}&size=${size}&sortBy=${sortBy}&sortDir=${sortDir}`
  )
}

/**
 * Fetch all wilayas ordered by name
 */
export async function getAllWilayasOrderedByName(): Promise<WilayaDTO[]> {
  return apiClientGet<WilayaDTO[]>('/api/wilayas/ordered-by-name')
}

/**
 * Fetch a single wilaya by ID
 */
export async function getWilayaById(id: number): Promise<WilayaDTO> {
  return apiClientGet<WilayaDTO>(`/api/wilayas/${id}`)
}

/**
 * Fetch a single wilaya by Code
 */
export async function getWilayaByCode(code: string): Promise<WilayaDTO> {
  return apiClientGet<WilayaDTO>(`/api/wilayas/code/${code}`)
}

/**
 * Create a new wilaya
 */
export async function createWilaya(
  wilaya: Omit<WilayaDTO, 'id'>
): Promise<WilayaDTO> {
  return apiClientPost<WilayaDTO>('/api/wilayas', wilaya)
}

/**
 * Update an existing wilaya
 */
export async function updateWilaya(
  id: number,
  wilaya: Omit<WilayaDTO, 'id'>
): Promise<WilayaDTO> {
  return apiClientPut<WilayaDTO>(`/api/wilayas/${id}`, wilaya)
}

/**
 * Delete a wilaya
 */
export async function deleteWilaya(id: number): Promise<void> {
  return apiClientDelete<void>(`/api/wilayas/${id}`)
}

/**
 * Search wilayas by name
 */
export async function searchWilayas(name: string): Promise<WilayaDTO[]> {
  return apiClientGet<WilayaDTO[]>(`/api/wilayas/search?name=${encodeURIComponent(name)}`)
}

/**
 * Get all regions
 */
export async function getAllRegions(): Promise<string[]> {
  return apiClientGet<string[]>('/api/wilayas/regions')
}

