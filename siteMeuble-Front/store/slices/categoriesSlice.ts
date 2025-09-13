import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"

export interface Category {
  id: string
  name: string
  description: string
  image: string
  icon: string
  productCount: number
  slug: string
}

interface CategoriesState {
  items: Category[]
  loading: boolean
  error: string | null
}

const initialState: CategoriesState = {
  items: [],
  loading: false,
  error: null,
}

// API Base URL
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

export const fetchCategories = createAsyncThunk("categories/fetchCategories", async (_, { rejectWithValue }) => {
  try {
    console.log('🚀 Starting categories fetch...');
    console.log('📡 API URL:', `${API_BASE_URL}/categories`);
    console.log('🌐 Environment:', process.env.NODE_ENV);
    console.log('🔗 NEXT_PUBLIC_API_URL:', process.env.NEXT_PUBLIC_API_URL);
    
    const startTime = Date.now();
    const response = await fetch(`${API_BASE_URL}/categories`);
    const endTime = Date.now();
    
    console.log('⏱️ Request took:', endTime - startTime, 'ms');
    console.log('📊 Response status:', response.status);
    console.log('📋 Response headers:', Object.fromEntries(response.headers.entries()));
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Response error text:', errorText);
      throw new Error(`Failed to fetch categories: ${response.status} ${response.statusText} - ${errorText}`);
    }
    
    const data = await response.json();
    console.log('📦 Raw data received:', data);
    console.log('📊 Data type:', typeof data);
    console.log('📊 Data length:', Array.isArray(data) ? data.length : 'Not an array');
    
    if (!Array.isArray(data)) {
      throw new Error('Response is not an array');
    }
    
    // Convert backend data to frontend format
    const categories: Category[] = data.map((item: any, index: number) => {
      console.log(`🔄 Converting item ${index}:`, item);
      return {
        id: item?.id?.toString() || 'unknown',
        name: item.name,
        description: item.description,
        image: item.image,
        icon: item.icon,
        productCount: item.productCount,
        slug: item.slug,
      };
    });
    
    console.log('✅ Converted categories:', categories);
    console.log('🎉 Categories fetch completed successfully!');
    
    return categories;
  } catch (error) {
    console.error('💥 Error fetching categories:', error);
    console.error('💥 Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    return rejectWithValue(error instanceof Error ? error.message : 'Unknown error');
  }
})

const categoriesSlice = createSlice({
  name: "categories",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCategories: (state) => {
      state.items = [];
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.loading = false
        state.error = null
        state.items = action.payload
        console.log('Categories loaded successfully:', action.payload.length, 'categories');
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to fetch categories";
      })
  },
})

export default categoriesSlice.reducer
