import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"

export interface Pack {
  id: string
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
}

interface PacksState {
  items: Pack[]
  loading: boolean
  error: string | null
}

const initialState: PacksState = {
  items: [],
  loading: false,
  error: null,
}

// Removed mock data - only fetch from backend

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8089/api"

export const fetchPacks = createAsyncThunk("packs/fetchPacks", async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/packs`)
    
    if (!response.ok) {
      throw new Error(`Failed to fetch packs: ${response.status} ${response.statusText}`)
    }
    
    const data = await response.json()
    
    // Debug logging for API response
    console.log('Packs API Response - First pack delivery company:', data[0]?.deliveryCompany)
    console.log('Packs API Response - Sample pack data:', data[0])
    
    if (!Array.isArray(data)) {
      throw new Error('Response is not an array')
    }
    
    // Convert backend data to frontend format
    const frontendPacks: Pack[] = data.map((item: any, index: number) => {
      // Debug logging for mapping
      if (index === 0) {
        console.log('Frontend Mapping - Raw item delivery company:', item.deliveryCompany)
        console.log('Frontend Mapping - Mapped delivery company:', item.deliveryCompany || undefined)
      }
      
      return {
        id: item?.id?.toString() || 'unknown',
        name: item.name || 'Unknown Pack',
        description: item.description || '',
        image: item.image || '',
        products: Array.isArray(item.products) ? item.products.map((p: any) => p.toString()) : [],
        originalPrice: typeof item.originalPrice === 'number' && item.originalPrice >= 0 ? item.originalPrice : 0,
        packPrice: typeof item.packPrice === 'number' && item.packPrice >= 0 ? item.packPrice : 0,
        savings: typeof item.savings === 'number' && item.savings >= 0 ? item.savings : 0,
        features: Array.isArray(item.features) ? item.features : [],
        category: item.category || 'Uncategorized',
        isAvailable: Boolean(item.isAvailable),
        validUntil: item.validUntil || undefined,
        deliveryCompany: item.deliveryCompany || undefined,
      }
    })
    
    return frontendPacks
  } catch (error) {
    console.error('Error fetching packs:', error)
    // No fallback - only fetch from backend
    throw error
  }
})

const packsSlice = createSlice({
  name: "packs",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPacks.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchPacks.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
      })
      .addCase(fetchPacks.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || "Failed to fetch packs"
      })
  },
})

export default packsSlice.reducer
