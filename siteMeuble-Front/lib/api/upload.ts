/**
 * File Upload API Service
 */

import { API_CONFIG } from './config'

export interface UploadResponse {
  url: string
  path: string
  filename: string
  size: number
  contentType: string
}

/**
 * Upload logo image
 */
export async function uploadLogo(file: File): Promise<UploadResponse> {
  const formData = new FormData()
  formData.append('file', file)

  const response = await fetch(`${API_CONFIG.BASE_URL}/api/upload/logo`, {
    method: 'POST',
    body: formData,
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData.error || `HTTP error ${response.status}`)
  }

  return await response.json()
}

/**
 * Upload product image
 */
export async function uploadProductImage(file: File): Promise<UploadResponse> {
  const formData = new FormData()
  formData.append('file', file)

  const response = await fetch(`${API_CONFIG.BASE_URL}/api/upload/product`, {
    method: 'POST',
    body: formData,
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData.error || `HTTP error ${response.status}`)
  }

  return await response.json()
}

/**
 * Delete uploaded file
 */
export async function deleteUploadedFile(filePath: string): Promise<void> {
  // Use authenticated fetch for file deletion
  const token = localStorage.getItem('access_token') || ''
  const response = await fetch(`${API_CONFIG.BASE_URL}/api/upload?path=${encodeURIComponent(filePath)}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData.error || `HTTP error ${response.status}`)
  }
}

