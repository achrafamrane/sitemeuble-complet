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
  isAvailable: boolean
  validUntil?: string
  deliveryCompany?: string
  // Promotion fields
  hasPromotion?: boolean
  promotionType?: string
  promotionDiscount?: number
  promotionAmount?: number
  promotionalPrice?: number
  // Ad Pixel fields
  facebookPixelId?: string
  tiktokPixelId?: string
}

interface PacksState {
  items: Pack[]
  loading: boolean
  error: string | null
  hasMore: boolean
  currentPage: number
  totalPages: number
  totalItems: number
}

const initialState: PacksState = {
  items: [],
  loading: false,
  error: null,
  hasMore: true,
  currentPage: 0,
  totalPages: 0,
  totalItems: 0,
}

// Removed mock data - only fetch from backend

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8089/api"

// Async thunk for fetching packs by promotion ID
export const fetchPacksByPromotionId = createAsyncThunk(
  "packs/fetchPacksByPromotionId",
  async (promotionId: string, { rejectWithValue }) => {
    try {
      console.log('Fetching packs for promotion ID:', promotionId)
      const response = await fetch(`${API_BASE_URL}/packs/promotion/${promotionId}`);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Failed to fetch packs by promotion:', response.status, response.statusText, errorText)
        throw new Error(`Failed to fetch packs by promotion: ${response.status} ${response.statusText} - ${errorText}`);
      }
      
      const data = await response.json();
      console.log('Packs by promotion response:', data)
      
      if (!Array.isArray(data)) {
        throw new Error('Response is not an array');
      }
      
      // Convert backend data to frontend format
      const frontendPacks: Pack[] = data.map((item: any) => {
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
          isAvailable: Boolean(item.isAvailable),
          validUntil: item.validUntil || undefined,
          deliveryCompany: item.deliveryCompany || undefined,
          // Promotion fields
          hasPromotion: item.hasPromotion || false,
          promotionType: item.promotionType || undefined,
          promotionDiscount: typeof item.promotionDiscount === 'number' ? item.promotionDiscount : undefined,
          promotionAmount: typeof item.promotionAmount === 'number' ? item.promotionAmount : undefined,
          promotionalPrice: typeof item.promotionalPrice === 'number' ? item.promotionalPrice : undefined,
        }
      })
      
      console.log('Processed packs by promotion:', frontendPacks.length, 'packs')
      return frontendPacks;
    } catch (error) {
      console.error('💥 Error fetching packs by promotion:', error);
      return rejectWithValue(error instanceof Error ? error.message : 'Unknown error');
    }
  }
);

export const fetchPacks = createAsyncThunk(
  "packs/fetchPacks", 
  async ({ page = 0, size = 10, reset = false }: { page?: number; size?: number; reset?: boolean } = {}) => {
    try {
      const response = await fetch(`${API_BASE_URL}/packs/page?page=${page}&size=${size}`)
      
      if (!response.ok) {
        throw new Error(`Failed to fetch packs: ${response.status} ${response.statusText}`)
      }
      
      const data = await response.json()
      
      // Handle both paginated and non-paginated responses
      const items = data.content || data
      const frontendPacks: Pack[] = (Array.isArray(items) ? items : []).map((item: any) => {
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
          isAvailable: Boolean(item.isAvailable),
          validUntil: item.validUntil || undefined,
          deliveryCompany: item.deliveryCompany || undefined,
          // Promotion fields
          hasPromotion: item.hasPromotion || false,
          promotionType: item.promotionType || undefined,
          promotionDiscount: typeof item.promotionDiscount === 'number' ? item.promotionDiscount : undefined,
          promotionAmount: typeof item.promotionAmount === 'number' ? item.promotionAmount : undefined,
          promotionalPrice: typeof item.promotionalPrice === 'number' ? item.promotionalPrice : undefined,
        }
      })
      
      const paginationInfo = {
        hasMore: data.last !== undefined ? !data.last : (data.content ? false : true),
        currentPage: data.number !== undefined ? data.number : page,
        totalPages: data.totalPages || 1,
        totalItems: data.totalElements || frontendPacks.length,
        reset
      }
      
      return { packs: frontendPacks, paginationInfo }
    } catch (error) {
      console.error('Error fetching packs:', error)
      throw error
    }
  }
)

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
        const { packs, paginationInfo } = action.payload
        
        const mergedItems = paginationInfo.reset
          ? packs
          : [...state.items, ...packs]

        // Deduplicate by id to avoid repeated packs across pages
        const uniqueById = new Map<string, typeof mergedItems[number]>()
        for (const pack of mergedItems) {
          if (pack && pack.id) uniqueById.set(pack.id, pack)
        }
        state.items = Array.from(uniqueById.values())
        
        state.hasMore = paginationInfo.hasMore
        state.currentPage = paginationInfo.currentPage
        state.totalPages = paginationInfo.totalPages
        state.totalItems = paginationInfo.totalItems
      })
      .addCase(fetchPacks.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || "Failed to fetch packs"
      })
      .addCase(fetchPacksByPromotionId.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchPacksByPromotionId.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
        state.currentPage = 0
        state.totalPages = 1
        state.totalItems = action.payload.length
        state.hasMore = false
      })
      .addCase(fetchPacksByPromotionId.rejected, (state, action) => {
        state.loading = false
        state.error = (action.payload as string) || "Failed to fetch packs by promotion"
      })
  },
})

export default packsSlice.reducer
