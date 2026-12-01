"use client"

import { useEffect, useState, useCallback } from "react"

export interface BrowserNotificationOptions {
  title: string
  body: string
  icon?: string
  badge?: string
  tag?: string
  data?: any
  requireInteraction?: boolean
  silent?: boolean
}

export function useBrowserNotifications() {
  const [permission, setPermission] = useState<NotificationPermission>("default")
  const [isSupported, setIsSupported] = useState(false)

  useEffect(() => {
    if (typeof window !== "undefined") {
      setIsSupported("Notification" in window)
      if ("Notification" in window) {
        setPermission(Notification.permission)
      }
    }
  }, [])

  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (!isSupported) {
      console.warn("Browser notifications are not supported")
      return false
    }

    if (Notification.permission === "granted") {
      setPermission("granted")
      return true
    }

    if (Notification.permission === "denied") {
      setPermission("denied")
      console.warn("Notification permission has been denied")
      return false
    }

    try {
      const result = await Notification.requestPermission()
      setPermission(result)
      return result === "granted"
    } catch (error) {
      console.error("Error requesting notification permission:", error)
      return false
    }
  }, [isSupported])

  const showNotification = useCallback(
    (options: BrowserNotificationOptions) => {
      if (!isSupported || Notification.permission !== "granted") {
        console.warn("Cannot show notification: permission not granted")
        return null
      }

      try {
        const notificationOptions: NotificationOptions = {
          body: options.body,
          icon: options.icon || "/amrane-meuble-logo.jpg",
          badge: options.badge || "/amrane-meuble-logo.jpg",
          tag: options.tag,
          data: options.data,
          requireInteraction: options.requireInteraction || false,
          silent: options.silent || false,
        }

        const notification = new Notification(options.title, notificationOptions)

        // Handle notification click - navigate to dashboard
        notification.onclick = (event) => {
          event.preventDefault()
          notification.close()
          
          // Focus the window/tab
          window.focus()
          
          // Navigate to dashboard if URL is provided in data
          if (options.data?.url) {
            // Use window.location for full page navigation
            if (window.location.pathname !== options.data.url) {
              window.location.href = options.data.url
            }
          } else {
            if (window.location.pathname !== "/dashboard") {
              window.location.href = "/dashboard"
            }
          }
        }

        // Auto-close after 8 seconds (longer for new orders)
        const autoCloseTime = options.requireInteraction ? 10000 : 8000
        setTimeout(() => {
          notification.close()
        }, autoCloseTime)

        return notification
      } catch (error) {
        console.error("Error showing notification:", error)
        return null
      }
    },
    [isSupported]
  )

  return {
    isSupported,
    permission,
    requestPermission,
    showNotification,
    canShowNotifications: isSupported && permission === "granted",
  }
}

