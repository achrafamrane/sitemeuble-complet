import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit"
import * as deliveryPricesApi from "@/lib/api/delivery-prices"

export interface DeliveryPrice {
  id?: number
  productId?: number
  productName?: string
  packId?: number
  packName?: string
  wilayaId?: number
  wilayaName?: string
  wilayaCode?: string
  region?: string
  price: number
  active: boolean
  estimationMinDays?: number
  estimationMaxDays?: number
}

interface DeliveryPricesState {
  items: DeliveryPrice[]
  loading: boolean
  error: string | null
  totalElements: number
  totalPages: number
  currentPage: number
  pageSize: number
}

const initialState: DeliveryPricesState = {
  items: [],
  loading: false,
  error: null,
  totalElements: 0,
  totalPages: 0,
  currentPage: 0,
  pageSize: 10,
}

// Async Thunks
export const fetchAllActiveDeliveryPrices = createAsyncThunk(
  'deliveryPrices/fetchAllActive',
  async (params: { page?: number; size?: number; sortBy?: string; sortDir?: string } = {}, { rejectWithValue }) => {
    try {
      const { page = 0, size = 10, sortBy = 'id', sortDir = 'desc' } = params
      const response = await deliveryPricesApi.getAllActiveDeliveryPrices(page, size, sortBy, sortDir)
      return response
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch delivery prices')
    }
  }
)

export const fetchDeliveryPricesForProduct = createAsyncThunk(
  'deliveryPrices/fetchForProduct',
  async (productId: number, { rejectWithValue }) => {
    try {
      const prices = await deliveryPricesApi.getDeliveryPricesForProduct(productId)
      return prices
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch delivery prices for product')
    }
  }
)

export const fetchDeliveryPricesForPack = createAsyncThunk(
  'deliveryPrices/fetchForPack',
  async (packId: number, { rejectWithValue }) => {
    try {
      const prices = await deliveryPricesApi.getDeliveryPricesForPack(packId)
      return prices
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch delivery prices for pack')
    }
  }
)

export const fetchDeliveryPricesForWilaya = createAsyncThunk(
  'deliveryPrices/fetchForWilaya',
  async (wilayaId: number, { rejectWithValue }) => {
    try {
      const prices = await deliveryPricesApi.getDeliveryPricesForWilaya(wilayaId)
      return prices
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch delivery prices for wilaya')
    }
  }
)

export const fetchDeliveryPricesForRegion = createAsyncThunk(
  'deliveryPrices/fetchForRegion',
  async (region: string, { rejectWithValue }) => {
    try {
      const prices = await deliveryPricesApi.getDeliveryPricesForRegion(region)
      return prices
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch delivery prices for region')
    }
  }
)

export const createDeliveryPriceForProductAndWilaya = createAsyncThunk(
  'deliveryPrices/createForProductAndWilaya',
  async ({ productId, wilayaId, price, estimationMinDays, estimationMaxDays }: { productId: number; wilayaId: number; price: number; estimationMinDays?: number; estimationMaxDays?: number }, { rejectWithValue }) => {
    try {
      const newPrice = await deliveryPricesApi.createDeliveryPriceForProductAndWilaya(productId, wilayaId, price, estimationMinDays, estimationMaxDays)
      return newPrice
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create delivery price')
    }
  }
)

export const createDeliveryPriceForProductAndRegion = createAsyncThunk(
  'deliveryPrices/createForProductAndRegion',
  async ({ productId, region, price, estimationMinDays, estimationMaxDays }: { productId: number; region: string; price: number; estimationMinDays?: number; estimationMaxDays?: number }, { rejectWithValue }) => {
    try {
      const newPrice = await deliveryPricesApi.createDeliveryPriceForProductAndRegion(productId, region, price, estimationMinDays, estimationMaxDays)
      return newPrice
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create delivery price')
    }
  }
)

export const createDeliveryPriceForPackAndWilaya = createAsyncThunk(
  'deliveryPrices/createForPackAndWilaya',
  async ({ packId, wilayaId, price, estimationMinDays, estimationMaxDays }: { packId: number; wilayaId: number; price: number; estimationMinDays?: number; estimationMaxDays?: number }, { rejectWithValue }) => {
    try {
      const newPrice = await deliveryPricesApi.createDeliveryPriceForPackAndWilaya(packId, wilayaId, price, estimationMinDays, estimationMaxDays)
      return newPrice
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create delivery price')
    }
  }
)

