const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8089/api'

export interface DeliveryPriceResponse {
  wilayaCode: string
  productIds: number[]
  packIds: number[]
  totalDeliveryCost: number
}

export interface DeliveryPrice {
  id: number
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
  estimationMinDays: number
  estimationMaxDays: number
}

class DeliveryPriceService {
  /**
   * Calculate delivery cost for multiple products and packs in a specific wilaya
   */
  async calculateDeliveryCost(
    wilayaCode: string, 
    productIds: number[], 
    packIds: number[] = []
  ): Promise<DeliveryPriceResponse> {
    try {
      const params = new URLSearchParams()
      params.append('wilayaCode', wilayaCode)
      productIds.forEach(id => params.append('productIds', id.toString()))
      packIds.forEach(id => params.append('packIds', id.toString()))

      const response = await fetch(`${API_BASE_URL}/delivery-prices/calculate?${params.toString()}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to calculate delivery cost')
      }

      return await response.json()
    } catch (error) {
      console.error('Error calculating delivery cost:', error)
      throw error
    }
  }

  /**
   * Get delivery prices for a specific product and wilaya
   */
  async getDeliveryPriceForProduct(productId: number, wilayaId: number): Promise<DeliveryPrice | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/delivery-prices/product/${productId}/wilaya/${wilayaId}`)
      
      if (response.status === 404) {
        return null
      }
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to get delivery price')
      }

      return await response.json()
    } catch (error) {
      console.error('Error getting delivery price for product:', error)
      return null
    }
  }

  /**
   * Get delivery prices for a specific pack and wilaya
   */
  async getDeliveryPriceForPack(packId: number, wilayaId: number): Promise<DeliveryPrice | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/delivery-prices/pack/${packId}/wilaya/${wilayaId}`)
      
      if (response.status === 404) {
        return null
      }
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to get delivery price')
      }

      return await response.json()
    } catch (error) {
      console.error('Error getting delivery price for pack:', error)
      return null
    }
  }

  /**
   * Get delivery prices for a specific product and region
   */
  async getDeliveryPriceForProductAndRegion(productId: number, region: string): Promise<DeliveryPrice | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/delivery-prices/product/${productId}/region/${region}`)
      
      if (response.status === 404) {
        return null
      }
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to get delivery price')
      }

      return await response.json()
    } catch (error) {
      console.error('Error getting delivery price for product and region:', error)
      return null
    }
  }

  /**
   * Get delivery prices for a specific pack and region
   */
  async getDeliveryPriceForPackAndRegion(packId: number, region: string): Promise<DeliveryPrice | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/delivery-prices/pack/${packId}/region/${region}`)
      
      if (response.status === 404) {
        return null
      }
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to get delivery price')
      }

      return await response.json()
    } catch (error) {
      console.error('Error getting delivery price for pack and region:', error)
      return null
    }
  }

  /**
   * Get all delivery prices for a specific product
   */
  async getDeliveryPricesForProduct(productId: number): Promise<DeliveryPrice[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/delivery-prices/product/${productId}`)
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to get delivery prices for product')
      }

      return await response.json()
    } catch (error) {
      console.error('Error getting delivery prices for product:', error)
      return []
    }
  }

  /**
   * Get all delivery prices for a specific pack
   */
  async getDeliveryPricesForPack(packId: number): Promise<DeliveryPrice[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/delivery-prices/pack/${packId}`)
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to get delivery prices for pack')
      }

      return await response.json()
    } catch (error) {
      console.error('Error getting delivery prices for pack:', error)
      return []
    }
  }
}

export const deliveryPriceService = new DeliveryPriceService()
export default deliveryPriceService
