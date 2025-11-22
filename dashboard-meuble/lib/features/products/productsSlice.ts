import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit"
import * as productsApi from "@/lib/api/products"

export interface Product {
  id: number
  name: string
  description: string
  category: string
  price: number
  discountPrice?: number
  originalPrice?: number
  stock?: number
  status?: "active" | "inactive" | "out_of_stock"
  images: string[]
  image?: string
  inStock: boolean
  featured?: boolean
  rating?: number
  reviewCount?: number
  active?: boolean
  specifications?: string
  features?: string[]
  dimensions?: string
  material?: string
  doorsDrawers?: string
  wardrobeType?: string
  additionalOptions?: string
  style?: string
  storage?: string
  idealUse?: string
  conditionPaiement?: string
  deliveryCompany?: string
  deliveryCompanyId?: number
  createdAt?: string
  availableColors?: Array<{ id?: number; name: string; hexCode: string }>
}

interface ProductsState {
  items: Product[]
  loading: boolean
  error: string | null
  currentProduct: Product | null
  totalPages: number
  totalElements: number
  currentPage: number
  pageSize: number
  statistics: {
    totalProducts: number
    activeProducts: number
    trendPercentage: number
    isPositive: boolean
  } | null
  topSelling: Array<{
    id: number
    name: string
    sales: number
  }> | null
}

const initialState: ProductsState = {
  items: [],
  loading: false,
  error: null,
  currentProduct: null,
  totalPages: 0,
  totalElements: 0,
  currentPage: 0,
  pageSize: 10,
  statistics: null,
  topSelling: null,
}

// Async Thunks
export const fetchProducts = createAsyncThunk(
  'products/fetchAll',
  async (params: { page?: number; size?: number; sortBy?: string; sortDir?: 'asc' | 'desc' } = {}, { rejectWithValue }) => {
    try {
      const response = await productsApi.getAllProducts(params)
      return response
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch products')
    }
  }
)

export const fetchActiveProducts = createAsyncThunk(
  'products/fetchActive',
  async (params: { page?: number; size?: number } = {}, { rejectWithValue }) => {
    try {
      const response = await productsApi.getActiveProducts(params)
      return response
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch active products')
    }
  }
)

export const fetchProductsStatistics = createAsyncThunk(
  'products/fetchStatistics',
  async (_, { rejectWithValue }) => {
    try {
      const statistics = await productsApi.getProductsStatistics()
      return statistics
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch products statistics')
    }
  }
)

export const fetchProductById = createAsyncThunk(
  'products/fetchById',
  async (id: number, { rejectWithValue }) => {
    try {
      const product = await productsApi.getProductById(id)
      return product
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch product')
    }
  }
)

export const createProduct = createAsyncThunk(
  'products/create',
  async (product: Partial<Product>, { rejectWithValue }) => {
    try {
      const newProduct = await productsApi.createProduct(product)
      return newProduct
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create product')
    }
  }
)

export const updateProduct = createAsyncThunk(
  'products/update',
  async ({ id, product }: { id: number; product: Partial<Product> }, { rejectWithValue }) => {
    try {
      const updatedProduct = await productsApi.updateProduct(id, product)
      return updatedProduct
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update product')
    }
  }
)

export const deleteProduct = createAsyncThunk(
  'products/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      // Ensure the product exists before attempting to delete
      await productsApi.getProductById(id);
      await productsApi.deleteProduct(id);
      return id;
    } catch (error: any) {
      console.error('Delete product error:', error);
      return rejectWithValue(error.message || 'Failed to delete product');
    }
  }
)

export const toggleProductStatus = createAsyncThunk(
  'products/toggleStatus',
  async (id: number, { rejectWithValue }) => {
    try {
      const updatedProduct = await productsApi.toggleProductStatus(id)
      return updatedProduct
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to toggle product status')
    }
  }
)

export const searchProducts = createAsyncThunk(
  'products/search',
  async (params: { search?: string; category?: string; page?: number; size?: number }, { rejectWithValue }) => {
    try {
      const response = await productsApi.searchProducts(params)
      return response
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to search products')
    }
  }
)

