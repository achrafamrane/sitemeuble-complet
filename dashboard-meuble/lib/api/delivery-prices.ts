/**
 * Delivery Prices API Service
 */

import { apiFetch, API_CONFIG } from './config'

export interface DeliveryPriceDTO {
  id?: number
  productId?: number
  productName?: string
  packId?: number
  packName?: string
  wilayaId?: number
  wilayaName?: string
  wilayaCode?: string
  region?: string
  price: number
  active: boolean
  estimationMinDays?: number
  estimationMaxDays?: number
}

export interface CreateDeliveryPriceRequest {
  productId?: number
  packId?: number
  wilayaId?: number
  region?: string
  price: number
  estimationMinDays?: number
  estimationMaxDays?: number
}

export interface PagedResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  size: number
  number: number
  first: boolean
  last: boolean
  empty: boolean
}

/**
 * Get all active delivery prices
 */
export async function getAllActiveDeliveryPrices(
  page: number = 0,
  size: number = 10,
  sortBy: string = 'id',
  sortDir: string = 'desc'
): Promise<PagedResponse<DeliveryPriceDTO>> {
  const url = `${API_CONFIG.ENDPOINTS.DELIVERY_PRICES}/active?page=${page}&size=${size}&sortBy=${sortBy}&sortDir=${sortDir}`
  return apiFetch<PagedResponse<DeliveryPriceDTO>>(url)
}

/**
 * Get delivery price by ID
 */
export async function getDeliveryPriceById(id: number): Promise<DeliveryPriceDTO> {
  return apiFetch<DeliveryPriceDTO>(`${API_CONFIG.ENDPOINTS.DELIVERY_PRICES}/${id}`)
}

/**
 * Get delivery prices for a product
 */
export async function getDeliveryPricesForProduct(productId: number): Promise<DeliveryPriceDTO[]> {
  return apiFetch<DeliveryPriceDTO[]>(`${API_CONFIG.ENDPOINTS.DELIVERY_PRICES}/product/${productId}`)
}

/**
 * Get delivery prices for a pack
 */
export async function getDeliveryPricesForPack(packId: number): Promise<DeliveryPriceDTO[]> {
  return apiFetch<DeliveryPriceDTO[]>(`${API_CONFIG.ENDPOINTS.DELIVERY_PRICES}/pack/${packId}`)
}

/**
 * Get delivery prices for a wilaya
 */
export async function getDeliveryPricesForWilaya(wilayaId: number): Promise<DeliveryPriceDTO[]> {
  return apiFetch<DeliveryPriceDTO[]>(`${API_CONFIG.ENDPOINTS.DELIVERY_PRICES}/wilaya/${wilayaId}`)
}

/**
 * Get delivery prices for a region
 */
export async function getDeliveryPricesForRegion(region: string): Promise<DeliveryPriceDTO[]> {
  return apiFetch<DeliveryPriceDTO[]>(`${API_CONFIG.ENDPOINTS.DELIVERY_PRICES}/region/${region}`)
}

/**
 * Create delivery price for product and wilaya
 */
export async function createDeliveryPriceForProductAndWilaya(
  productId: number,
  wilayaId: number,
  price: number,
  estimationMinDays?: number,
  estimationMaxDays?: number
): Promise<DeliveryPriceDTO> {
  let url = `${API_CONFIG.ENDPOINTS.DELIVERY_PRICES}/product/${productId}/wilaya/${wilayaId}?price=${price}`
  if (estimationMinDays !== undefined) {
    url += `&estimationMinDays=${estimationMinDays}`
  }
  if (estimationMaxDays !== undefined) {
    url += `&estimationMaxDays=${estimationMaxDays}`
  }
  return apiFetch<DeliveryPriceDTO>(url, { method: 'POST' })
}

/**
 * Create delivery price for product and region
 */
