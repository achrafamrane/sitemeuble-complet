import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit"
import * as packsApi from "@/lib/api/packs"

export interface Pack {
  id: number
  name: string
  description: string
  image: string
  products: string[]
  originalPrice: number
  packPrice: number
  savings: number
  features: string[]
  category: string
  isAvailable: boolean
  validUntil?: string
  deliveryCompany?: string
  createdAt?: string
}

interface PacksState {
  items: Pack[]
  loading: boolean
  error: string | null
  currentPack: Pack | null
}

const initialState: PacksState = {
  items: [],
  loading: false,
  error: null,
  currentPack: null,
}

// Async Thunks
export const fetchPacks = createAsyncThunk(
  'packs/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const packs = await packsApi.getAllPacks()
      return packs
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch packs')
    }
  }
)

export const fetchAvailablePacks = createAsyncThunk(
  'packs/fetchAvailable',
  async (_, { rejectWithValue }) => {
    try {
      const packs = await packsApi.getAvailablePacks()
      return packs
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch available packs')
    }
  }
)

export const fetchPackById = createAsyncThunk(
  'packs/fetchById',
  async (id: number, { rejectWithValue }) => {
    try {
      const pack = await packsApi.getPackById(id)
      return pack
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch pack')
    }
  }
)

export const createPack = createAsyncThunk(
  'packs/create',
  async (pack: Partial<Pack>, { rejectWithValue }) => {
    try {
      const newPack = await packsApi.createPack(pack)
      return newPack
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create pack')
    }
  }
)

export const updatePack = createAsyncThunk(
  'packs/update',
  async ({ id, pack }: { id: number; pack: Partial<Pack> }, { rejectWithValue }) => {
    try {
      const updatedPack = await packsApi.updatePack(id, pack)
      return updatedPack
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update pack')
    }
  }
)

export const deletePack = createAsyncThunk(
  'packs/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      await packsApi.deletePack(id)
      return id
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to delete pack')
    }
  }
)

export const togglePackAvailability = createAsyncThunk(
  'packs/toggleAvailability',
  async (id: number, { rejectWithValue }) => {
    try {
      const updatedPack = await packsApi.togglePackAvailability(id)
      return updatedPack
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to toggle pack availability')
    }
  }
)

export const searchPacks = createAsyncThunk(
  'packs/search',
  async (name: string, { rejectWithValue }) => {
    try {
      const packs = await packsApi.searchPacks(name)
      return packs
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to search packs')
    }
  }
)

const packsSlice = createSlice({
  name: "packs",
  initialState,
  reducers: {
    setCurrentPack: (state, action: PayloadAction<Pack | null>) => {
      state.currentPack = action.payload
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    // Fetch all packs
    builder.addCase(fetchPacks.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(fetchPacks.fulfilled, (state, action) => {
      state.loading = false
      state.items = action.payload.map(p => ({ ...p, id: p.id! }))
    })
    builder.addCase(fetchPacks.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Fetch available packs
    builder.addCase(fetchAvailablePacks.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(fetchAvailablePacks.fulfilled, (state, action) => {
      state.loading = false
      state.items = action.payload.map(p => ({ ...p, id: p.id! }))
    })
    builder.addCase(fetchAvailablePacks.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Fetch pack by ID
    builder.addCase(fetchPackById.fulfilled, (state, action) => {
      state.currentPack = { ...action.payload, id: action.payload.id! }
    })

    // Create pack
    builder.addCase(createPack.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(createPack.fulfilled, (state, action) => {
      state.loading = false
      state.items.push({ ...action.payload, id: action.payload.id! })
    })
    builder.addCase(createPack.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Update pack
    builder.addCase(updatePack.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(updatePack.fulfilled, (state, action) => {
      state.loading = false
      const index = state.items.findIndex((p) => p.id === action.payload.id)
      if (index !== -1) {
        state.items[index] = { ...action.payload, id: action.payload.id! }
      }
    })
    builder.addCase(updatePack.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Delete pack
    builder.addCase(deletePack.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(deletePack.fulfilled, (state, action) => {
      state.loading = false
      state.items = state.items.filter((p) => p.id !== action.payload)
    })
    builder.addCase(deletePack.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Toggle pack availability
    builder.addCase(togglePackAvailability.fulfilled, (state, action) => {
      const index = state.items.findIndex((p) => p.id === action.payload.id)
      if (index !== -1) {
        state.items[index] = { ...action.payload, id: action.payload.id! }
      }
    })

    // Search packs
    builder.addCase(searchPacks.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(searchPacks.fulfilled, (state, action) => {
      state.loading = false
      state.items = action.payload.map(p => ({ ...p, id: p.id! }))
    })
    builder.addCase(searchPacks.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })
  },
})

export const { setCurrentPack, clearError } = packsSlice.actions
export default packsSlice.reducer
