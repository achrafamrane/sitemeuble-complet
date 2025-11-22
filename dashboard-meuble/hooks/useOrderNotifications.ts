"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { useToast } from "@/hooks/use-toast"
import { useAppDispatch } from "@/lib/hooks"
import { fetchOrders } from "@/lib/features/orders/ordersSlice"
import { fetchDashboardStatistics } from "@/lib/features/dashboard/dashboardSlice"
import { addNotification, fetchAllNotifications } from "@/lib/features/notifications/notificationsSlice"
import { useBrowserNotifications } from "@/hooks/useBrowserNotifications"
import { API_CONFIG } from "@/lib/api/config"

interface OrderNotification {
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
  const [isConnected, setIsConnected] = useState(false)
  const [notification, setNotification] = useState<OrderNotification | null>(null)
  const clientRef = useRef<any>(null)
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const { toast } = useToast()
  const dispatch = useAppDispatch()
  const { showNotification, requestPermission, canShowNotifications } = useBrowserNotifications()

  const connect = useCallback(() => {
    if (!enabled) return
    if (typeof window === "undefined") return

    console.log("🔌 Attempting to connect WebSocket...")

    // Use @stomp/stompjs which works better with modern bundlers
    import("@stomp/stompjs").then((StompModule) => {
      import("sockjs-client").then((SockJSModule) => {
        try {
          const { Client } = StompModule
          const SockJS = (SockJSModule as any).default || SockJSModule

          if (!Client || !SockJS) {
            console.error("❌ Failed to load WebSocket libraries")
            setIsConnected(false)
            return
          }

          console.log("✅ WebSocket libraries loaded successfully")

          const wsUrl = API_CONFIG.BASE_URL + "/ws"
          console.log("📡 Connecting to WebSocket:", wsUrl)

          const client = new Client({
            webSocketFactory: () => {
              return new SockJS(wsUrl) as any
            },
            reconnectDelay: 5000,
            heartbeatIncoming: 4000,
            heartbeatOutgoing: 4000,
            debug: (str: string) => {
              if (process.env.NODE_ENV === 'development') {
                console.log("🔵 STOMP:", str)
              }
            },
            onConnect: (frame) => {
              console.log("✅ WebSocket connected successfully to", wsUrl)
              console.log("Connected frame:", frame)
              setIsConnected(true)

              // Subscribe to order notifications topic
              const subscription = client.subscribe("/topic/orders", (message) => {
                try {
                  console.log("📨 Received WebSocket message")
                  console.log("📨 Message body:", message.body)
                  
                  if (!message.body) {
                    console.warn("⚠️ Empty message body received")
                    return
                  }
                  
                  const notification: OrderNotification = JSON.parse(message.body)
                  console.log("📬 Parsed order notification:", notification)
                  
                  setNotification(notification)

                  // Add notification to Redux store (WebSocket real-time update)
                  // Note: Notification is already saved in database by backend
                  // This adds it to the UI immediately for real-time display
                  dispatch(addNotification({
                    type: notification.type,
                    title: notification.type === "NEW_ORDER" ? "Nouvelle commande" : "Commande mise à jour",
                    message: notification.message,
                    orderId: notification.id,
                    orderNumber: notification.orderNumber,
                    total: notification.total,
                    shippingCost: notification.shippingCost,
                    status: notification.status,
                    deliveryNom: notification.deliveryNom,
                    deliveryPrenom: notification.deliveryPrenom,
                    deliveryEmail: notification.deliveryEmail,
                    deliveryTelephone: notification.deliveryTelephone,
                    deliveryWilaya: notification.deliveryWilaya,
                    deliveryCommune: notification.deliveryCommune,
                    deliveryDays: notification.deliveryDays,
                    createdAt: notification.createdAt,
                  }))
                  
                  // Refresh notifications from database to get the saved notification with ID
                  // This ensures we have the database ID for mark as read/delete operations
                  setTimeout(() => {
                    dispatch(fetchAllNotifications())
                  }, 500)

                  // Show toast notification
                  toast({
                    title: notification.type === "NEW_ORDER" ? "Nouvelle commande" : "Commande mise à jour",
                    description: notification.message,
                    variant: "default",
                  })

                  // Show browser notification if permission granted (works even when tab is in background)
                  if (canShowNotifications) {
                    showNotification({
                      title: notification.type === "NEW_ORDER" ? "🔔 Nouvelle commande" : "📦 Commande mise à jour",
                      body: notification.message,
                      icon: "/amrane-meuble-logo.jpg",
                      tag: `order-${notification.id}-${notification.type}`,
                      data: {
                        url: "/dashboard/orders",
                        orderId: notification.id,
                      },
                      requireInteraction: notification.type === "NEW_ORDER", // New orders require user interaction
                    })
                  }

                  // Refresh orders list and dashboard statistics
                  if (notification.type === "NEW_ORDER") {
                    console.log("🔄 Refreshing orders list and statistics for new order")
                    dispatch(fetchOrders({ page: 0, size: 10 }))
                    dispatch(fetchDashboardStatistics())
                  } else if (notification.type === "ORDER_UPDATED") {
                    console.log("🔄 Refreshing orders list and statistics for order update")
                    dispatch(fetchOrders({ page: 0, size: 10 }))
                    dispatch(fetchDashboardStatistics())
                  }
                } catch (error) {
                  console.error("❌ Error parsing notification:", error)
                  console.error("Raw message body:", message.body)
                }
              })
              
              console.log("✅ Subscribed to /topic/orders, subscription:", subscription)
            },
            onStompError: (frame) => {
              console.error("❌ STOMP error:", frame)
              console.error("Error headers:", frame.headers)
              console.error("Error body:", frame.body)
              setIsConnected(false)
            },
            onWebSocketClose: (event) => {
              console.warn("⚠️ WebSocket connection closed", event)
              setIsConnected(false)
              
              // Attempt to reconnect
              if (reconnectTimeoutRef.current) {
                clearTimeout(reconnectTimeoutRef.current)
              }
              reconnectTimeoutRef.current = setTimeout(() => {
                console.log("🔄 Attempting to reconnect...")
                connect()
              }, 5000)
            },
            onDisconnect: () => {
              console.log("🔌 WebSocket disconnected")
              setIsConnected(false)
            },
            onWebSocketError: (event) => {
              console.error("❌ WebSocket error:", event)
              setIsConnected(false)
            },
          })

          client.activate()
          clientRef.current = client

          console.log("🔄 STOMP client activated, waiting for connection...")
        } catch (error) {
          console.error("❌ Error setting up WebSocket:", error)
          console.error("Error stack:", (error as Error).stack)
          setIsConnected(false)
        }
      }).catch((sockErr) => {
        console.error("❌ Failed to load SockJS:", sockErr)
        setIsConnected(false)
      })
    }).catch((stompErr) => {
      console.error("❌ Failed to load @stomp/stompjs:", stompErr)
      console.error("Please ensure @stomp/stompjs and sockjs-client are installed: npm install @stomp/stompjs sockjs-client")
      setIsConnected(false)
    })
  }, [enabled, toast, dispatch, showNotification, canShowNotifications])

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current)
      reconnectTimeoutRef.current = null
    }

    if (clientRef.current) {
      try {
        clientRef.current.deactivate()
      } catch (error) {
        console.error("Error disconnecting WebSocket:", error)
      }
      clientRef.current = null
    }

    setIsConnected(false)
  }, [])

  useEffect(() => {
    if (enabled) {
      // Request notification permission on mount
      requestPermission()
      connect()
    }

    return () => {
      disconnect()
    }
  }, [enabled, connect, disconnect, requestPermission])

  return {
    isConnected,
    notification,
    reconnect: connect,
    disconnect,
  }
}
