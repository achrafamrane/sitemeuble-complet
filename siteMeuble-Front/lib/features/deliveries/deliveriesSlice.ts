import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit"
import * as deliveriesApi from "@/lib/api/deliveries"

export interface Delivery {
  id: number
  name: string
  code: string
  description?: string
  estimatedDeliveryDays: number
  freeDeliveryThreshold?: number
  baseFee?: number
  active: boolean
}

interface DeliveriesState {
  items: Delivery[]
  loading: boolean
  error: string | null
  currentDelivery: Delivery | null
}

const initialState: DeliveriesState = {
  items: [],
  loading: false,
  error: null,
  currentDelivery: null,
}

// Async Thunks
export const fetchDeliveries = createAsyncThunk(
  'deliveries/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const deliveries = await deliveriesApi.getAllDeliveryCompanies()
      return deliveries
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch delivery companies')
    }
  }
)

export const fetchActiveDeliveries = createAsyncThunk(
  'deliveries/fetchActive',
  async (_, { rejectWithValue }) => {
    try {
      const deliveries = await deliveriesApi.getActiveDeliveryCompanies()
      return deliveries
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch active delivery companies')
    }
  }
)

export const fetchDeliveryById = createAsyncThunk(
  'deliveries/fetchById',
  async (id: number, { rejectWithValue }) => {
    try {
      const delivery = await deliveriesApi.getDeliveryCompanyById(id)
      return delivery
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch delivery company')
    }
  }
)

export const createDelivery = createAsyncThunk(
  'deliveries/create',
  async (delivery: Partial<Delivery>, { rejectWithValue }) => {
    try {
      const newDelivery = await deliveriesApi.createDeliveryCompany(delivery)
      return newDelivery
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create delivery company')
    }
  }
)

export const updateDelivery = createAsyncThunk(
  'deliveries/update',
  async ({ id, delivery }: { id: number; delivery: Partial<Delivery> }, { rejectWithValue }) => {
    try {
      const updatedDelivery = await deliveriesApi.updateDeliveryCompany(id, delivery)
      return updatedDelivery
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update delivery company')
    }
  }
)

export const deleteDelivery = createAsyncThunk(
  'deliveries/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      await deliveriesApi.deleteDeliveryCompany(id)
      return id
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to delete delivery company')
    }
  }
)

export const toggleDeliveryStatus = createAsyncThunk(
  'deliveries/toggleStatus',
  async (id: number, { rejectWithValue }) => {
    try {
      const updatedDelivery = await deliveriesApi.toggleDeliveryCompanyStatus(id)
      return updatedDelivery
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to toggle delivery company status')
    }
  }
)

export const searchDeliveries = createAsyncThunk(
  'deliveries/search',
  async (name: string, { rejectWithValue }) => {
    try {
      const deliveries = await deliveriesApi.searchDeliveryCompanies(name)
      return deliveries
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to search delivery companies')
    }
  }
)

const deliveriesSlice = createSlice({
  name: "deliveries",
  initialState,
  reducers: {
    setCurrentDelivery: (state, action: PayloadAction<Delivery | null>) => {
      state.currentDelivery = action.payload
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    // Fetch all deliveries
    builder.addCase(fetchDeliveries.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(fetchDeliveries.fulfilled, (state, action) => {
      state.loading = false
      state.items = action.payload.map(d => ({ ...d, id: d.id! }))
    })
    builder.addCase(fetchDeliveries.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Fetch active deliveries
    builder.addCase(fetchActiveDeliveries.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(fetchActiveDeliveries.fulfilled, (state, action) => {
      state.loading = false
      state.items = action.payload.map(d => ({ ...d, id: d.id! }))
    })
    builder.addCase(fetchActiveDeliveries.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Fetch delivery by ID
    builder.addCase(fetchDeliveryById.fulfilled, (state, action) => {
      state.currentDelivery = { ...action.payload, id: action.payload.id! }
    })

    // Create delivery
    builder.addCase(createDelivery.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(createDelivery.fulfilled, (state, action) => {
      state.loading = false
      state.items.push({ ...action.payload, id: action.payload.id! })
    })
    builder.addCase(createDelivery.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Update delivery
    builder.addCase(updateDelivery.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(updateDelivery.fulfilled, (state, action) => {
      state.loading = false
      const index = state.items.findIndex((d) => d.id === action.payload.id)
      if (index !== -1) {
        state.items[index] = { ...action.payload, id: action.payload.id! }
      }
    })
    builder.addCase(updateDelivery.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Delete delivery
    builder.addCase(deleteDelivery.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(deleteDelivery.fulfilled, (state, action) => {
      state.loading = false
      state.items = state.items.filter((d) => d.id !== action.payload)
    })
    builder.addCase(deleteDelivery.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Toggle delivery status
    builder.addCase(toggleDeliveryStatus.fulfilled, (state, action) => {
      const index = state.items.findIndex((d) => d.id === action.payload.id)
      if (index !== -1) {
        state.items[index] = { ...action.payload, id: action.payload.id! }
      }
    })

    // Search deliveries
    builder.addCase(searchDeliveries.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(searchDeliveries.fulfilled, (state, action) => {
      state.loading = false
      state.items = action.payload.map(d => ({ ...d, id: d.id! }))
    })
    builder.addCase(searchDeliveries.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })
  },
})

export const { setCurrentDelivery, clearError } = deliveriesSlice.actions
export default deliveriesSlice.reducer
