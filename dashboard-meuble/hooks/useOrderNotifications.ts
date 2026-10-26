"use client"

import { useEffect, useCallback } from "react"
import { useAppDispatch } from "@/lib/hooks"
import { fetchAllNotifications } from "@/lib/features/notifications/notificationsSlice"
import { useBrowserNotifications } from "@/hooks/useBrowserNotifications"

export interface OrderNotification {
  id: number
  orderNumber: string
  total: number
  shippingCost: number
  status: string
  createdAt: string
  deliveryNom: string
  deliveryPrenom: string
  deliveryEmail: string
  deliveryTelephone: string
  deliveryWilaya: string
  deliveryCommune: string
  deliveryDays: number
  type: "NEW_ORDER" | "ORDER_UPDATED"
  message: string
}

export function useOrderNotifications(enabled: boolean = true) {
  const dispatch = useAppDispatch()
  const { requestPermission } = useBrowserNotifications()

  const refreshData = useCallback(() => {
    if (!enabled) return
    dispatch(fetchAllNotifications())
  }, [enabled, dispatch])

  useEffect(() => {
    if (enabled) {
      requestPermission()
      // Initial fetch
      refreshData()

      // Poll periodically every 30 seconds
      const interval = setInterval(() => {
        refreshData()
      }, 30000)

      return () => clearInterval(interval)
    }
  }, [enabled, refreshData, requestPermission])

  return {
    isConnected: false,
    notification: null as OrderNotification | null,
    reconnect: refreshData,
    disconnect: () => {},
  }
}
