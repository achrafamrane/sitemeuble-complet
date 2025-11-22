import { createSlice, createSelector, PayloadAction, createAsyncThunk } from "@reduxjs/toolkit"
import * as notificationsApi from "@/lib/api/notifications"

export interface Notification {
  id: number | string
  type: "NEW_ORDER" | "ORDER_UPDATED" | "CONTACT_MESSAGE" | "SYSTEM"
  title: string
  message: string
  orderId?: number
  orderNumber?: string
  createdAt: string
  read: boolean
  // Order specific fields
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

interface NotificationsState {
  items: Notification[]
  unreadCount: number
  loading: boolean
  error: string | null
}

const initialState: NotificationsState = {
  items: [],
  unreadCount: 0,
  loading: false,
  error: null,
}

// Async thunks
export const fetchAllNotifications = createAsyncThunk(
  "notifications/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const response = await notificationsApi.fetchAllNotifications()
      return response
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to fetch notifications")
    }
  }
)

export const fetchNotificationsByType = createAsyncThunk(
  "notifications/fetchByType",
  async (type: "NEW_ORDER" | "ORDER_UPDATED" | "CONTACT_MESSAGE" | "SYSTEM", { rejectWithValue }) => {
    try {
      const response = await notificationsApi.fetchNotificationsByType(type)
      return response
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to fetch notifications")
    }
  }
)

export const markNotificationAsReadAsync = createAsyncThunk(
  "notifications/markAsRead",
  async (id: number, { rejectWithValue }) => {
    try {
      await notificationsApi.markNotificationAsRead(id)
      return id
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to mark notification as read")
    }
  }
)

export const markAllNotificationsAsReadAsync = createAsyncThunk(
  "notifications/markAllAsRead",
  async (_, { rejectWithValue }) => {
    try {
      await notificationsApi.markAllNotificationsAsRead()
      return true
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to mark all notifications as read")
    }
  }
)

export const deleteNotificationAsync = createAsyncThunk(
  "notifications/delete",
  async (id: number, { rejectWithValue }) => {
    try {
      await notificationsApi.deleteNotification(id)
      return id
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to delete notification")
    }
  }
)

const notificationsSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    addNotification: (state, action: PayloadAction<Omit<Notification, "id" | "read" | "createdAt"> & { createdAt?: string; id?: number | string }>) => {
      const notification: Notification = {
        ...action.payload,
        id: action.payload.id || `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        read: false,
        createdAt: action.payload.createdAt || new Date().toISOString(),
      }
      
      // Check if notification already exists (by orderId and type for order notifications)
      if (notification.orderId) {
        const existingIndex = state.items.findIndex(
          (n) => n.orderId === notification.orderId && n.type === notification.type
        )
        if (existingIndex === -1) {
          state.items.unshift(notification)
          state.unreadCount += 1
        }
      } else {
        state.items.unshift(notification)
        state.unreadCount += 1
      }
    },
    markAsRead: (state, action: PayloadAction<number | string>) => {
      const notification = state.items.find((n) => n.id === action.payload)
      if (notification && !notification.read) {
        notification.read = true
        state.unreadCount = Math.max(0, state.unreadCount - 1)
      }
    },
    markAllAsRead: (state) => {
      state.items.forEach((notification) => {
        notification.read = true
      })
      state.unreadCount = 0
    },
    removeNotification: (state, action: PayloadAction<number | string>) => {
      const index = state.items.findIndex((n) => n.id === action.payload)
      if (index !== -1) {
        const notification = state.items[index]
        if (!notification.read) {
          state.unreadCount = Math.max(0, state.unreadCount - 1)
        }
        state.items.splice(index, 1)
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all notifications
      .addCase(fetchAllNotifications.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchAllNotifications.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload.content
        state.unreadCount = action.payload.unreadCount || 0
      })
      .addCase(fetchAllNotifications.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || "Failed to fetch notifications"
      })
      // Fetch notifications by type
      .addCase(fetchNotificationsByType.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchNotificationsByType.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload.content
        state.unreadCount = action.payload.unreadCount || 0
      })
      .addCase(fetchNotificationsByType.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || "Failed to fetch notifications"
      })
      // Mark notification as read
      .addCase(markNotificationAsReadAsync.fulfilled, (state, action) => {
        const notification = state.items.find((n) => n.id === action.payload)
        if (notification && !notification.read) {
          notification.read = true
          state.unreadCount = Math.max(0, state.unreadCount - 1)
        }
      })
      .addCase(markNotificationAsReadAsync.rejected, (state, action) => {
        state.error = action.error.message || "Failed to mark notification as read"
      })
      // Mark all notifications as read
      .addCase(markAllNotificationsAsReadAsync.fulfilled, (state) => {
        state.items.forEach((notification) => {
          notification.read = true
        })
        state.unreadCount = 0
      })
      .addCase(markAllNotificationsAsReadAsync.rejected, (state, action) => {
        state.error = action.error.message || "Failed to mark all notifications as read"
      })
      // Delete notification
      .addCase(deleteNotificationAsync.fulfilled, (state, action) => {
        const index = state.items.findIndex((n) => n.id === action.payload)
        if (index !== -1) {
          const notification = state.items[index]
          if (!notification.read) {
            state.unreadCount = Math.max(0, state.unreadCount - 1)
          }
          state.items.splice(index, 1)
        }
      })
      .addCase(deleteNotificationAsync.rejected, (state, action) => {
        state.error = action.error.message || "Failed to delete notification"
      })
  },
})

// Selectors
export const selectAllNotifications = createSelector(
  (state: { notifications: NotificationsState }) => state.notifications.items,
  (items) => items
)

export const selectUnreadCount = createSelector(
  (state: { notifications: NotificationsState }) => state.notifications.unreadCount,
  (unreadCount) => unreadCount
)

export const selectNewOrderNotifications = createSelector(
  (state: { notifications: NotificationsState }) => state.notifications.items,
  (items) => items.filter(notification => notification.type === "NEW_ORDER")
)

export const { addNotification, markAsRead, markAllAsRead, removeNotification } = notificationsSlice.actions
export default notificationsSlice.reducer