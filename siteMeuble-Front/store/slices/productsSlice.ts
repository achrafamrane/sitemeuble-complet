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
  active?: boolean
  deliveryCompany?: string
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
  similarProducts: Product[]
  similarProductsLoading: boolean
  similarProductsError: string | null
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
  similarProducts: [],
  similarProductsLoading: false,
  similarProductsError: null,
}

// API Base URL
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

// Async thunk for fetching products with pagination
export const fetchProducts = createAsyncThunk(
  "products/fetchProducts", 
  async ({ page = 0, size = 12, reset = false }: { page?: number; size?: number; reset?: boolean } = {}, { rejectWithValue }) => {
    try {
      
      const startTime = Date.now();
      const response = await fetch(`${API_BASE_URL}/products/active?page=${page}&size=${size}`);
      const endTime = Date.now();
      
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Response error text:', errorText);
        throw new Error(`Failed to fetch products: ${response.status} ${response.statusText} - ${errorText}`);
      }
      
      const data = await response.json();
      
      // Handle paginated response
      const products = data.content || data; // Backend returns paginated data
      
      if (!Array.isArray(products)) {
        throw new Error('Response is not an array');
      }
      
      // Debug logging for API response
      console.log('API Response - First product delivery company:', products[0]?.deliveryCompany)
      console.log('API Response - Sample product data:', products[0])
      
      // Convert backend data to frontend format
      const frontendProducts: Product[] = products.map((item: any, index: number) => {
        // Validate and sanitize price data
        const price = typeof item.price === 'number' && item.price >= 0 ? item.price : 0
        const discountPrice = typeof item.discountPrice === 'number' && item.discountPrice >= 0 ? item.discountPrice : undefined
        const originalPrice = typeof item.originalPrice === 'number' && item.originalPrice >= 0 ? item.originalPrice : undefined
        const rating = typeof item.rating === 'number' && item.rating >= 0 && item.rating <= 5 ? item.rating : 0
        const reviewCount = typeof item.reviewCount === 'number' && item.reviewCount >= 0 ? item.reviewCount : 0
        
        return {
          id: item?.id?.toString() || 'unknown',
          name: item.name || 'Unknown Product',
          description: item.description || '',
          price,
          discountPrice,
          originalPrice,
          image: item.image || '',
          images: Array.isArray(item.images) ? item.images : [],
          category: item.category || 'Uncategorized',
          inStock: Boolean(item.inStock),
          rating,
          reviewCount,
          featured: Boolean(item.featured),
          availableColors: Array.isArray(item.availableColors) ? item.availableColors : [],
          specifications: item.specifications || {},
          features: Array.isArray(item.features) ? item.features : [],
          dimensions: item.dimensions || '',
          material: item.material || '',
          doorsDrawers: item.doorsDrawers || '',
          wardrobeType: item.wardrobeType || '',
          additionalOptions: item.additionalOptions || '',
          style: item.style || '',
          storage: item.storage || '',
          idealUse: item.idealUse || '',
          conditionPaiement: item.conditionPaiement || '',
          active: item.active !== undefined ? item.active : true, // Default to true if not provided
          deliveryCompany: item.deliveryCompany || undefined,
        };
        
        // Debug logging for mapping
        if (index === 0) {
          console.log('Frontend Mapping - Raw item delivery company:', item.deliveryCompany)
          console.log('Frontend Mapping - Mapped delivery company:', item.deliveryCompany || undefined)
        }
      });
      
      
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
        
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false
        state.loadingMore = false
        state.error = (action.payload as string) || "Failed to fetch products"
      })
      .addCase(fetchSimilarProducts.pending, (state) => {
        state.similarProductsLoading = true
        state.similarProductsError = null
      })
      .addCase(fetchSimilarProducts.fulfilled, (state, action) => {
        state.similarProductsLoading = false
        state.similarProducts = action.payload
      })
      .addCase(fetchSimilarProducts.rejected, (state, action) => {
        state.similarProductsLoading = false
        state.similarProductsError = (action.payload as string) || "Failed to fetch similar products"
      })
  },
})

// Async thunk for fetching similar products
export const fetchSimilarProducts = createAsyncThunk(
  "products/fetchSimilarProducts",
  async ({ productId, categorySlug }: { productId: string; categorySlug: string }, { rejectWithValue }) => {
    try {
      console.log('Fetching similar products for:', { productId, categorySlug })
      const response = await fetch(`${API_BASE_URL}/products/${productId}/similar/category-slug/${categorySlug}`);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Failed to fetch similar products:', response.status, response.statusText, errorText)
        throw new Error(`Failed to fetch similar products: ${response.status} ${response.statusText} - ${errorText}`);
      }
      
      const data = await response.json();
      console.log('Similar products response:', data)
      
      if (!Array.isArray(data)) {
        throw new Error('Response is not an array');
      }
      
      // Convert backend data to frontend format
      const frontendProducts: Product[] = data.map((item: any) => {
        const price = typeof item.price === 'number' && item.price >= 0 ? item.price : 0
        const discountPrice = typeof item.discountPrice === 'number' && item.discountPrice >= 0 ? item.discountPrice : undefined
        const originalPrice = typeof item.originalPrice === 'number' && item.originalPrice >= 0 ? item.originalPrice : undefined
        const rating = typeof item.rating === 'number' && item.rating >= 0 && item.rating <= 5 ? item.rating : 0
        const reviewCount = typeof item.reviewCount === 'number' && item.reviewCount >= 0 ? item.reviewCount : 0
        
        return {
          id: item?.id?.toString() || 'unknown',
          name: item.name || 'Unknown Product',
          description: item.description || '',
          price,
          discountPrice,
          originalPrice,
          image: item.image || '',
          images: Array.isArray(item.images) ? item.images : [],
          category: item.category || 'Uncategorized',
          inStock: Boolean(item.inStock),
          rating,
          reviewCount,
          featured: Boolean(item.featured),
          availableColors: Array.isArray(item.availableColors) ? item.availableColors : [],
          specifications: item.specifications || {},
          features: Array.isArray(item.features) ? item.features : [],
          dimensions: item.dimensions || '',
          material: item.material || '',
          doorsDrawers: item.doorsDrawers || '',
          wardrobeType: item.wardrobeType || '',
          additionalOptions: item.additionalOptions || '',
          style: item.style || '',
          storage: item.storage || '',
          idealUse: item.idealUse || '',
          conditionPaiement: item.conditionPaiement || '',
          active: item.active !== undefined ? item.active : true,
          deliveryCompany: item.deliveryCompany || undefined,
        };
      });
      
      console.log('Processed similar products:', frontendProducts.length, 'products')
      return frontendProducts;
    } catch (error) {
      console.error('💥 Error fetching similar products:', error);
      return rejectWithValue(error instanceof Error ? error.message : 'Unknown error');
    }
  }
);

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
export const selectSimilarProducts = (state: { products: ProductsState }) => state.products.similarProducts
export const selectSimilarProductsLoading = (state: { products: ProductsState }) => state.products.similarProductsLoading
export const selectSimilarProductsError = (state: { products: ProductsState }) => state.products.similarProductsError

export const { setFilters, setSorting, clearFilters, clearError, clearProducts, loadMoreProducts } = productsSlice.actions
export default productsSlice.reducer
