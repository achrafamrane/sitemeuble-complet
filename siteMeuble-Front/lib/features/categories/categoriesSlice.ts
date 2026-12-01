import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit"
import * as categoriesApi from "@/lib/api/categories"

export interface Category {
  id: number
  name: string
  description: string
  image: string
  icon?: string
  slug: string
  active: boolean
  productCount?: number
  createdAt?: string
}

interface CategoriesState {
  items: Category[]
  loading: boolean
  error: string | null
  currentCategory: Category | null
}

const initialState: CategoriesState = {
  items: [],
  loading: false,
  error: null,
  currentCategory: null,
}

// Async Thunks
export const fetchCategories = createAsyncThunk(
  'categories/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const categories = await categoriesApi.getAllCategories()
      return categories
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch categories')
    }
  }
)

export const fetchActiveCategories = createAsyncThunk(
  'categories/fetchActive',
  async (_, { rejectWithValue }) => {
    try {
      const categories = await categoriesApi.getActiveCategories()
      return categories
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch active categories')
    }
  }
)

export const createCategory = createAsyncThunk(
  'categories/create',
  async (category: Omit<Category, 'id' | 'productCount' | 'createdAt'>, { rejectWithValue }) => {
    try {
      const newCategory = await categoriesApi.createCategory(category)
      return newCategory
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create category')
    }
  }
)

export const updateCategory = createAsyncThunk(
  'categories/update',
  async ({ id, category }: { id: number; category: Omit<Category, 'id' | 'productCount' | 'createdAt'> }, { rejectWithValue }) => {
    try {
      const updatedCategory = await categoriesApi.updateCategory(id, category)
      return updatedCategory
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update category')
    }
  }
)

export const deleteCategory = createAsyncThunk(
  'categories/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      await categoriesApi.deleteCategory(id)
      return id
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to delete category')
    }
  }
)

export const toggleCategoryStatus = createAsyncThunk(
  'categories/toggleStatus',
  async (id: number, { rejectWithValue }) => {
    try {
      const updatedCategory = await categoriesApi.toggleCategoryStatus(id)
      return updatedCategory
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to toggle category status')
    }
  }
)

export const searchCategories = createAsyncThunk(
  'categories/search',
  async (query: string, { rejectWithValue }) => {
    try {
      const categories = await categoriesApi.searchCategories(query)
      return categories
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to search categories')
    }
  }
)

export const recalculateProductCounts = createAsyncThunk(
  'categories/recalculateProductCounts',
  async (_, { rejectWithValue, dispatch }) => {
    try {
      const result = await categoriesApi.recalculateProductCounts()
      // After recalculating, fetch the updated categories
      await dispatch(fetchCategories())
      return result
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to recalculate product counts')
    }
  }
)

const categoriesSlice = createSlice({
  name: "categories",
  initialState,
  reducers: {
    setCurrentCategory: (state, action: PayloadAction<Category | null>) => {
      state.currentCategory = action.payload
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    // Fetch all categories
    builder.addCase(fetchCategories.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(fetchCategories.fulfilled, (state, action) => {
      state.loading = false
      state.items = action.payload
    })
    builder.addCase(fetchCategories.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Fetch active categories
    builder.addCase(fetchActiveCategories.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(fetchActiveCategories.fulfilled, (state, action) => {
      state.loading = false
      state.items = action.payload
    })
    builder.addCase(fetchActiveCategories.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Create category
    builder.addCase(createCategory.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(createCategory.fulfilled, (state, action) => {
      state.loading = false
      state.items.push(action.payload)
    })
    builder.addCase(createCategory.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Update category
    builder.addCase(updateCategory.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(updateCategory.fulfilled, (state, action) => {
      state.loading = false
      const index = state.items.findIndex((c) => c.id === action.payload.id)
      if (index !== -1) {
        state.items[index] = action.payload
      }
    })
    builder.addCase(updateCategory.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Delete category
    builder.addCase(deleteCategory.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(deleteCategory.fulfilled, (state, action) => {
      state.loading = false
      state.items = state.items.filter((c) => c.id !== action.payload)
    })
    builder.addCase(deleteCategory.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Toggle category status
    builder.addCase(toggleCategoryStatus.fulfilled, (state, action) => {
      const index = state.items.findIndex((c) => c.id === action.payload.id)
      if (index !== -1) {
        state.items[index] = action.payload
      }
    })

    // Search categories
    builder.addCase(searchCategories.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(searchCategories.fulfilled, (state, action) => {
      state.loading = false
      state.items = action.payload
    })
    builder.addCase(searchCategories.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Recalculate product counts
    builder.addCase(recalculateProductCounts.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(recalculateProductCounts.fulfilled, (state) => {
      state.loading = false
    })
    builder.addCase(recalculateProductCounts.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })
  },
})

export const { setCurrentCategory, clearError } = categoriesSlice.actions
export default categoriesSlice.reducer
