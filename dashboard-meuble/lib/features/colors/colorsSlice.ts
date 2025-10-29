import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit"
import * as colorsApi from "@/lib/api/colors"

export interface ProductColor {
  id: number
  name: string
  hex: string
  product?: {
    id: number
    name?: string
  }
}

export interface ProductColorCreate {
  name: string
  hex: string
  product: {
    id: number
  }
}

interface ColorsState {
  items: ProductColor[]
  loading: boolean
  error: string | null
  currentColor: ProductColor | null
}

const initialState: ColorsState = {
  items: [],
  loading: false,
  error: null,
  currentColor: null,
}

// Async Thunks
export const fetchProductColors = createAsyncThunk(
  'colors/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const colors = await colorsApi.getAllProductColors()
      return colors
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch product colors')
    }
  }
)

export const fetchProductColorById = createAsyncThunk(
  'colors/fetchById',
  async (id: number, { rejectWithValue }) => {
    try {
      const color = await colorsApi.getProductColorById(id)
      return color
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch product color')
    }
  }
)

export const fetchColorsByProductId = createAsyncThunk(
  'colors/fetchByProductId',
  async (productId: number, { rejectWithValue }) => {
    try {
      const colors = await colorsApi.getColorsByProductId(productId)
      return colors
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch colors for product')
    }
  }
)

export const createProductColor = createAsyncThunk(
  'colors/create',
  async (color: ProductColorCreate, { rejectWithValue }) => {
    try {
      const newColor = await colorsApi.createProductColor(color)
      return newColor
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create product color')
    }
  }
)

export const updateProductColor = createAsyncThunk(
  'colors/update',
  async ({ id, color }: { id: number; color: Partial<ProductColorCreate> }, { rejectWithValue }) => {
    try {
      const updatedColor = await colorsApi.updateProductColor(id, color)
      return updatedColor
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update product color')
    }
  }
)

export const deleteProductColor = createAsyncThunk(
  'colors/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      await colorsApi.deleteProductColor(id)
      return id
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to delete product color')
    }
  }
)

export const deleteColorsByProductId = createAsyncThunk(
  'colors/deleteByProductId',
  async (productId: number, { rejectWithValue }) => {
    try {
      await colorsApi.deleteColorsByProductId(productId)
      return productId
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to delete colors')
    }
  }
)

const colorsSlice = createSlice({
  name: "colors",
  initialState,
  reducers: {
    setCurrentColor: (state, action: PayloadAction<ProductColor | null>) => {
      state.currentColor = action.payload
    },
    clearError: (state) => {
      state.error = null
    },
    clearColors: (state) => {
      state.items = []
    },
  },
  extraReducers: (builder) => {
    // Fetch all colors
    builder.addCase(fetchProductColors.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(fetchProductColors.fulfilled, (state, action) => {
      state.loading = false
      state.items = action.payload
    })
    builder.addCase(fetchProductColors.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Fetch color by ID
    builder.addCase(fetchProductColorById.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(fetchProductColorById.fulfilled, (state, action) => {
      state.loading = false
      state.currentColor = action.payload
    })
    builder.addCase(fetchProductColorById.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Fetch colors by product ID
    builder.addCase(fetchColorsByProductId.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(fetchColorsByProductId.fulfilled, (state, action) => {
      state.loading = false
      state.items = action.payload
    })
    builder.addCase(fetchColorsByProductId.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Create color
    builder.addCase(createProductColor.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(createProductColor.fulfilled, (state, action) => {
      state.loading = false
      state.items.push(action.payload)
    })
    builder.addCase(createProductColor.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Update color
    builder.addCase(updateProductColor.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(updateProductColor.fulfilled, (state, action) => {
      state.loading = false
      const index = state.items.findIndex((c) => c.id === action.payload.id)
      if (index !== -1) {
        state.items[index] = action.payload
      }
    })
    builder.addCase(updateProductColor.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Delete color
    builder.addCase(deleteProductColor.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(deleteProductColor.fulfilled, (state, action) => {
      state.loading = false
      state.items = state.items.filter((c) => c.id !== action.payload)
    })
    builder.addCase(deleteProductColor.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Delete colors by product ID
    builder.addCase(deleteColorsByProductId.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(deleteColorsByProductId.fulfilled, (state, action) => {
      state.loading = false
      state.items = state.items.filter((c) => c.product?.id !== action.payload)
    })
    builder.addCase(deleteColorsByProductId.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })
  },
})

export const { setCurrentColor, clearError, clearColors } = colorsSlice.actions
export default colorsSlice.reducer

