/**
 * Product Images API
 */

import { API_CONFIG, apiFetch } from './config'
import { apiClientPost, apiClientPut, apiClientDelete } from './client'

export interface ProductImageDTO {
  id: number
  imageUrl: string
  isPrimary: boolean
  sortOrder: number
  product?: {
    id: number
  }
}

export interface MultiImageUploadResponse {
  message: string
  productId: number
  imageCount: number
  images: ProductImageDTO[]
}

export interface SingleImageUploadResponse {
  message: string
  productId: number
  image: ProductImageDTO
}

export interface ImageCountResponse {
  productId: number
  imageCount: number
}

/**
 * Upload and associate multiple images to a product
 */
export async function uploadProductImages(
  productId: number,
  files: File[],
  setFirstAsPrimary: boolean = true
): Promise<MultiImageUploadResponse> {
  const formData = new FormData()
  
  files.forEach(file => {
    formData.append('files', file)
  })
  
  formData.append('setFirstAsPrimary', setFirstAsPrimary.toString())

  // Use authenticated fetch for file uploads
  const token = localStorage.getItem('access_token') || ''
  const response = await fetch(
    `${API_CONFIG.BASE_URL}/api/product-images/product/${productId}/upload?setFirstAsPrimary=${setFirstAsPrimary}`,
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
 * Upload and associate a single image to a product
 */
export async function uploadSingleProductImage(
  productId: number,
  file: File,
  isPrimary: boolean = false,
  sortOrder?: number
): Promise<SingleImageUploadResponse> {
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
    `${API_CONFIG.BASE_URL}/api/product-images/product/${productId}/upload-single?${queryParams.toString()}`,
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
 * Get all images for a product
 */
export async function getProductImages(productId: number): Promise<ProductImageDTO[]> {
  return apiFetch<ProductImageDTO[]>(`/api/product-images/product/${productId}`)
}

/**
 * Get all images for a product ordered by sort order
 */
export async function getProductImagesOrdered(productId: number): Promise<ProductImageDTO[]> {
  return apiFetch<ProductImageDTO[]>(`/api/product-images/product/${productId}/ordered`)
}

/**
 * Get primary image for a product
 */
export async function getPrimaryProductImage(productId: number): Promise<ProductImageDTO> {
  return apiFetch<ProductImageDTO>(`/api/product-images/product/${productId}/primary`)
}

/**
 * Get image count for a product
 */
export async function getProductImageCount(productId: number): Promise<ImageCountResponse> {
  return apiFetch<ImageCountResponse>(`/api/product-images/product/${productId}/count`)
}

/**
 * Set an image as primary
 */
export async function setImageAsPrimary(imageId: number): Promise<ProductImageDTO> {
  return apiClientPut<ProductImageDTO>(`/api/product-images/${imageId}/set-primary`, {})
}

/**
 * Update a product image
 */
export async function updateProductImage(
  imageId: number,
  data: Partial<ProductImageDTO>
): Promise<ProductImageDTO> {
  return apiClientPut<ProductImageDTO>(`/api/product-images/${imageId}`, data)
}

/**
 * Delete a product image
 */
export async function deleteProductImage(imageId: number): Promise<void> {
  return apiClientDelete<void>(`/api/product-images/${imageId}`)
}

/**
 * Delete all images for a product
 */
export async function deleteAllProductImages(productId: number): Promise<void> {
  return apiClientDelete<void>(`/api/product-images/product/${productId}`)
}

/**
 * Create a product image (manual association)
 */
export async function createProductImage(data: {
  imageUrl: string
  productId: number
  isPrimary?: boolean
  sortOrder?: number
}): Promise<ProductImageDTO> {
  return apiClientPost<ProductImageDTO>('/api/product-images', {
    imageUrl: data.imageUrl,
    isPrimary: data.isPrimary || false,
    sortOrder: data.sortOrder || 0,
    product: { id: data.productId },
  })
}