export async function createDeliveryPriceForProductAndRegion(
  productId: number,
  region: string,
  price: number,
  estimationMinDays?: number,
  estimationMaxDays?: number
): Promise<DeliveryPriceDTO> {
  let url = `${API_CONFIG.ENDPOINTS.DELIVERY_PRICES}/product/${productId}/region/${region}?price=${price}`
  if (estimationMinDays !== undefined) {
    url += `&estimationMinDays=${estimationMinDays}`
  }
  if (estimationMaxDays !== undefined) {
    url += `&estimationMaxDays=${estimationMaxDays}`
  }
  return apiFetch<DeliveryPriceDTO>(url, { method: 'POST' })
}

/**
 * Create delivery price for pack and wilaya
 */
export async function createDeliveryPriceForPackAndWilaya(
  packId: number,
  wilayaId: number,
  price: number,
  estimationMinDays?: number,
  estimationMaxDays?: number
): Promise<DeliveryPriceDTO> {
  let url = `${API_CONFIG.ENDPOINTS.DELIVERY_PRICES}/pack/${packId}/wilaya/${wilayaId}?price=${price}`
  if (estimationMinDays !== undefined) {
    url += `&estimationMinDays=${estimationMinDays}`
  }
  if (estimationMaxDays !== undefined) {
    url += `&estimationMaxDays=${estimationMaxDays}`
  }
  return apiFetch<DeliveryPriceDTO>(url, { method: 'POST' })
}

/**
 * Create delivery price for pack and region
 */
export async function createDeliveryPriceForPackAndRegion(
  packId: number,
  region: string,
  price: number,
  estimationMinDays?: number,
  estimationMaxDays?: number
): Promise<DeliveryPriceDTO> {
  let url = `${API_CONFIG.ENDPOINTS.DELIVERY_PRICES}/pack/${packId}/region/${region}?price=${price}`
  if (estimationMinDays !== undefined) {
    url += `&estimationMinDays=${estimationMinDays}`
  }
  if (estimationMaxDays !== undefined) {
    url += `&estimationMaxDays=${estimationMaxDays}`
  }
  return apiFetch<DeliveryPriceDTO>(url, { method: 'POST' })
}

/**
 * Update delivery price
 */
export async function updateDeliveryPrice(
  id: number,
  price: number,
  estimationMinDays?: number,
  estimationMaxDays?: number
): Promise<DeliveryPriceDTO> {
  let url = `${API_CONFIG.ENDPOINTS.DELIVERY_PRICES}/${id}?price=${price}`
  if (estimationMinDays !== undefined) {
    url += `&estimationMinDays=${estimationMinDays}`
  }
  if (estimationMaxDays !== undefined) {
    url += `&estimationMaxDays=${estimationMaxDays}`
  }
  return apiFetch<DeliveryPriceDTO>(url, { method: 'PUT' })
}

/**
 * Delete delivery price
 */
export async function deleteDeliveryPrice(id: number): Promise<void> {
  return apiFetch<void>(`${API_CONFIG.ENDPOINTS.DELIVERY_PRICES}/${id}`, {
    method: 'DELETE',
  })
}

/**
 * Activate delivery price
 */
export async function activateDeliveryPrice(id: number): Promise<void> {
  return apiFetch<void>(`${API_CONFIG.ENDPOINTS.DELIVERY_PRICES}/${id}/activate`, {
    method: 'PUT',
  })
}

/**
 * Deactivate delivery price
 */
export async function deactivateDeliveryPrice(id: number): Promise<void> {
  return apiFetch<void>(`${API_CONFIG.ENDPOINTS.DELIVERY_PRICES}/${id}/deactivate`, {
    method: 'PUT',
  })
}

export interface ItemWithoutPrice {
  id: number
  name: string
}

/**
 * Get products without delivery prices
 */
export async function getProductsWithoutDeliveryPrices(): Promise<ItemWithoutPrice[]> {
  return apiFetch<ItemWithoutPrice[]>(`${API_CONFIG.ENDPOINTS.DELIVERY_PRICES}/products/without-prices`)
}

/**
 * Get packs without delivery prices
 */
export async function getPacksWithoutDeliveryPrices(): Promise<ItemWithoutPrice[]> {
  return apiFetch<ItemWithoutPrice[]>(`${API_CONFIG.ENDPOINTS.DELIVERY_PRICES}/packs/without-prices`)
}

