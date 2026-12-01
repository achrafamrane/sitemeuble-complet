/**
 * Hero Image API
 */

import { API_CONFIG, apiFetch } from './config'
import { apiClientPut, apiClientDelete } from './client'

export interface HeroImageDTO {
  id: number
  imageUrl: string
  isPrimary: boolean
  sortOrder: number
  createdAt: string
  updatedAt: string
}

export interface HeroImageUploadResponse {
  message: string
  heroImage: HeroImageDTO
}

export interface MultipleHeroImageUploadResponse {
  message: string
  imageCount: number
  images: HeroImageDTO[]
}

/**
 * Get all hero images
 */
export async function getHeroImages(): Promise<HeroImageDTO[]> {
  return apiFetch<HeroImageDTO[]>('/api/hero-image')
}

/**
 * Get primary hero image
 */
export async function getPrimaryHeroImage(): Promise<HeroImageDTO | null> {
  try {
    return await apiFetch<HeroImageDTO>('/api/hero-image/primary')
  } catch (error: any) {
    if (error.statusCode === 404) {
      return null
    }
    throw error
  }
}

/**
 * Get hero image by ID
 */
export async function getHeroImageById(id: number): Promise<HeroImageDTO> {
  return apiFetch<HeroImageDTO>(`/api/hero-image/${id}`)
}

/**
 * Upload multiple hero images
 */
export async function uploadHeroImages(
  files: File[],
  setFirstAsPrimary: boolean = true
): Promise<MultipleHeroImageUploadResponse> {
  const formData = new FormData()
  
  files.forEach(file => {
    formData.append('files', file)
  })
  
  formData.append('setFirstAsPrimary', setFirstAsPrimary.toString())

  // Use authenticated fetch for file uploads
  const token = localStorage.getItem('access_token') || ''
  const response = await fetch(
    `${API_CONFIG.BASE_URL}/api/hero-image/upload-multiple?setFirstAsPrimary=${setFirstAsPrimary}`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    }
  )

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData.error || `HTTP error ${response.status}`)
  }

  return await response.json()
}

/**
 * Upload a single hero image
 */
export async function uploadHeroImage(
  file: File,
  isPrimary: boolean = false,
  sortOrder?: number
): Promise<HeroImageUploadResponse> {
  const formData = new FormData()
  formData.append('file', file)

  const queryParams = new URLSearchParams()
  queryParams.append('isPrimary', isPrimary.toString())
  if (sortOrder !== undefined) {
    queryParams.append('sortOrder', sortOrder.toString())
  }

  // Use authenticated fetch for file uploads
  const token = localStorage.getItem('access_token') || ''
  const response = await fetch(
    `${API_CONFIG.BASE_URL}/api/hero-image/upload?${queryParams.toString()}`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    }
  )

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData.error || `HTTP error ${response.status}`)
  }

  return await response.json()
}

/**
 * Set hero image as primary
 */
export async function setHeroImageAsPrimary(id: number): Promise<HeroImageDTO> {
  return apiClientPut<HeroImageDTO>(`/api/hero-image/${id}/set-primary`, {})
}

/**
 * Update hero image
 */
export async function updateHeroImage(
  id: number,
  data: Partial<HeroImageDTO>
): Promise<HeroImageDTO> {
  return apiClientPut<HeroImageDTO>(`/api/hero-image/${id}`, data)
}

/**
 * Delete hero image by ID
 */
export async function deleteHeroImage(id: number): Promise<void> {
  return apiClientDelete<void>(`/api/hero-image/${id}`)
}

/**
 * Delete all hero images
 */
export async function deleteAllHeroImages(): Promise<void> {
  return apiClientDelete<void>('/api/hero-image')
}

