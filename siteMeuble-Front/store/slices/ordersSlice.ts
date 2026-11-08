import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit"
import type { CartItem } from "./cartSlice"
import { getImageUrl } from "@/lib/utils"

// API Base URL
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8089/api';

export interface OrderAddress {
  nom: string
  prenom: string
  email: string
  telephone: string
  wilaya: string
  commune: string
  adresse: string
}

export interface OrderItem {
  id: string
  productId?: string | number
  productName?: string
  productImage?: string
  packId?: string | number
  packName?: string
  packImage?: string
  product?: {
    id: string
    name: string
    price: number
    description: string
    category: string
    image: string
    inStock: boolean
    rating: number
    reviews: any[]
  }
  pack?: {
    id: string
    name: string
    packPrice: number
    image: string
    isAvailable: boolean
  }
  quantity: number
  selectedColor?: string
}

export interface Order {
  id: string
  items: OrderItem[]
  total: number
  shippingCost: number
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled"
  createdAt: string
  address: OrderAddress
  orderNumber: string
  deliveryDays: number
}

interface OrdersState {
  items: Order[]
  loading: boolean
  error: string | null
  pagination: {
    currentPage: number
    totalPages: number
    totalElements: number
    hasNext: boolean
    hasPrevious: boolean
  }
}

const initialState: OrdersState = {
  items: [],
  loading: false,
  error: null,
  pagination: {
    currentPage: 0,
    totalPages: 0,
    totalElements: 0,
    hasNext: false,
    hasPrevious: false,
  },
}

// Helper function to map order items from API response
const mapOrderItem = (item: any): OrderItem => {
  const orderItem: OrderItem = {
    id: item?.id?.toString() || 'unknown',
    quantity: item?.quantity || 0,
    selectedColor: item?.selectedColor,
    productId: item?.productId,
    productName: item?.productName,
    productImage: item?.productImage ? getImageUrl(item.productImage) : undefined,
    packId: item?.packId,
    packName: item?.packName,
    packImage: item?.packImage ? getImageUrl(item.packImage) : undefined,
  }

  // Handle product if present (nested or flat)
  if (item?.product) {
    orderItem.product = {
      id: item.product.id?.toString() || item?.productId?.toString() || 'unknown',
      name: item.product.name || item?.productName || 'Produit',
      price: parseFloat(item.product.price || item.unitPrice || 0),
      description: item.product.description || '',
      category: item.product.category || '',
      image: getImageUrl(item.product.image || item.productImage),
      inStock: item.product.inStock ?? true,
      rating: item.product.rating || 0,
      reviews: item.product.reviews || [],
    }
  } else if (item?.productId || item?.productName || item?.productImage) {
    orderItem.product = {
      id: item.productId?.toString() || 'unknown',
      name: item.productName || 'Produit',
      price: parseFloat(item.unitPrice || 0),
      description: '',
      category: '',
      image: getImageUrl(item.productImage),
      inStock: true,
      rating: 0,
      reviews: [],
    }
  }

  // Handle pack if present (nested or flat)
  if (item?.pack) {
    orderItem.pack = {
      id: item.pack.id?.toString() || item?.packId?.toString() || 'unknown',
      name: item.pack.name || item?.packName || 'Pack',
      packPrice: parseFloat(item.pack.packPrice || item.unitPrice || 0),
      image: getImageUrl(item.pack.image || item.packImage),
      isAvailable: item.pack.isAvailable ?? true,
    }
  } else if (item?.packId || item?.packName || item?.packImage) {
    orderItem.pack = {
      id: item.packId?.toString() || 'unknown',
      name: item.packName || 'Pack',
      packPrice: parseFloat(item.unitPrice || 0),
      image: getImageUrl(item.packImage),
      isAvailable: true,
    }
  }

  return orderItem
}

