import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit"
import * as promotionsApi from "@/lib/api/promotions"

export interface Promotion {
  id: number
  title: string
  description: string
  image?: string
  type: 'PERCENTAGE' | 'FIXED_AMOUNT' | 'FREE_SHIPPING'
  discount: number
  code: string
  validFrom: string
  validUntil: string
  isActive: boolean
  minOrderAmount?: number
  scope: 'ALL_PRODUCTS' | 'SPECIFIC_CATEGORIES' | 'SPECIFIC_PRODUCTS' | 'ALL_PACKS'
  applicableCategories?: Array<{ id: number; name: string; slug: string }>
  applicableProducts?: Array<{ id: number; name: string; price: number }>
}

interface PromotionsState {
  items: Promotion[]
  loading: boolean
  error: string | null
  currentPromotion: Promotion | null
  activeCount: number
}

const initialState: PromotionsState = {
  items: [],
  loading: false,
  error: null,
  currentPromotion: null,
  activeCount: 0,
}

// Async Thunks
export const fetchPromotions = createAsyncThunk(
  'promotions/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const promotions = await promotionsApi.getAllPromotions()
      return promotions
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch promotions')
    }
  }
)

export const fetchActivePromotions = createAsyncThunk(
  'promotions/fetchActive',
  async (_, { rejectWithValue }) => {
    try {
      const promotions = await promotionsApi.getActivePromotions()
      return promotions
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch active promotions')
    }
  }
)

export const fetchActivePromotionsCount = createAsyncThunk(
  'promotions/fetchActiveCount',
  async (_, { rejectWithValue }) => {
    try {
      const count = await promotionsApi.getActivePromotionsCount()
      return count
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch active promotions count')
    }
  }
)

export const fetchPromotionById = createAsyncThunk(
  'promotions/fetchById',
  async (id: number, { rejectWithValue }) => {
    try {
      const promotion = await promotionsApi.getPromotionById(id)
      return promotion
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch promotion')
    }
  }
)

export const createPromotion = createAsyncThunk(
  'promotions/create',
  async (promotion: Partial<Promotion>, { rejectWithValue }) => {
    try {
      const newPromotion = await promotionsApi.createPromotion(promotion)
      return newPromotion
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create promotion')
    }
  }
)

export const updatePromotion = createAsyncThunk(
  'promotions/update',
  async ({ id, promotion }: { id: number; promotion: Partial<Promotion> }, { rejectWithValue }) => {
    try {
      const updatedPromotion = await promotionsApi.updatePromotion(id, promotion)
      return updatedPromotion
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update promotion')
    }
  }
)

export const deletePromotion = createAsyncThunk(
  'promotions/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      await promotionsApi.deletePromotion(id)
      return id
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to delete promotion')
    }
  }
)

export const togglePromotionStatus = createAsyncThunk(
  'promotions/toggleStatus',
  async (id: number, { rejectWithValue }) => {
    try {
      const updatedPromotion = await promotionsApi.togglePromotionStatus(id)
      return updatedPromotion
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to toggle promotion status')
    }
  }
)

const promotionsSlice = createSlice({
  name: "promotions",
  initialState,
  reducers: {
    setCurrentPromotion: (state, action: PayloadAction<Promotion | null>) => {
      state.currentPromotion = action.payload
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    // Fetch all promotions
    builder.addCase(fetchPromotions.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(fetchPromotions.fulfilled, (state, action) => {
      state.loading = false
      state.items = action.payload.map(p => ({ ...p, id: p.id! }))
    })
    builder.addCase(fetchPromotions.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Fetch active promotions
    builder.addCase(fetchActivePromotions.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(fetchActivePromotions.fulfilled, (state, action) => {
      state.loading = false
      state.items = action.payload.map(p => ({ ...p, id: p.id! }))
    })
    builder.addCase(fetchActivePromotions.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Fetch active promotions count
    builder.addCase(fetchActivePromotionsCount.fulfilled, (state, action) => {
      state.activeCount = action.payload
    })

    // Fetch promotion by ID
    builder.addCase(fetchPromotionById.fulfilled, (state, action) => {
      state.currentPromotion = { ...action.payload, id: action.payload.id! }
    })

    // Create promotion
    builder.addCase(createPromotion.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(createPromotion.fulfilled, (state, action) => {
      state.loading = false
      state.items.push({ ...action.payload, id: action.payload.id! })
    })
    builder.addCase(createPromotion.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Update promotion
    builder.addCase(updatePromotion.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(updatePromotion.fulfilled, (state, action) => {
      state.loading = false
      const index = state.items.findIndex((p) => p.id === action.payload.id)
      if (index !== -1) {
        state.items[index] = { ...action.payload, id: action.payload.id! }
      }
    })
    builder.addCase(updatePromotion.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Delete promotion
    builder.addCase(deletePromotion.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(deletePromotion.fulfilled, (state, action) => {
      state.loading = false
      state.items = state.items.filter((p) => p.id !== action.payload)
    })
    builder.addCase(deletePromotion.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Toggle promotion status
    builder.addCase(togglePromotionStatus.fulfilled, (state, action) => {
      const index = state.items.findIndex((p) => p.id === action.payload.id)
      if (index !== -1) {
        state.items[index] = { ...action.payload, id: action.payload.id! }
      }
    })
  },
})

export const { setCurrentPromotion, clearError } = promotionsSlice.actions
export default promotionsSlice.reducer
