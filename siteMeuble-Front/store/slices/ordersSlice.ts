import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit"
import type { CartItem } from "./cartSlice"

export interface OrderAddress {
  nom: string
  prenom: string
  email: string
  telephone: string
  wilaya: string
  commune: string
  adresse: string
}

export interface Order {
  id: string
  items: CartItem[]
  total: number
  shippingCost: number
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled"
  createdAt: string
  address: OrderAddress
  orderNumber: string
}

interface OrdersState {
  items: Order[]
  loading: boolean
  error: string | null
}

const initialState: OrdersState = {
  items: [],
  loading: false,
  error: null,
}

export const fetchOrders = createAsyncThunk("orders/fetchOrders", async () => {
  await new Promise((resolve) => setTimeout(resolve, 1000))
  return [
    {
      id: "1",
      items: [
        {
          id: "1",
          product: {
            id: "1",
            name: "Canapé Moderne",
            price: 89900,
            description: "Canapé moderne et confortable",
            category: "canapes",
            image: "/placeholder.svg",
            inStock: true,
            rating: 4.5,
            reviews: [],
          },
          quantity: 1,
        }
      ],
      total: 89900,
      shippingCost: 0,
      status: "pending",
      createdAt: new Date().toISOString(),
      address: {
        nom: "Doe",
        prenom: "John",
        email: "john@example.com",
        telephone: "0555123456",
        wilaya: "Alger",
        commune: "Bab Ezzouar",
        adresse: "Cité 5 Juillet"
      },
      orderNumber: "AM123456"
    }
  ] // Sample order for testing
})

export const createOrder = createAsyncThunk(
  "orders/createOrder",
  async (orderData: { items: CartItem[]; total: number; address: OrderAddress }) => {
    await new Promise((resolve) => setTimeout(resolve, 1500))

    const orderNumber = `AM${Date.now().toString().slice(-6)}`
    const newOrder: Order = {
      id: Date.now().toString(),
      items: orderData.items,
      total: orderData.total,
      shippingCost: 0,
      status: "pending",
      createdAt: new Date().toISOString(),
      address: orderData.address,
      orderNumber,
    }

    return newOrder
  },
)

const ordersSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    updateOrderStatus: (state, action: PayloadAction<{ orderId: string; status: Order["status"] }>) => {
      const order = state.items.find((order) => order.id === action.payload.orderId)
      if (order) {
        order.status = action.payload.status
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || "خطأ في تحميل الطلبات"
      })
      .addCase(createOrder.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.loading = false
        state.items.unshift(action.payload)
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || "خطأ في إنشاء الطلب"
      })
  },
})

export const { updateOrderStatus } = ordersSlice.actions
export default ordersSlice.reducer
