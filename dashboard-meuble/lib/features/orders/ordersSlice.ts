import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit"
import * as ordersApi from "@/lib/api/orders"

export interface Order {
  id: number
  orderNumber?: string
  total: number
  shippingCost?: number
  status: 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'
  createdAt?: string
  updatedAt?: string
  deliveryNom: string
  deliveryPrenom: string
  deliveryEmail: string
  deliveryTelephone: string
  deliveryWilaya: string
  deliveryWilayaName?: string
  deliveryCommune: string
  deliveryAdresse: string
  deliveryDays?: number
  items: Array<{
    id?: number
    quantity: number
    unitPrice: number
    totalPrice: number
    selectedColor?: string
    product?: {
      id: number
      name: string
      price: number
      image?: string
      category?: string
      inStock?: boolean
    }
    pack?: {
      id: number
      name: string
      packPrice: number
      image?: string
      isAvailable?: boolean
    }
  }>
}

interface OrdersState {
  items: Order[]
  loading: boolean
  error: string | null
  currentOrder: Order | null
  totalPages: number
  totalElements: number
  currentPage: number
  pageSize: number
  todayStatistics: {
    ordersCount: number
    revenue: number
    trendPercentage: number
    isPositive: boolean
  } | null
  monthStatistics: {
    ordersCount: number
    revenue: number
    trendPercentage: number
    isPositive: boolean
  } | null
  yearStatistics: {
    ordersCount: number
    revenue: number
    trendPercentage: number
    isPositive: boolean
  } | null
  monthlySales: Array<{
    year: number
    month: number
    monthName: string
    sales: number
  }> | null
  deliveriesByRegion: Array<{
    region: string
    total: number
  }> | null
  weeklyOrders: Array<{
    day: string
    orders: number
    date: string
  }> | null
  confirmedOrdersByWilaya: Array<{
    wilaya: string
    count: number
  }> | null
}

const initialState: OrdersState = {
  items: [],
  loading: false,
  error: null,
  currentOrder: null,
  totalPages: 0,
  totalElements: 0,
  currentPage: 0,
  pageSize: 10,
  todayStatistics: null,
  monthStatistics: null,
  yearStatistics: null,
  monthlySales: null,
  deliveriesByRegion: null,
  weeklyOrders: null,
  confirmedOrdersByWilaya: null,
}

// Async Thunks
export const fetchOrders = createAsyncThunk(
  'orders/fetchAll',
  async (params: { page?: number; size?: number; search?: string; status?: string } = {}, { rejectWithValue }) => {
    try {
      const response = await ordersApi.getAllOrders(params)
      return response
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch orders')
    }
  }
)

export const fetchOrderById = createAsyncThunk(
  'orders/fetchById',
  async (id: number, { rejectWithValue }) => {
    try {
      const order = await ordersApi.getOrderById(id)
      return order
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch order')
    }
  }
)

export const fetchOrdersByEmail = createAsyncThunk(
  'orders/fetchByEmail',
  async (params: { email: string; page?: number; size?: number }, { rejectWithValue }) => {
    try {
      const response = await ordersApi.getOrdersByEmail(params.email, { page: params.page, size: params.size })
      return response
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch orders by email')
    }
  }
)

export const fetchOrdersByPhone = createAsyncThunk(
  'orders/fetchByPhone',
  async (params: { phone: string; page?: number; size?: number }, { rejectWithValue }) => {
    try {
      const response = await ordersApi.getOrdersByPhone(params.phone, { page: params.page, size: params.size })
      return response
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch orders by phone')
    }
  }
)

export const fetchOrdersByStatus = createAsyncThunk(
  'orders/fetchByStatus',
  async (params: { status: string; page?: number; size?: number }, { rejectWithValue }) => {
    try {
      const response = await ordersApi.getOrdersByStatus(params.status, { page: params.page, size: params.size })
      return response
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch orders by status')
    }
  }
)

export const createOrder = createAsyncThunk(
  'orders/create',
  async (order: Partial<Order>, { rejectWithValue }) => {
    try {
      const newOrder = await ordersApi.createOrder(order)
      return newOrder
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create order')
    }
  }
)

export const updateOrderStatus = createAsyncThunk(
  'orders/updateStatus',
  async ({ id, status }: { id: number; status: Order['status'] }, { rejectWithValue }) => {
    try {
      const updatedOrder = await ordersApi.updateOrderStatus(id, status)
      return updatedOrder
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update order status')
    }
  }
)

