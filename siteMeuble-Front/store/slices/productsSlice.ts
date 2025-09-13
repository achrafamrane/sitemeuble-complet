import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit"

export interface Product {
  id: string
  name: string
  description: string
  price: number
  discountPrice?: number
  originalPrice?: number
  image: string
  images?: string[]
  category: string
  inStock: boolean
  rating: number
  reviewCount: number
  featured?: boolean
  availableColors?: Array<{
    name: string
    hex: string
  }>
  specifications?: Record<string, string>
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
}

interface ProductsState {
  items: Product[]
  loading: boolean
  error: string | null
  filters: {
    search: string
    category: string
    priceRange: [number, number]
    inStock: boolean
  }
  sortBy: "name" | "price" | "rating"
  sortOrder: "asc" | "desc"
}

const initialState: ProductsState = {
  items: [],
  loading: false,
  error: null,
  filters: {
    search: "",
    category: "all",
    priceRange: [0, 200000],
    inStock: false,
  },
  sortBy: "name",
  sortOrder: "asc",
}

// API Base URL
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

// Async thunk for fetching products
export const fetchProducts = createAsyncThunk("products/fetchProducts", async (_, { rejectWithValue }) => {
  try {
    console.log('🚀 Starting products fetch...');
    console.log('📡 API URL:', `${API_BASE_URL}/products`);
    
    const startTime = Date.now();
    const response = await fetch(`${API_BASE_URL}/products?size=100`); // Get all products
    const endTime = Date.now();
    
    console.log('⏱️ Request took:', endTime - startTime, 'ms');
    console.log('📊 Response status:', response.status);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Response error text:', errorText);
      throw new Error(`Failed to fetch products: ${response.status} ${response.statusText} - ${errorText}`);
    }
    
    const data = await response.json();
    console.log('📦 Raw data received:', data);
    
    // Handle paginated response
    const products = data.content || data; // Backend returns paginated data
    console.log('📊 Products count:', Array.isArray(products) ? products.length : 'Not an array');
    
    if (!Array.isArray(products)) {
      throw new Error('Response is not an array');
    }
    
    // Convert backend data to frontend format
    const frontendProducts: Product[] = products.map((item: any, index: number) => {
      console.log(`🔄 Converting product ${index}:`, item);
      return {
        id: item.id.toString(),
        name: item.name,
        description: item.description,
        price: item.price,
        discountPrice: item.discountPrice,
        originalPrice: item.originalPrice,
        image: item.image,
        images: item.images || [],
        category: item.category,
        inStock: item.inStock,
        rating: item.rating,
        reviewCount: item.reviewCount,
        featured: item.featured,
        availableColors: item.availableColors || [],
        specifications: item.specifications,
        features: item.features || [],
        dimensions: item.dimensions,
        material: item.material,
        doorsDrawers: item.doorsDrawers,
        wardrobeType: item.wardrobeType,
        additionalOptions: item.additionalOptions,
        style: item.style,
        storage: item.storage,
        idealUse: item.idealUse,
      };
    });
    
    console.log('✅ Converted products:', frontendProducts);
    console.log('🎉 Products fetch completed successfully!');
    
    return frontendProducts;
  } catch (error) {
    console.error('💥 Error fetching products:', error);
    console.error('💥 Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    return rejectWithValue(error instanceof Error ? error.message : 'Unknown error');
  }
})

const productsSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<Partial<ProductsState["filters"]>>) => {
      state.filters = { ...state.filters, ...action.payload }
    },
    setSorting: (
      state,
      action: PayloadAction<{ sortBy: ProductsState["sortBy"]; sortOrder: ProductsState["sortOrder"] }>,
    ) => {
      state.sortBy = action.payload.sortBy
      state.sortOrder = action.payload.sortOrder
    },
    clearFilters: (state) => {
      state.filters = {
        search: "",
        category: "all",
        priceRange: [0, 200000],
        inStock: false,
      }
      state.sortBy = "name"
      state.sortOrder = "asc"
    },
    clearError: (state) => {
      state.error = null;
    },
    clearProducts: (state) => {
      state.items = [];
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
        console.log('Products loaded successfully:', action.payload.length, 'products');
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false
        state.error = (action.payload as string) || "Failed to fetch products"
      })
  },
})

// Selectors
export const selectAllProducts = (state: { products: ProductsState }) => state.products.items
export const selectProductById = (state: { products: ProductsState }, productId: string) =>
  state.products.items.find((product) => product.id === productId)
export const selectFeaturedProducts = (state: { products: ProductsState }) =>
  state.products.items.filter((product) => product.featured)
export const selectProductsByCategory = (state: { products: ProductsState }, category: string) =>
  state.products.items.filter((product) => product.category === category)
export const selectProductsLoading = (state: { products: ProductsState }) => state.products.loading
export const selectProductsError = (state: { products: ProductsState }) => state.products.error
export const selectProductsFilters = (state: { products: ProductsState }) => state.products.filters
export const selectProductsSorting = (state: { products: ProductsState }) => ({
  sortBy: state.products.sortBy,
  sortOrder: state.products.sortOrder,
})

export const { setFilters, setSorting, clearFilters, clearError, clearProducts } = productsSlice.actions
export default productsSlice.reducer
