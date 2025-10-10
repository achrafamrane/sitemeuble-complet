import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"

export interface Category {
  id: string
  name: string
  description: string
  image: string
  icon: string
  productCount: number
  slug: string
  active: boolean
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
    
    const startTime = Date.now();
    const response = await fetch(`${API_BASE_URL}/categories/active`);
    const endTime = Date.now();
    
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Response error text:', errorText);
      throw new Error(`Failed to fetch categories: ${response.status} ${response.statusText} - ${errorText}`);
    }
    
    const data = await response.json();
    
    if (!Array.isArray(data)) {
      throw new Error('Response is not an array');
    }
    
    // Convert backend data to frontend format
    const categories: Category[] = data.map((item: any, index: number) => {
      return {
        id: item?.id?.toString() || 'unknown',
        name: item.name,
        description: item.description,
        image: item.image,
        icon: item.icon,
        productCount: item.productCount,
        slug: item.slug,
        active: item.active !== undefined ? item.active : true, // Default to true if not provided
      };
    });
    
    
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
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to fetch categories";
      })
  },
})

export default categoriesSlice.reducer