export const fetchOrders = createAsyncThunk(
  "orders/fetchOrders", 
  async ({ page = 0, size = 10 }: { page?: number; size?: number } = {}) => {
    try {
      
      const response = await fetch(`${API_BASE_URL}/orders?page=${page}&size=${size}`)
      
      
      if (!response.ok) {
        const errorText = await response.text()
        console.error('❌ HTTP error response:', errorText)
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json()
      
      if (!data || !Array.isArray(data.content)) {
        console.error('❌ Invalid API response structure:', data)
        throw new Error('Invalid response format from server')
      }
      
      const orders: Order[] = data.content.map((order: any) => ({
        id: order?.id?.toString() || 'unknown',
        items: (order.items || []).map(mapOrderItem),
        total: parseFloat(order?.total || 0),
        shippingCost: parseFloat(order?.shippingCost || 0),
        status: order?.status?.toLowerCase() || 'pending',
        createdAt: order?.createdAt || new Date().toISOString(),
        address: {
          nom: order?.deliveryNom || '',
          prenom: order?.deliveryPrenom || '',
          email: order?.deliveryEmail || '',
          telephone: order?.deliveryTelephone || '',
          wilaya: order?.deliveryWilaya || '',
          commune: order?.deliveryCommune || '',
          adresse: order?.deliveryAdresse || '',
        },
        orderNumber: order?.orderNumber || 'unknown',
        deliveryDays: order?.deliveryDays || 5,
      }))
      
      return {
        orders,
        pagination: {
          currentPage: data.number,
          totalPages: data.totalPages,
          totalElements: data.totalElements,
          hasNext: !data.last,
          hasPrevious: !data.first,
        }
      }
    } catch (error) {
      console.error('Error fetching orders:', error)
      throw new Error('Erreur lors de la récupération des commandes')
    }
  }
)

export const createOrder = createAsyncThunk(
  "orders/createOrder",
  async (orderData: {
    items: CartItem[];
    total: number;
    address: OrderAddress;
    adTracking?: Record<string, any>;
  }) => {
    try {
      // Prepare order data for API
      const orderPayload = {
        total: orderData.total,
        shippingCost: 0,
        deliveryNom: orderData.address.nom,
        deliveryPrenom: orderData.address.prenom,
        deliveryEmail: orderData.address.email,
        deliveryTelephone: (orderData.address.telephone || '').replace(/\D/g, ''), // Remove non-digits
        deliveryWilaya: orderData.address.wilaya,
        deliveryCommune: orderData.address.commune || '',
        deliveryAdresse: orderData.address.adresse,
        ...(orderData.adTracking || {}),
        items: orderData.items.map(item => {
          if (item.type === "pack" && item.pack) {
            return {
              packId: parseInt(item.pack.id),
              quantity: item.quantity,
              unitPrice: (item.pack.packPrice || 0).toString(),
              totalPrice: ((item.pack.packPrice || 0) * item.quantity).toString(),
            }
          } else if (item.type === "product" && item.product) {
            return {
              productId: parseInt(item.product.id),
              quantity: item.quantity,
              unitPrice: (item.product.price || 0).toString(),
              totalPrice: ((item.product.price || 0) * item.quantity).toString(),
              selectedColor: item.selectedColor
            }
          }
          throw new Error('Invalid cart item type')
        })
      }

      const response = await fetch(`${API_BASE_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderPayload),
      })

      if (!response.ok) {
        const errorData = await response.json()
        console.error('Order creation error:', errorData)
        throw new Error(errorData.message || 'Erreur lors de la création de la commande')
      }

      const result = await response.json()
      
      // Convert API response to frontend Order format
      const newOrder: Order = {
        id: result.orderId.toString(),
        items: orderData.items.map((item, index) => {
          const orderItem: OrderItem = {
            id: `temp-${Date.now()}-${index}-${Math.random()}`,
            quantity: item.quantity,
            selectedColor: item.selectedColor,
          }
          
          // Handle product if present
          if (item.type === "product" && item.product) {
            orderItem.product = {
              id: item.product.id,
              name: item.product.name,
              price: item.product.price,
              description: item.product.description || '',
              category: item.product.category || '',
              image: getImageUrl(item.product.image),
              inStock: item.product.inStock ?? true,
              rating: item.product.rating || 0,
              reviews: [],
            }
          }
          
          // Handle pack if present
          if (item.type === "pack" && item.pack) {
            orderItem.pack = {
              id: item.pack.id,
              name: item.pack.name,
              packPrice: item.pack.packPrice,
              image: getImageUrl(item.pack.image),
              isAvailable: item.pack.isAvailable ?? true,
            }
          }
          
          return orderItem
        }),
        total: orderData.total,
        shippingCost: 0,
        status: "pending",
        createdAt: new Date().toISOString(),
        address: orderData.address,
        orderNumber: result.orderNumber,
        deliveryDays: 5, // Default delivery days
      }

      return newOrder
    } catch (error) {
      console.error('Error creating order:', error)
      throw error
    }
  },
)

export const fetchOrdersByEmail = createAsyncThunk(
  "orders/fetchOrdersByEmail",
  async ({ email, page = 0, size = 5 }: { email: string; page?: number; size?: number }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/orders/email/${encodeURIComponent(email)}?page=${page}&size=${size}`)
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Erreur lors de la récupération des commandes')
      }

      const data = await response.json()
      
      // Check if data has the expected structure
      if (!data || !Array.isArray(data.content)) {
        console.error('Invalid API response structure:', data)
        throw new Error('Invalid response format from server')
      }
      
      // Convert API response to frontend format
      const orders: Order[] = data.content.map((order: any) => ({
        id: order?.id?.toString() || 'unknown',
        items: (order.items || []).map(mapOrderItem),
        total: parseFloat(order?.total || 0),
        shippingCost: parseFloat(order?.shippingCost || 0),
        status: order?.status?.toLowerCase() || 'pending',
        createdAt: order?.createdAt || new Date().toISOString(),
        address: {
          nom: order?.deliveryNom || '',
          prenom: order?.deliveryPrenom || '',
          email: order?.deliveryEmail || '',
          telephone: order?.deliveryTelephone || '',
          wilaya: order?.deliveryWilaya || '',
          commune: order?.deliveryCommune || '',
          adresse: order?.deliveryAdresse || '',
        },
        orderNumber: order?.orderNumber || 'unknown',
        deliveryDays: order?.deliveryDays || 5,
      }))

      return {
        orders,
        pagination: {
          currentPage: data.number,
          totalPages: data.totalPages,
          totalElements: data.totalElements,
          hasNext: !data.last,
          hasPrevious: !data.first,
        }
      }
    } catch (error) {
      console.error('Error fetching orders by email:', error)
      throw error
    }
  }
)

