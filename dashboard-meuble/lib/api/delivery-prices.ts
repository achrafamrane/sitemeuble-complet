/**
 * Delivery Prices API Service
 */

import { apiFetch, API_CONFIG } from './config'
import { apiClientPost, apiClientPut, apiClientDelete } from './client'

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
  const params = new URLSearchParams({ price: price.toString() });
  if (estimationMinDays !== undefined) {
    params.append('estimationMinDays', estimationMinDays.toString());
  }
  if (estimationMaxDays !== undefined) {
    params.append('estimationMaxDays', estimationMaxDays.toString());
  }
  return apiClientPost<DeliveryPriceDTO>(`${API_CONFIG.ENDPOINTS.DELIVERY_PRICES}/product/${productId}/wilaya/${wilayaId}?${params.toString()}`, {})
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
  const params = new URLSearchParams({ price: price.toString() });
  if (estimationMinDays !== undefined) {
    params.append('estimationMinDays', estimationMinDays.toString());
  }
  if (estimationMaxDays !== undefined) {
    params.append('estimationMaxDays', estimationMaxDays.toString());
  }
  return apiClientPost<DeliveryPriceDTO>(`${API_CONFIG.ENDPOINTS.DELIVERY_PRICES}/product/${productId}/region/${region}?${params.toString()}`, {})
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
  const params = new URLSearchParams({ price: price.toString() });
  if (estimationMinDays !== undefined) {
    params.append('estimationMinDays', estimationMinDays.toString());
  }
  if (estimationMaxDays !== undefined) {
    params.append('estimationMaxDays', estimationMaxDays.toString());
  }
  return apiClientPost<DeliveryPriceDTO>(`${API_CONFIG.ENDPOINTS.DELIVERY_PRICES}/pack/${packId}/wilaya/${wilayaId}?${params.toString()}`, {})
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
  const params = new URLSearchParams({ price: price.toString() });
  if (estimationMinDays !== undefined) {
    params.append('estimationMinDays', estimationMinDays.toString());
  }
  if (estimationMaxDays !== undefined) {
    params.append('estimationMaxDays', estimationMaxDays.toString());
  }
  return apiClientPost<DeliveryPriceDTO>(`${API_CONFIG.ENDPOINTS.DELIVERY_PRICES}/pack/${packId}/region/${region}?${params.toString()}`, {})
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
  const params = new URLSearchParams({ price: price.toString() });
  if (estimationMinDays !== undefined) {
    params.append('estimationMinDays', estimationMinDays.toString());
  }
  if (estimationMaxDays !== undefined) {
    params.append('estimationMaxDays', estimationMaxDays.toString());
  }
  return apiClientPut<DeliveryPriceDTO>(`${API_CONFIG.ENDPOINTS.DELIVERY_PRICES}/${id}?${params.toString()}`, {})
}

/**
 * Delete delivery price
 */
export async function deleteDeliveryPrice(id: number): Promise<void> {
  return apiClientDelete<void>(`${API_CONFIG.ENDPOINTS.DELIVERY_PRICES}/${id}`)
}

/**
 * Activate delivery price
 */
export async function activateDeliveryPrice(id: number): Promise<void> {
  return apiClientPut<void>(`${API_CONFIG.ENDPOINTS.DELIVERY_PRICES}/${id}/activate`, {})
}

/**
 * Deactivate delivery price
 */
export async function deactivateDeliveryPrice(id: number): Promise<void> {
  return apiClientPut<void>(`${API_CONFIG.ENDPOINTS.DELIVERY_PRICES}/${id}/deactivate`, {})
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

/**
 * Copy delivery prices from product to product
 */
export async function copyDeliveryPricesFromProductToProduct(
  sourceProductId: number,
  targetProductId: number
): Promise<{ message: string }> {
  return apiClientPost<{ message: string }>(`${API_CONFIG.ENDPOINTS.DELIVERY_PRICES}/copy/product/${sourceProductId}/to/${targetProductId}`, {})
}

/**
 * Copy delivery prices from pack to pack
 */
export async function copyDeliveryPricesFromPackToPack(
  sourcePackId: number,
  targetPackId: number
): Promise<{ message: string }> {
  return apiClientPost<{ message: string }>(`${API_CONFIG.ENDPOINTS.DELIVERY_PRICES}/copy/pack/${sourcePackId}/to/${targetPackId}`, {})
}

/**
 * Copy delivery prices from product to pack
 */
export async function copyDeliveryPricesFromProductToPack(
  sourceProductId: number,
  targetPackId: number
): Promise<{ message: string }> {
  return apiClientPost<{ message: string }>(`${API_CONFIG.ENDPOINTS.DELIVERY_PRICES}/copy/product/${sourceProductId}/to/pack/${targetPackId}`, {})
}

/**
 * Copy delivery prices from pack to product
 */
export async function copyDeliveryPricesFromPackToProduct(
  sourcePackId: number,
  targetProductId: number
): Promise<{ message: string }> {
  return apiClientPost<{ message: string }>(`${API_CONFIG.ENDPOINTS.DELIVERY_PRICES}/copy/pack/${sourcePackId}/to/product/${targetProductId}`, {})
}