export const fetchFeaturedProducts = createAsyncThunk(
  'products/fetchFeatured',
  async (_, { rejectWithValue }) => {
    try {
      const products = await productsApi.getFeaturedProducts()
      return products
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch featured products')
    }
  }
)

export const fetchTopSellingProducts = createAsyncThunk(
  'products/fetchTopSelling',
  async (limit: number = 4, { rejectWithValue }) => {
    try {
      const products = await productsApi.getTopSellingProducts(limit)
      return products
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch top selling products')
    }
  }
)

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setCurrentProduct: (state, action: PayloadAction<Product | null>) => {
      state.currentProduct = action.payload
    },
    clearError: (state) => {
      state.error = null
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.currentPage = action.payload
    },
  },
  extraReducers: (builder) => {
    // Fetch products
    builder.addCase(fetchProducts.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(fetchProducts.fulfilled, (state, action) => {
      state.loading = false
      // Safely handle response - check if payload and content exist
      if (action.payload && action.payload.content && Array.isArray(action.payload.content)) {
        state.items = action.payload.content.map(p => ({
          ...p,
          id: p.id!,
          // Ensure images array is properly set
          images: p.images && p.images.length > 0 ? p.images : (p.image ? [p.image] : []),
          inStock: p.inStock !== undefined ? p.inStock : true,
        }))
        state.totalPages = action.payload.totalPages ?? 0
        state.totalElements = action.payload.totalElements ?? 0
        state.currentPage = action.payload.number ?? 0
        state.pageSize = action.payload.size ?? 10
      } else {
        // If response is malformed, set empty array and defaults
        state.items = []
        state.totalPages = 0
        state.totalElements = 0
        state.currentPage = 0
        state.pageSize = 10
      }
    })
    builder.addCase(fetchProducts.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Fetch active products
    builder.addCase(fetchActiveProducts.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(fetchActiveProducts.fulfilled, (state, action) => {
      state.loading = false
      // Safely handle response - check if payload and content exist
      if (action.payload && action.payload.content && Array.isArray(action.payload.content)) {
        state.items = action.payload.content.map(p => ({
          ...p,
          id: p.id!,
          // Ensure images array is properly set
          images: p.images && p.images.length > 0 ? p.images : (p.image ? [p.image] : []),
          inStock: p.inStock !== undefined ? p.inStock : true,
        }))
        state.totalPages = action.payload.totalPages ?? 0
        state.totalElements = action.payload.totalElements ?? 0
        state.currentPage = action.payload.number ?? 0
        state.pageSize = action.payload.size ?? 10
      } else {
        // If response is malformed, set empty array and defaults
        state.items = []
        state.totalPages = 0
        state.totalElements = 0
        state.currentPage = 0
        state.pageSize = 10
      }
    })
    builder.addCase(fetchActiveProducts.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Fetch products statistics
    builder.addCase(fetchProductsStatistics.fulfilled, (state, action) => {
      state.statistics = action.payload
    })
    
    // Fetch product by ID
    builder.addCase(fetchProductById.fulfilled, (state, action) => {
      state.currentProduct = {
        ...action.payload,
        id: action.payload.id!,
        // Ensure images array is properly set for single product view
        images: action.payload.images && action.payload.images.length > 0 ? action.payload.images : (action.payload.image ? [action.payload.image] : []),
        inStock: action.payload.inStock !== undefined ? action.payload.inStock : true,
      }
    })

    // Create product
    builder.addCase(createProduct.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(createProduct.fulfilled, (state, action) => {
      state.loading = false
      state.items.push({
        ...action.payload,
        id: action.payload.id!,
        // Ensure images array is properly set for newly created product
        images: action.payload.images && action.payload.images.length > 0 ? action.payload.images : (action.payload.image ? [action.payload.image] : []),
        inStock: action.payload.inStock !== undefined ? action.payload.inStock : true,
      })
    })
    builder.addCase(createProduct.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Update product
    builder.addCase(updateProduct.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(updateProduct.fulfilled, (state, action) => {
      state.loading = false
      const index = state.items.findIndex(item => item.id === action.payload.id)
      if (index !== -1) {
        state.items[index] = {
          ...action.payload,
          id: action.payload.id!,
          // Ensure images array is properly set for updated product
          images: action.payload.images && action.payload.images.length > 0 ? action.payload.images : (action.payload.image ? [action.payload.image] : []),
          inStock: action.payload.inStock !== undefined ? action.payload.inStock : true,
        }
      }
      
      // Also update currentProduct if it's the same product
      if (state.currentProduct && state.currentProduct.id === action.payload.id) {
        state.currentProduct = {
          ...action.payload,
          id: action.payload.id!,
          // Ensure images array is properly set for updated product
          images: action.payload.images && action.payload.images.length > 0 ? action.payload.images : (action.payload.image ? [action.payload.image] : []),
          inStock: action.payload.inStock !== undefined ? action.payload.inStock : true,
        }
      }
    })
    builder.addCase(updateProduct.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Delete product
    builder.addCase(deleteProduct.fulfilled, (state, action) => {
      state.items = state.items.filter(item => item.id !== action.payload)
      if (state.currentProduct && state.currentProduct.id === action.payload) {
        state.currentProduct = null
      }
    })

    // Toggle product status
    builder.addCase(toggleProductStatus.fulfilled, (state, action) => {
      const index = state.items.findIndex(item => item.id === action.payload.id)
      if (index !== -1) {
        state.items[index] = {
          ...state.items[index],
          ...action.payload,
          id: action.payload.id!,
          // Ensure images array is properly maintained
          images: action.payload.images && action.payload.images.length > 0 ? action.payload.images : (action.payload.image ? [action.payload.image] : state.items[index].images),
          inStock: action.payload.inStock !== undefined ? action.payload.inStock : state.items[index].inStock,
        }
      }
      
      // Also update currentProduct if it's the same product
      if (state.currentProduct && state.currentProduct.id === action.payload.id) {
        state.currentProduct = {
          ...state.currentProduct,
          ...action.payload,
          id: action.payload.id!,
          // Ensure images array is properly maintained
          images: action.payload.images && action.payload.images.length > 0 ? action.payload.images : (action.payload.image ? [action.payload.image] : state.currentProduct.images),
          inStock: action.payload.inStock !== undefined ? action.payload.inStock : state.currentProduct.inStock,
        }
      }
    })

    // Search products
    builder.addCase(searchProducts.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(searchProducts.fulfilled, (state, action) => {
      state.loading = false
      // Safely handle response - check if payload and content exist
      if (action.payload && action.payload.content && Array.isArray(action.payload.content)) {
        state.items = action.payload.content.map(p => ({
          ...p,
          id: p.id!,
          // Ensure images array is properly set for search results
          images: p.images && p.images.length > 0 ? p.images : (p.image ? [p.image] : []),
          inStock: p.inStock !== undefined ? p.inStock : true,
        }))
        state.totalPages = action.payload.totalPages ?? 0
        state.totalElements = action.payload.totalElements ?? 0
        state.currentPage = action.payload.number ?? 0
        state.pageSize = action.payload.size ?? 10
      } else {
        // If response is malformed, set empty array and defaults
        state.items = []
        state.totalPages = 0
        state.totalElements = 0
        state.currentPage = 0
        state.pageSize = 10
      }
    })
    builder.addCase(searchProducts.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Fetch featured products
    builder.addCase(fetchFeaturedProducts.fulfilled, (state, action) => {
      state.items = action.payload.map(p => ({
        ...p,
        id: p.id!,
        // Ensure images array is properly set for featured products
        images: p.images && p.images.length > 0 ? p.images : (p.image ? [p.image] : []),
        inStock: p.inStock !== undefined ? p.inStock : true,
      }))
    })

    // Fetch top selling products
    builder.addCase(fetchTopSellingProducts.fulfilled, (state, action) => {
      state.topSelling = action.payload
    })
  },
})

export const { setCurrentProduct, clearError, setPage } = productsSlice.actions
export default productsSlice.reducer