export const createDeliveryPriceForPackAndRegion = createAsyncThunk(
  'deliveryPrices/createForPackAndRegion',
  async ({ packId, region, price, estimationMinDays, estimationMaxDays }: { packId: number; region: string; price: number; estimationMinDays?: number; estimationMaxDays?: number }, { rejectWithValue }) => {
    try {
      const newPrice = await deliveryPricesApi.createDeliveryPriceForPackAndRegion(packId, region, price, estimationMinDays, estimationMaxDays)
      return newPrice
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create delivery price')
    }
  }
)

export const updateDeliveryPrice = createAsyncThunk(
  'deliveryPrices/update',
  async ({ id, price, estimationMinDays, estimationMaxDays }: { id: number; price: number; estimationMinDays?: number; estimationMaxDays?: number }, { rejectWithValue }) => {
    try {
      const updatedPrice = await deliveryPricesApi.updateDeliveryPrice(id, price, estimationMinDays, estimationMaxDays)
      return updatedPrice
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update delivery price')
    }
  }
)

export const deleteDeliveryPrice = createAsyncThunk(
  'deliveryPrices/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      await deliveryPricesApi.deleteDeliveryPrice(id)
      return id
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to delete delivery price')
    }
  }
)

export const copyDeliveryPricesFromProductToProduct = createAsyncThunk(
  'deliveryPrices/copyProductToProduct',
  async ({ sourceProductId, targetProductId }: { sourceProductId: number; targetProductId: number }, { rejectWithValue }) => {
    try {
      const response = await deliveryPricesApi.copyDeliveryPricesFromProductToProduct(sourceProductId, targetProductId)
      return response
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to copy delivery prices from product to product')
    }
  }
)

export const copyDeliveryPricesFromPackToPack = createAsyncThunk(
  'deliveryPrices/copyPackToPack',
  async ({ sourcePackId, targetPackId }: { sourcePackId: number; targetPackId: number }, { rejectWithValue }) => {
    try {
      const response = await deliveryPricesApi.copyDeliveryPricesFromPackToPack(sourcePackId, targetPackId)
      return response
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to copy delivery prices from pack to pack')
    }
  }
)

export const copyDeliveryPricesFromProductToPack = createAsyncThunk(
  'deliveryPrices/copyProductToPack',
  async ({ sourceProductId, targetPackId }: { sourceProductId: number; targetPackId: number }, { rejectWithValue }) => {
    try {
      const response = await deliveryPricesApi.copyDeliveryPricesFromProductToPack(sourceProductId, targetPackId)
      return response
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to copy delivery prices from product to pack')
    }
  }
)

export const copyDeliveryPricesFromPackToProduct = createAsyncThunk(
  'deliveryPrices/copyPackToProduct',
  async ({ sourcePackId, targetProductId }: { sourcePackId: number; targetProductId: number }, { rejectWithValue }) => {
    try {
      const response = await deliveryPricesApi.copyDeliveryPricesFromPackToProduct(sourcePackId, targetProductId)
      return response
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to copy delivery prices from pack to product')
    }
  }
)

export const activateDeliveryPrice = createAsyncThunk(
  'deliveryPrices/activate',
  async (id: number, { rejectWithValue }) => {
    try {
      await deliveryPricesApi.activateDeliveryPrice(id)
      return id
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to activate delivery price')
    }
  }
)

export const deactivateDeliveryPrice = createAsyncThunk(
  'deliveryPrices/deactivate',
  async (id: number, { rejectWithValue }) => {
    try {
      await deliveryPricesApi.deactivateDeliveryPrice(id)
      return id
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to deactivate delivery price')
    }
  }
)