export const updateOrderDeliveryDays = createAsyncThunk(
  'orders/updateDeliveryDays',
  async ({ id, deliveryDays }: { id: number; deliveryDays: number }, { rejectWithValue }) => {
    try {
      const updatedOrder = await ordersApi.updateOrderDeliveryDays(id, deliveryDays)
      return updatedOrder
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update delivery days')
    }
  }
)

export const updateOrder = createAsyncThunk(
  'orders/update',
  async ({ id, order }: { id: number; order: Partial<Order> }, { rejectWithValue }) => {
    try {
      const updatedOrder = await ordersApi.updateOrder(id, order)
      return updatedOrder
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update order')
    }
  }
)

export const deleteOrder = createAsyncThunk(
  'orders/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      await ordersApi.deleteOrder(id)
      return id
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to delete order')
    }
  }
)

export const fetchTodayOrdersStatistics = createAsyncThunk(
  'orders/fetchTodayStatistics',
  async (_, { rejectWithValue }) => {
    try {
      const statistics = await ordersApi.getTodayOrdersStatistics()
      return statistics
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch today orders statistics')
    }
  }
)

export const fetchMonthOrdersStatistics = createAsyncThunk(
  'orders/fetchMonthStatistics',
  async (_, { rejectWithValue }) => {
    try {
      const statistics = await ordersApi.getMonthOrdersStatistics()
      return statistics
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch month orders statistics')
    }
  }
)

export const fetchYearOrdersStatistics = createAsyncThunk(
  'orders/fetchYearStatistics',
  async (_, { rejectWithValue }) => {
    try {
      const statistics = await ordersApi.getYearOrdersStatistics()
      return statistics
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch year orders statistics')
    }
  }
)

export const fetchMonthlySales = createAsyncThunk(
  'orders/fetchMonthlySales',
  async (months: number = 10, { rejectWithValue }) => {
    try {
      const sales = await ordersApi.getMonthlySales(months)
      return sales
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch monthly sales')
    }
  }
)

export const fetchDeliveriesByRegion = createAsyncThunk(
  'orders/fetchDeliveriesByRegion',
  async (_, { rejectWithValue }) => {
    try {
      const deliveries = await ordersApi.getDeliveriesByRegion()
      return deliveries
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch deliveries by region')
    }
  }
)

export const fetchWeeklyOrdersStatistics = createAsyncThunk(
  'orders/fetchWeeklyOrdersStatistics',
  async (_, { rejectWithValue }) => {
    try {
      const weeklyOrders = await ordersApi.getWeeklyOrdersStatistics()
      return weeklyOrders
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch weekly orders statistics')
    }
  }
)

export const fetchConfirmedOrdersByWilaya = createAsyncThunk(
  'orders/fetchConfirmedOrdersByWilaya',
  async (_, { rejectWithValue }) => {
    try {
      const ordersByWilaya = await ordersApi.getConfirmedOrdersByWilaya()
      return ordersByWilaya
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch confirmed orders by wilaya')
    }
  }
)

const ordersSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    setCurrentOrder: (state, action: PayloadAction<Order | null>) => {
      state.currentOrder = action.payload
    },
    clearError: (state) => {
      state.error = null
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.currentPage = action.payload
    },
  },
  extraReducers: (builder) => {
    // Fetch all orders
    builder.addCase(fetchOrders.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(fetchOrders.fulfilled, (state, action) => {
      state.loading = false
      state.items = action.payload.content.map(o => ({ ...o, id: o.id! }))
      state.totalPages = action.payload.totalPages
      state.totalElements = action.payload.totalElements
      state.currentPage = action.payload.number
      state.pageSize = action.payload.size
    })
    builder.addCase(fetchOrders.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Fetch order by ID
    builder.addCase(fetchOrderById.fulfilled, (state, action) => {
      state.currentOrder = { ...action.payload, id: action.payload.id! }
    })

    // Fetch orders by email
    builder.addCase(fetchOrdersByEmail.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(fetchOrdersByEmail.fulfilled, (state, action) => {
      state.loading = false
      state.items = action.payload.content.map(o => ({ ...o, id: o.id! }))
      state.totalPages = action.payload.totalPages
      state.totalElements = action.payload.totalElements
      state.currentPage = action.payload.number
      state.pageSize = action.payload.size
    })
    builder.addCase(fetchOrdersByEmail.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Fetch orders by phone
    builder.addCase(fetchOrdersByPhone.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(fetchOrdersByPhone.fulfilled, (state, action) => {
      state.loading = false
      state.items = action.payload.content.map(o => ({ ...o, id: o.id! }))
      state.totalPages = action.payload.totalPages
      state.totalElements = action.payload.totalElements
      state.currentPage = action.payload.number
      state.pageSize = action.payload.size
    })
    builder.addCase(fetchOrdersByPhone.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Fetch orders by status
    builder.addCase(fetchOrdersByStatus.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(fetchOrdersByStatus.fulfilled, (state, action) => {
      state.loading = false
      state.items = action.payload.content.map(o => ({ ...o, id: o.id! }))
      state.totalPages = action.payload.totalPages
      state.totalElements = action.payload.totalElements
      state.currentPage = action.payload.number
      state.pageSize = action.payload.size
    })
    builder.addCase(fetchOrdersByStatus.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Create order
    builder.addCase(createOrder.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(createOrder.fulfilled, (state, action) => {
      state.loading = false
      state.items.push({ ...action.payload, id: action.payload.id! })
    })
    builder.addCase(createOrder.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Update order status
    builder.addCase(updateOrderStatus.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(updateOrderStatus.fulfilled, (state, action) => {
      state.loading = false
      const index = state.items.findIndex((o) => o.id === action.payload.id)
      if (index !== -1) {
        state.items[index] = { ...action.payload, id: action.payload.id! }
      }
    })
    builder.addCase(updateOrderStatus.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Update order delivery days
    builder.addCase(updateOrderDeliveryDays.fulfilled, (state, action) => {
      const index = state.items.findIndex((o) => o.id === action.payload.id)
      if (index !== -1) {
        state.items[index] = { ...action.payload, id: action.payload.id! }
      }
    })

    // Update order
    builder.addCase(updateOrder.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(updateOrder.fulfilled, (state, action) => {
      state.loading = false
      const index = state.items.findIndex((o) => o.id === action.payload.id)
      if (index !== -1) {
        state.items[index] = { ...action.payload, id: action.payload.id! }
      }
    })
    builder.addCase(updateOrder.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Delete order
    builder.addCase(deleteOrder.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(deleteOrder.fulfilled, (state, action) => {
      state.loading = false
      state.items = state.items.filter((o) => o.id !== action.payload)
    })
    builder.addCase(deleteOrder.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Fetch today orders statistics
    builder.addCase(fetchTodayOrdersStatistics.fulfilled, (state, action) => {
      state.todayStatistics = action.payload
    })

    // Fetch month orders statistics
    builder.addCase(fetchMonthOrdersStatistics.fulfilled, (state, action) => {
      state.monthStatistics = action.payload
    })

    // Fetch year orders statistics
    builder.addCase(fetchYearOrdersStatistics.fulfilled, (state, action) => {
      state.yearStatistics = action.payload
    })

    // Fetch monthly sales
    builder.addCase(fetchMonthlySales.fulfilled, (state, action) => {
      state.monthlySales = action.payload
    })
    builder.addCase(fetchMonthlySales.rejected, (state, action) => {
      state.error = action.payload as string
    })

    // Fetch deliveries by region
    builder.addCase(fetchDeliveriesByRegion.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(fetchDeliveriesByRegion.fulfilled, (state, action) => {
      state.loading = false
      state.deliveriesByRegion = action.payload
    })
    builder.addCase(fetchDeliveriesByRegion.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Fetch weekly orders statistics
    builder.addCase(fetchWeeklyOrdersStatistics.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(fetchWeeklyOrdersStatistics.fulfilled, (state, action) => {
      state.loading = false
      state.weeklyOrders = action.payload
    })
    builder.addCase(fetchWeeklyOrdersStatistics.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })
    // Fetch confirmed orders by wilaya
    builder.addCase(fetchConfirmedOrdersByWilaya.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(fetchConfirmedOrdersByWilaya.fulfilled, (state, action) => {
      state.loading = false
      state.confirmedOrdersByWilaya = action.payload
    })
    builder.addCase(fetchConfirmedOrdersByWilaya.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })
  },
})

export const { setCurrentOrder, clearError, setPage } = ordersSlice.actions
export default ordersSlice.reducer
