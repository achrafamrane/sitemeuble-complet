import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"

export interface Promotion {
  id: string
  title: string
  description: string
  image: string
  type: "PERCENTAGE" | "FIXED" | "SHIPPING"
  discount: number
  code?: string
  validUntil: string
  validFrom: string
  isActive: boolean
  minOrderAmount?: number
  scope: "ALL_PRODUCTS" | "SPECIFIC_CATEGORIES" | "ALL_PACKS" | "SPECIFIC_PRODUCTS"
  applicableCategories?: Array<{
    id: number
    name: string
    slug: string
  }>
  applicableProducts?: Array<{
    id: number
    name: string
    price: number
  }>
}

interface PromotionsState {
  items: Promotion[]
  loading: boolean
  error: string | null
}

const initialState: PromotionsState = {
  items: [],
  loading: false,
  error: null,
}

// API Base URL
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

export const fetchPromotions = createAsyncThunk("promotions/fetchPromotions", async (_, { rejectWithValue }) => {
  try {
    console.log('🔄 Fetching promotions from API...');
    const startTime = Date.now();
    const response = await fetch(`${API_BASE_URL}/promotions/active`);
    const endTime = Date.now();
    
    console.log(`⏱️ API call took ${endTime - startTime}ms`);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Response error text:', errorText);
      throw new Error(`Failed to fetch promotions: ${response.status} ${response.statusText} - ${errorText}`);
    }
    
    const data = await response.json();
    
    if (!Array.isArray(data)) {
      throw new Error('Response is not an array');
    }
    
    // Convert backend data to frontend format
    const promotions: Promotion[] = data.map((item: any) => {
      return {
        id: item?.id?.toString() || 'unknown',
        title: item.title,
        description: item.description,
        image: item.image,
        type: item.type,
        discount: item.discount,
        code: item.code,
        validUntil: item.validUntil,
        validFrom: item.validFrom,
        isActive: item.isActive,
        minOrderAmount: item.minOrderAmount,
        scope: item.scope,
        applicableCategories: item.applicableCategories || [],
        applicableProducts: item.applicableProducts || [],
      };
    });
    
    console.log(`✅ Successfully fetched ${promotions.length} promotions`);
    return promotions;
  } catch (error) {
    console.error('💥 Error fetching promotions:', error);
    console.error('💥 Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    return rejectWithValue(error instanceof Error ? error.message : 'Unknown error');
  }
})

// New scope-based API calls
export const fetchPromotionsByScope = createAsyncThunk(
  "promotions/fetchPromotionsByScope", 
  async (scope: string, { rejectWithValue }) => {
    try {
      console.log(`🔄 Fetching promotions for scope: ${scope}`);
      const response = await fetch(`${API_BASE_URL}/promotions/scope/${scope}`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch promotions for scope ${scope}: ${response.status}`);
      }
      
      const data = await response.json();
      return data.map((item: any) => ({
        id: item?.id?.toString() || 'unknown',
        title: item.title,
        description: item.description,
        image: item.image,
        type: item.type,
        discount: item.discount,
        code: item.code,
        validUntil: item.validUntil,
        validFrom: item.validFrom,
        isActive: item.isActive,
        minOrderAmount: item.minOrderAmount,
        scope: item.scope,
        applicableCategories: item.applicableCategories || [],
        applicableProducts: item.applicableProducts || [],
      }));
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Unknown error');
    }
  }
)

export const fetchPromotionsForCategory = createAsyncThunk(
  "promotions/fetchPromotionsForCategory", 
  async (categoryId: string, { rejectWithValue }) => {
    try {
      console.log(`🔄 Fetching promotions for category: ${categoryId}`);
      const response = await fetch(`${API_BASE_URL}/promotions/category/${categoryId}`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch promotions for category ${categoryId}: ${response.status}`);
      }
      
      const data = await response.json();
      return data.map((item: any) => ({
        id: item?.id?.toString() || 'unknown',
        title: item.title,
        description: item.description,
        image: item.image,
        type: item.type,
        discount: item.discount,
        code: item.code,
        validUntil: item.validUntil,
        validFrom: item.validFrom,
        isActive: item.isActive,
        minOrderAmount: item.minOrderAmount,
        scope: item.scope,
        applicableCategories: item.applicableCategories || [],
        applicableProducts: item.applicableProducts || [],
      }));
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Unknown error');
    }
  }
)

export const fetchPromotionsForProduct = createAsyncThunk(
  "promotions/fetchPromotionsForProduct", 
  async (productId: string, { rejectWithValue }) => {
    try {
      console.log(`🔄 Fetching promotions for product: ${productId}`);
      const response = await fetch(`${API_BASE_URL}/promotions/product/${productId}`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch promotions for product ${productId}: ${response.status}`);
      }
      
      const data = await response.json();
      return data.map((item: any) => ({
        id: item?.id?.toString() || 'unknown',
        title: item.title,
        description: item.description,
        image: item.image,
        type: item.type,
        discount: item.discount,
        code: item.code,
        validUntil: item.validUntil,
        validFrom: item.validFrom,
        isActive: item.isActive,
        minOrderAmount: item.minOrderAmount,
        scope: item.scope,
        applicableCategories: item.applicableCategories || [],
        applicableProducts: item.applicableProducts || [],
      }));
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Unknown error');
    }
  }
)

export const fetchPromotionsForPacks = createAsyncThunk(
  "promotions/fetchPromotionsForPacks", 
  async (_, { rejectWithValue }) => {
    try {
      console.log('🔄 Fetching promotions for packs');
      const response = await fetch(`${API_BASE_URL}/promotions/packs`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch promotions for packs: ${response.status}`);
      }
      
      const data = await response.json();
      return data.map((item: any) => ({
        id: item?.id?.toString() || 'unknown',
        title: item.title,
        description: item.description,
        image: item.image,
        type: item.type,
        discount: item.discount,
        code: item.code,
        validUntil: item.validUntil,
        validFrom: item.validFrom,
        isActive: item.isActive,
        minOrderAmount: item.minOrderAmount,
        scope: item.scope,
        applicableCategories: item.applicableCategories || [],
        applicableProducts: item.applicableProducts || [],
      }));
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Unknown error');
    }
  }
)

const promotionsSlice = createSlice({
  name: "promotions",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Main fetch promotions
      .addCase(fetchPromotions.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchPromotions.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
      })
      .addCase(fetchPromotions.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || "Failed to fetch promotions"
      })
      // Scope-based promotions
      .addCase(fetchPromotionsByScope.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchPromotionsByScope.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
      })
      .addCase(fetchPromotionsByScope.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || "Failed to fetch promotions by scope"
      })
      // Category promotions
      .addCase(fetchPromotionsForCategory.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchPromotionsForCategory.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
      })
      .addCase(fetchPromotionsForCategory.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || "Failed to fetch promotions for category"
      })
      // Product promotions
      .addCase(fetchPromotionsForProduct.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchPromotionsForProduct.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
      })
      .addCase(fetchPromotionsForProduct.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || "Failed to fetch promotions for product"
      })
      // Pack promotions
      .addCase(fetchPromotionsForPacks.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchPromotionsForPacks.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
      })
      .addCase(fetchPromotionsForPacks.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || "Failed to fetch promotions for packs"
      })
  },
})

export default promotionsSlice.reducer
