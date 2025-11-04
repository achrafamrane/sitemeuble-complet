import { useState, useEffect, useCallback } from 'react'
import { deliveryPriceService, DeliveryPriceResponse, DeliveryPrice } from '@/lib/deliveryPriceService'

interface UseDeliveryPriceProps {
  wilayaCode?: string
  productIds?: number[]
  packIds?: number[]
  autoFetch?: boolean
}

interface UseDeliveryPriceReturn {
  deliveryCost: number
  loading: boolean
  error: string | null
  deliveryPrices: DeliveryPrice[]
  estimationMinDays: number | null
  estimationMaxDays: number | null
  calculateDeliveryCost: (wilayaCode: string, productIds: number[], packIds?: number[]) => Promise<void>
  clearDeliveryCost: () => void
}

export const useDeliveryPrice = ({
  wilayaCode,
  productIds = [],
  packIds = [],
  autoFetch = true
}: UseDeliveryPriceProps = {}): UseDeliveryPriceReturn => {
  const [deliveryCost, setDeliveryCost] = useState<number>(0)
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [deliveryPrices, setDeliveryPrices] = useState<DeliveryPrice[]>([])
  const [estimationMinDays, setEstimationMinDays] = useState<number | null>(null)
  const [estimationMaxDays, setEstimationMaxDays] = useState<number | null>(null)

  const calculateDeliveryCost = useCallback(async (
    wilayaCode: string, 
    productIds: number[], 
    packIds: number[] = []
  ) => {
    if (!wilayaCode || (productIds.length === 0 && packIds.length === 0)) {
      setDeliveryCost(0)
      setEstimationMinDays(null)
      setEstimationMaxDays(null)
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response: DeliveryPriceResponse = await deliveryPriceService.calculateDeliveryCost(
        wilayaCode,
        productIds,
        packIds
      )
      
      setDeliveryCost(response.totalDeliveryCost || 0)
      
      // Use estimation days from backend response
      if (response.estimationMinDays != null && response.estimationMaxDays != null) {
        setEstimationMinDays(response.estimationMinDays)
        setEstimationMaxDays(response.estimationMaxDays)
      } else {
        // Fallback: set default estimation days based on wilaya code if backend doesn't provide them
        if (wilayaCode) {
          const wilayaNum = parseInt(wilayaCode)
          if (wilayaNum >= 1 && wilayaNum <= 16) {
            // North region (Algiers, Oran, etc.)
            setEstimationMinDays(1)
            setEstimationMaxDays(2)
          } else if (wilayaNum >= 17 && wilayaNum <= 32) {
            // East region
            setEstimationMinDays(2)
            setEstimationMaxDays(4)
          } else if (wilayaNum >= 33 && wilayaNum <= 48) {
            // West region
            setEstimationMinDays(2)
            setEstimationMaxDays(3)
          } else {
            // South region (remote areas)
            setEstimationMinDays(3)
            setEstimationMaxDays(5)
          }
        } else {
          setEstimationMinDays(null)
          setEstimationMaxDays(null)
        }
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to calculate delivery cost'
      setError(errorMessage)
      setDeliveryCost(0)
      setEstimationMinDays(null)
      setEstimationMaxDays(null)
      console.error('Error calculating delivery cost:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  const clearDeliveryCost = useCallback(() => {
    setDeliveryCost(0)
    setError(null)
    setDeliveryPrices([])
    setEstimationMinDays(null)
    setEstimationMaxDays(null)
  }, [])

  // Auto-fetch when dependencies change
  useEffect(() => {
    if (autoFetch && wilayaCode && (productIds.length > 0 || packIds.length > 0)) {
      calculateDeliveryCost(wilayaCode, productIds, packIds)
    }
  }, [wilayaCode, productIds, packIds, autoFetch, calculateDeliveryCost])

  return {
    deliveryCost,
    loading,
    error,
    deliveryPrices,
    estimationMinDays,
    estimationMaxDays,
    calculateDeliveryCost,
    clearDeliveryCost
  }
}

export default useDeliveryPrice
