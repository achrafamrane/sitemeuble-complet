import { createSlice, type PayloadAction } from "@reduxjs/toolkit"
import type { Product } from "./productsSlice"
import type { Pack } from "./packsSlice"

export interface CartItem {
  product?: Product
  pack?: Pack
  quantity: number
  selectedColor?: string
  type: "product" | "pack"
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
  const total = items.reduce((sum, item) => {
    // Add null checks to prevent TypeError
    if (!item) {
      console.warn('Invalid cart item detected:', item)
      return sum
    }
    
    if (item.type === "pack" && item.pack) {
      const price = item.pack.packPrice || 0
      if (typeof price !== 'number' || price < 0) {
        console.warn('Invalid pack price:', item.pack)
        return sum
      }
      return sum + price * item.quantity
    } else if (item.type === "product" && item.product) {
      const price = item.product.price || 0
      if (typeof price !== 'number' || price < 0) {
        console.warn('Invalid product price:', item.product)
        return sum
      }
      return sum + price * item.quantity
    }
    
    return sum
  }, 0)
  return { itemCount, total }
}

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<{ product?: Product; pack?: Pack; selectedColor?: string; quantity?: number }>) => {
      const { product, pack, selectedColor, quantity = 1 } = action.payload
      
      // Validate product or pack before adding to cart
      if (product) {
        if (!product.id || typeof product.price !== 'number' || product.price < 0) {
          console.error('Invalid product cannot be added to cart:', product)
          return
        }
        
        const existingItem = state.items.find((item) => 
          item.type === "product" &&
          item.product?.id === product.id && 
          item.selectedColor === selectedColor
        )

        if (existingItem) {
          existingItem.quantity += quantity
        } else {
          state.items.push({ product, quantity, selectedColor, type: "product" })
        }
      } else if (pack) {
        if (!pack.id || typeof pack.packPrice !== 'number' || pack.packPrice < 0) {
          console.error('Invalid pack cannot be added to cart:', pack)
          return
        }
        
        const existingItem = state.items.find((item) => 
          item.type === "pack" &&
          item.pack?.id === pack.id
        )

        if (existingItem) {
          existingItem.quantity += quantity
        } else {
          state.items.push({ pack, quantity, type: "pack" })
        }
      } else {
        console.error('Neither product nor pack provided to addToCart')
        return
      }

      const totals = calculateTotals(state.items)
      state.total = totals.total
      state.itemCount = totals.itemCount
    },
    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((item) => {
        if (item.type === "product") {
          return item.product?.id !== action.payload
        } else if (item.type === "pack") {
          return item.pack?.id !== action.payload
        }
        return false
      })
      const totals = calculateTotals(state.items)
      state.total = totals.total
      state.itemCount = totals.itemCount
    },
    updateQuantity: (state, action: PayloadAction<{ id: string; quantity: number }>) => {
      const item = state.items.find((item) => {
        if (item.type === "product") {
          return item.product?.id === action.payload.id
        } else if (item.type === "pack") {
          return item.pack?.id === action.payload.id
        }
        return false
      })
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
    cleanupInvalidItems: (state) => {
      // Remove items with invalid products or packs
      state.items = state.items.filter(item => {
        if (!item) return false
        
        if (item.type === "product") {
          return item.product && 
                 item.product.id && 
                 typeof item.product.price === 'number' && 
                 item.product.price >= 0
        } else if (item.type === "pack") {
          return item.pack && 
                 item.pack.id && 
                 typeof item.pack.packPrice === 'number' && 
                 item.pack.packPrice >= 0
        }
        
        return false
      })
      const totals = calculateTotals(state.items)
      state.total = totals.total
      state.itemCount = totals.itemCount
    },
  },
})

export const { addToCart, removeFromCart, updateQuantity, clearCart, cleanupInvalidItems } = cartSlice.actions
export default cartSlice.reducer