// Slice
const deliveryPricesSlice = createSlice({
  name: 'deliveryPrices',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all active delivery prices
      .addCase(fetchAllActiveDeliveryPrices.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchAllActiveDeliveryPrices.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload.content
        state.totalElements = action.payload.totalElements
        state.totalPages = action.payload.totalPages
        state.currentPage = action.payload.number
        state.pageSize = action.payload.size
      })
      .addCase(fetchAllActiveDeliveryPrices.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      
      // Fetch delivery prices for product
      .addCase(fetchDeliveryPricesForProduct.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchDeliveryPricesForProduct.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
      })
      .addCase(fetchDeliveryPricesForProduct.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      
      // Fetch delivery prices for pack
      .addCase(fetchDeliveryPricesForPack.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchDeliveryPricesForPack.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
      })
      .addCase(fetchDeliveryPricesForPack.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      
      // Fetch delivery prices for wilaya
      .addCase(fetchDeliveryPricesForWilaya.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchDeliveryPricesForWilaya.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
      })
      .addCase(fetchDeliveryPricesForWilaya.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      
      // Fetch delivery prices for region
      .addCase(fetchDeliveryPricesForRegion.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchDeliveryPricesForRegion.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
      })
      .addCase(fetchDeliveryPricesForRegion.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      
      // Create delivery price for product and wilaya
      .addCase(createDeliveryPriceForProductAndWilaya.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(createDeliveryPriceForProductAndWilaya.fulfilled, (state, action) => {
        state.loading = false
        state.items.push(action.payload)
      })
      .addCase(createDeliveryPriceForProductAndWilaya.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      
      // Create delivery price for product and region
      .addCase(createDeliveryPriceForProductAndRegion.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(createDeliveryPriceForProductAndRegion.fulfilled, (state, action) => {
        state.loading = false
        state.items.push(action.payload)
      })
      .addCase(createDeliveryPriceForProductAndRegion.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      
      // Create delivery price for pack and wilaya
      .addCase(createDeliveryPriceForPackAndWilaya.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(createDeliveryPriceForPackAndWilaya.fulfilled, (state, action) => {
        state.loading = false
        state.items.push(action.payload)
      })
      .addCase(createDeliveryPriceForPackAndWilaya.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      
      // Create delivery price for pack and region
      .addCase(createDeliveryPriceForPackAndRegion.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(createDeliveryPriceForPackAndRegion.fulfilled, (state, action) => {
        state.loading = false
        state.items.push(action.payload)
      })
      .addCase(createDeliveryPriceForPackAndRegion.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      
      // Update delivery price
      .addCase(updateDeliveryPrice.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(updateDeliveryPrice.fulfilled, (state, action) => {
        state.loading = false
        const index = state.items.findIndex(item => item.id === action.payload.id)
        if (index !== -1) {
          state.items[index] = action.payload
        }
      })
      .addCase(updateDeliveryPrice.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      
      // Delete delivery price
      .addCase(deleteDeliveryPrice.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(deleteDeliveryPrice.fulfilled, (state, action) => {
        state.loading = false
        state.items = state.items.filter(item => item.id !== action.payload)
      })
      .addCase(deleteDeliveryPrice.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      
      // Copy delivery prices from product to product
      .addCase(copyDeliveryPricesFromProductToProduct.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(copyDeliveryPricesFromProductToProduct.fulfilled, (state, action) => {
        state.loading = false
      })
      .addCase(copyDeliveryPricesFromProductToProduct.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      
      // Copy delivery prices from pack to pack
      .addCase(copyDeliveryPricesFromPackToPack.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(copyDeliveryPricesFromPackToPack.fulfilled, (state, action) => {
        state.loading = false
      })
      .addCase(copyDeliveryPricesFromPackToPack.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      
      // Copy delivery prices from product to pack
      .addCase(copyDeliveryPricesFromProductToPack.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(copyDeliveryPricesFromProductToPack.fulfilled, (state, action) => {
        state.loading = false
      })
      .addCase(copyDeliveryPricesFromProductToPack.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      
      // Copy delivery prices from pack to product
      .addCase(copyDeliveryPricesFromPackToProduct.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(copyDeliveryPricesFromPackToProduct.fulfilled, (state, action) => {
        state.loading = false
      })
      .addCase(copyDeliveryPricesFromPackToProduct.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      
      // Activate delivery price
      .addCase(activateDeliveryPrice.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(activateDeliveryPrice.fulfilled, (state, action) => {
        state.loading = false
        const index = state.items.findIndex(item => item.id === action.payload)
        if (index !== -1) {
          state.items[index].active = true
        }
      })
      .addCase(activateDeliveryPrice.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      
      // Deactivate delivery price
      .addCase(deactivateDeliveryPrice.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(deactivateDeliveryPrice.fulfilled, (state, action) => {
        state.loading = false
        const index = state.items.findIndex(item => item.id === action.payload)
        if (index !== -1) {
          state.items[index].active = false
        }
      })
      .addCase(deactivateDeliveryPrice.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
  },
})

export const { clearError } = deliveryPricesSlice.actions
export default deliveryPricesSlice.reducer

