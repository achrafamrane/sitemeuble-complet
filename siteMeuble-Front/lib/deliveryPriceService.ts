const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8089/api'

export interface DeliveryPriceResponse {
  wilayaCode: string
  productIds: number[]
  packIds: number[]
  totalDeliveryCost: number
  estimationMinDays?: number | null
  estimationMaxDays?: number | null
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

export interface PaginatedDeliveryPriceResponse {
  content: DeliveryPrice[]
  totalElements: number
  totalPages: number
  size: number
  number: number
  first: boolean
  last: boolean
  empty: boolean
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
      const requestBody = {
        wilayaCode,
        productIds: productIds.map(id => Number(id)),
        packIds: packIds.map(id => Number(id))
      }

      console.log('DeliveryPriceService: Sending request:', {
        url: `${API_BASE_URL}/delivery-prices/calculate-body`,
        body: requestBody
      })

      const response = await fetch(`${API_BASE_URL}/delivery-prices/calculate-body`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      })

      console.log('DeliveryPriceService: Response status:', response.status)
      console.log('DeliveryPriceService: Response headers:', Object.fromEntries(response.headers.entries()))

      if (!response.ok) {
        const errorData = await response.json()
        console.error('DeliveryPriceService: Error response:', errorData)
        throw new Error(errorData.error || 'Failed to calculate delivery cost')
      }

      const result = await response.json()
      console.log('DeliveryPriceService: Success response:', result)
      return result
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
   * Get all delivery prices for a specific product with pagination
   */
  async getDeliveryPricesForProductPaginated(
    productId: number,
    page: number = 0,
    size: number = 10
  ): Promise<PaginatedDeliveryPriceResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/delivery-prices/product/${productId}/paginated?page=${page}&size=${size}`)
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to get delivery prices for product')
      }

      return await response.json()
    } catch (error) {
      console.error('Error getting delivery prices for product with pagination:', error)
      throw error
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

  /**
   * Get all delivery prices for a specific pack with pagination
   */
  async getDeliveryPricesForPackPaginated(
    packId: number,
    page: number = 0,
    size: number = 10
  ): Promise<PaginatedDeliveryPriceResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/delivery-prices/pack/${packId}/paginated?page=${page}&size=${size}`)
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to get delivery prices for pack')
      }

      return await response.json()
    } catch (error) {
      console.error('Error getting delivery prices for pack with pagination:', error)
      throw error
    }
  }
}

export const deliveryPriceService = new DeliveryPriceService()
export default deliveryPriceService