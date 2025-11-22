import { API_CONFIG } from "./config"

export interface Notification {
  id: number
  type: "NEW_ORDER" | "ORDER_UPDATED" | "CONTACT_MESSAGE" | "SYSTEM"
  title: string
  message: string
  orderId?: number
  orderNumber?: string
  read: boolean
  createdAt: string
  total?: number
  shippingCost?: number
  status?: string
  deliveryNom?: string
  deliveryPrenom?: string
  deliveryEmail?: string
  deliveryTelephone?: string
  deliveryWilaya?: string
  deliveryCommune?: string
  deliveryDays?: number
}

export interface NotificationsResponse {
  content: Notification[]
  totalElements: number
  totalPages?: number
  currentPage?: number
  size?: number
  unreadCount: number
  success?: boolean
}

export interface UnreadCountResponse {
  unreadCount: number
  success: boolean
}

/**
 * Fetch all notifications
 */
export async function fetchAllNotifications(): Promise<NotificationsResponse> {
  const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.NOTIFICATIONS}/all`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  })

  if (!response.ok) {
    throw new Error(`Failed to fetch notifications: ${response.statusText}`)
  }

  return response.json()
}

/**
 * Fetch notifications with pagination
 */
export async function fetchNotifications(page: number = 0, size: number = 50): Promise<NotificationsResponse> {
  const response = await fetch(
    `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.NOTIFICATIONS}?page=${page}&size=${size}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    }
  )

  if (!response.ok) {
    throw new Error(`Failed to fetch notifications: ${response.statusText}`)
  }

  return response.json()
}

/**
 * Fetch notifications by type
 */
export async function fetchNotificationsByType(type: "NEW_ORDER" | "ORDER_UPDATED" | "CONTACT_MESSAGE" | "SYSTEM", page: number = 0, size: number = 50): Promise<NotificationsResponse> {
  const response = await fetch(
    `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.NOTIFICATIONS}/type/${type}?page=${page}&size=${size}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    }
  )

  if (!response.ok) {
    throw new Error(`Failed to fetch notifications: ${response.statusText}`)
  }

  return response.json()
}

/**
 * Fetch unread notifications
 */
export async function fetchUnreadNotifications(page: number = 0, size: number = 50): Promise<NotificationsResponse> {
  const response = await fetch(
    `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.NOTIFICATIONS}/unread?page=${page}&size=${size}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    }
  )

  if (!response.ok) {
    throw new Error(`Failed to fetch unread notifications: ${response.statusText}`)
  }

  return response.json()
}

/**
 * Get unread count
 */
export async function getUnreadCount(): Promise<UnreadCountResponse> {
  const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.NOTIFICATIONS}/unread/count`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  })

  if (!response.ok) {
    throw new Error(`Failed to fetch unread count: ${response.statusText}`)
  }

  return response.json()
}

/**
 * Mark notification as read
 */
export async function markNotificationAsRead(id: number): Promise<{ success: boolean; message: string }> {
  const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.NOTIFICATIONS}/${id}/read`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
  })

  if (!response.ok) {
    throw new Error(`Failed to mark notification as read: ${response.statusText}`)
  }

  return response.json()
}

/**
 * Mark all notifications as read
 */
export async function markAllNotificationsAsRead(): Promise<{ success: boolean; message: string }> {
  const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.NOTIFICATIONS}/read-all`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
  })

  if (!response.ok) {
    throw new Error(`Failed to mark all notifications as read: ${response.statusText}`)
  }

  return response.json()
}

/**
 * Delete notification
 */
export async function deleteNotification(id: number): Promise<{ success: boolean; message: string }> {
  const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.NOTIFICATIONS}/${id}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
  })

  if (!response.ok) {
    throw new Error(`Failed to delete notification: ${response.statusText}`)
  }

  return response.json()
}