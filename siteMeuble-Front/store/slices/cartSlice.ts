import { createSlice, type PayloadAction } from "@reduxjs/toolkit"
import type { Product } from "./productsSlice"

export interface CartItem {
  product: Product
  quantity: number
  selectedColor?: string
}

interface CartState {
  items: CartItem[]
  total: number
  itemCount: number
  shippingCost: number
}

const initialState: CartState = {
  items: [],
  total: 0,
  itemCount: 0,
  shippingCost: 0, // Free shipping
}

const calculateTotals = (items: CartItem[]) => {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)
  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  return { itemCount, total }
}

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<{ product: Product; selectedColor?: string }>) => {
      const { product, selectedColor } = action.payload
      const existingItem = state.items.find((item) => 
        item.product.id === product.id && 
        item.selectedColor === selectedColor
      )

      if (existingItem) {
        existingItem.quantity += 1
      } else {
        state.items.push({ product, quantity: 1, selectedColor })
      }

      const totals = calculateTotals(state.items)
      state.total = totals.total
      state.itemCount = totals.itemCount
    },
    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((item) => item.product.id !== action.payload)
      const totals = calculateTotals(state.items)
      state.total = totals.total
      state.itemCount = totals.itemCount
    },
    updateQuantity: (state, action: PayloadAction<{ id: string; quantity: number }>) => {
      const item = state.items.find((item) => item.product.id === action.payload.id)
      if (item) {
        item.quantity = Math.max(1, action.payload.quantity)
      }
      const totals = calculateTotals(state.items)
      state.total = totals.total
      state.itemCount = totals.itemCount
    },
    clearCart: (state) => {
      state.items = []
      state.total = 0
      state.itemCount = 0
    },
  },
})

export const { addToCart, removeFromCart, updateQuantity, clearCart } = cartSlice.actions
export default cartSlice.reducer