export const fetchOrdersByPhone = createAsyncThunk(
  "orders/fetchOrdersByPhone",
  async ({ phone, page = 0, size = 5 }: { phone: string; page?: number; size?: number }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/orders/phone/${encodeURIComponent(phone)}?page=${page}&size=${size}`)
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Erreur lors de la récupération des commandes')
      }

      const data = await response.json()
      
      // Check if data has the expected structure
      if (!data || !Array.isArray(data.content)) {
        console.error('Invalid API response structure:', data)
        throw new Error('Invalid response format from server')
      }
      
      // Convert API response to frontend format
      const orders: Order[] = data.content.map((order: any) => ({
        id: order?.id?.toString() || 'unknown',
        items: (order.items || []).map(mapOrderItem),
        total: parseFloat(order?.total || 0),
        shippingCost: parseFloat(order?.shippingCost || 0),
        status: order?.status?.toLowerCase() || 'pending',
        createdAt: order?.createdAt || new Date().toISOString(),
        address: {
          nom: order?.deliveryNom || '',
          prenom: order?.deliveryPrenom || '',
          email: order?.deliveryEmail || '',
          telephone: order?.deliveryTelephone || '',
          wilaya: order?.deliveryWilaya || '',
          commune: order?.deliveryCommune || '',
          adresse: order?.deliveryAdresse || '',
        },
        orderNumber: order?.orderNumber || 'unknown',
        deliveryDays: order?.deliveryDays || 5,
      }))

      return {
        orders,
        pagination: {
          currentPage: data.number,
          totalPages: data.totalPages,
          totalElements: data.totalElements,
          hasNext: !data.last,
          hasPrevious: !data.first,
        }
      }
    } catch (error) {
      console.error('Error fetching orders by phone:', error)
      throw error
    }
  }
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
    clearOrders: (state) => {
      state.items = []
      state.error = null
      state.pagination = {
        currentPage: 0,
        totalPages: 0,
        totalElements: 0,
        hasNext: false,
        hasPrevious: false,
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchOrders.fulfilled, (state, action: PayloadAction<{ orders: Order[]; pagination: any }>) => {
        state.loading = false
        state.items = action.payload.orders
        state.pagination = action.payload.pagination
        state.error = null
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || "خطأ في تحميل الطلبات"
      })
      .addCase(createOrder.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(createOrder.fulfilled, (state, action: PayloadAction<Order>) => {
        state.loading = false
        state.items.unshift(action.payload)
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || "خطأ في إنشاء الطلب"
      })
      .addCase(fetchOrdersByEmail.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchOrdersByEmail.fulfilled, (state, action: PayloadAction<{ orders: Order[]; pagination: any }>) => {
        state.loading = false
        state.items = action.payload.orders
        state.pagination = action.payload.pagination
        state.error = null
      })
      .addCase(fetchOrdersByEmail.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || "خطأ في تحميل الطلبات"
      })
      .addCase(fetchOrdersByPhone.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchOrdersByPhone.fulfilled, (state, action: PayloadAction<{ orders: Order[]; pagination: any }>) => {
        state.loading = false
        state.items = action.payload.orders
        state.pagination = action.payload.pagination
        state.error = null
      })
      .addCase(fetchOrdersByPhone.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || "خطأ في تحميل الطلبات"
      })
  },
})

export const { updateOrderStatus, clearOrders } = ordersSlice.actions
export default ordersSlice.reducer
