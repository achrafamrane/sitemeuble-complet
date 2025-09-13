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
  loadingMore: boolean
  error: string | null
  hasMore: boolean
  currentPage: number
  totalPages: number
  totalElements: number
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
  loadingMore: false,
  error: null,
  hasMore: true,
  currentPage: 0,
  totalPages: 0,
  totalElements: 0,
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

// Async thunk for fetching products with pagination
export const fetchProducts = createAsyncThunk(
  "products/fetchProducts", 
  async ({ page = 0, size = 12, reset = false }: { page?: number; size?: number; reset?: boolean } = {}, { rejectWithValue }) => {
    try {
      console.log('🚀 Starting products fetch...', { page, size, reset });
      console.log('📡 API URL:', `${API_BASE_URL}/products`);
      
      const startTime = Date.now();
      const response = await fetch(`${API_BASE_URL}/products?page=${page}&size=${size}`);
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
          id: item?.id?.toString() || 'unknown',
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
      
      return {
        products: frontendProducts,
        page: data.number !== undefined ? data.number : page,
        totalPages: data.totalPages || 0,
        totalElements: data.totalElements || frontendProducts.length,
        hasMore: data.number !== undefined ? data.number < (data.totalPages || 0) - 1 : false,
        reset
      };
    } catch (error) {
      console.error('💥 Error fetching products:', error);
      console.error('💥 Error stack:', error instanceof Error ? error.stack : 'No stack trace');
      
      // If it's a network error, try to provide mock data for development
      if (error instanceof Error && error.message.includes('fetch')) {
        console.log('🔄 Network error detected, providing mock data for development...');
        
        const mockProducts: Product[] = [
          {
            id: "1",
            name: "Canapé Moderne",
            description: "Un canapé moderne et confortable pour votre salon",
            price: 150000,
            image: "/placeholder.svg",
            images: ["/placeholder.svg"],
            category: "canapes",
            inStock: true,
            rating: 4.5,
            reviewCount: 12,
            featured: true
          },
          {
            id: "2", 
            name: "Table Basse Design",
            description: "Table basse élégante en bois massif",
            price: 45000,
            image: "/placeholder.svg",
            images: ["/placeholder.svg"],
            category: "tables-basses",
            inStock: true,
            rating: 4.2,
            reviewCount: 8,
            featured: false
          },
          {
            id: "3",
            name: "Armoire 3 Portes",
            description: "Grande armoire de rangement 3 portes",
            price: 120000,
            image: "/placeholder.svg", 
            images: ["/placeholder.svg"],
            category: "armoires",
            inStock: true,
            rating: 4.8,
            reviewCount: 15,
            featured: true
          }
        ];
        
        return {
          products: mockProducts,
          page: 0,
          totalPages: 1,
          totalElements: mockProducts.length,
          hasMore: false,
          reset
        };
      }
      
      return rejectWithValue(error instanceof Error ? error.message : 'Unknown error');
    }
  }
)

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
      state.currentPage = 0;
      state.hasMore = true;
    },
    loadMoreProducts: (state) => {
      // This will be handled by the async thunk
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state, action) => {
        const { reset } = action.meta.arg || { reset: true }
        if (reset) {
          state.loading = true
        } else {
          state.loadingMore = true
        }
        state.error = null
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        const { products, page, totalPages, totalElements, hasMore, reset } = action.payload
        
        if (reset) {
          state.loading = false
          state.items = products
        } else {
          state.loadingMore = false
          state.items = [...state.items, ...products]
        }
        
        state.currentPage = page
        state.totalPages = totalPages
        state.totalElements = totalElements
        state.hasMore = hasMore
        
        console.log('Products loaded successfully:', products.length, 'products');
        console.log('Total products:', state.items.length, 'Has more:', hasMore);
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false
        state.loadingMore = false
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

export const { setFilters, setSorting, clearFilters, clearError, clearProducts, loadMoreProducts } = productsSlice.actions
export default productsSlice.reducer
