import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit"
import type { Review, ReviewFormData, ReviewStatistics } from "@/types/review"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"

interface ReviewsState {
  reviews: Review[]
  statistics: ReviewStatistics | null
  loading: boolean
  loadingMore: boolean
  error: string | null
  submitting: boolean
  currentPage: number
  totalPages: number
  totalElements: number
  hasMore: boolean
}

const initialState: ReviewsState = {
  reviews: [],
  statistics: null,
  loading: false,
  loadingMore: false,
  error: null,
  submitting: false,
  currentPage: 0,
  totalPages: 0,
  totalElements: 0,
  hasMore: false,
}

// Async thunks
export const fetchProductReviews = createAsyncThunk(
  'reviews/fetchProductReviews',
  async ({ 
    productId, 
    page = 0, 
    size = 3, 
    reset = true 
  }: { 
    productId: string; 
    page?: number; 
    size?: number; 
    reset?: boolean 
  }, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/reviews/product/${productId}?page=${page}&size=${size}`)
      if (!response.ok) {
        throw new Error('Failed to fetch reviews')
      }
      const data = await response.json()
      
      console.log('🔍 Backend Response:', data)
      console.log('🔍 Response type:', typeof data)
      console.log('🔍 Has content:', !!data.content)
      console.log('🔍 Total pages:', data.totalPages)
      console.log('🔍 Total elements:', data.totalElements)
      
      // Handle paginated response
      const backendReviews = data.content || data
      
      const reviews: Review[] = Array.isArray(backendReviews) ? backendReviews.map(review => ({
        id: review?.id?.toString() || 'unknown',
        productId: review?.productId?.toString() || 'unknown',
        productName: review.productName || '',
        customerName: review.customerName,
        customerEmail: review.customerEmail,
        rating: review.rating,
        comment: review.comment,
        verified: review.verified,
        approved: review.approved,
        createdAt: review.createdAt,
        updatedAt: review.updatedAt
      })) : []
      
      return {
        reviews,
        page: data.number !== undefined ? data.number : page,
        totalPages: data.totalPages || 0,
        totalElements: data.totalElements || reviews.length,
        hasMore: data.number !== undefined ? data.number < (data.totalPages || 0) - 1 : false,
        reset
      }
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Unknown error')
    }
  }
)

export const fetchProductReviewStatistics = createAsyncThunk(
  'reviews/fetchProductReviewStatistics',
  async (productId: string, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/reviews/product/${productId}/statistics`)
      if (!response.ok) {
        // If no reviews exist, return empty statistics instead of error
        if (response.status === 404) {
          return {
            totalReviews: 0,
            averageRating: 0,
            ratingCounts: {}
          } as ReviewStatistics
        }
        throw new Error('Failed to fetch review statistics')
      }
      const statistics: ReviewStatistics = await response.json()
      return statistics
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Unknown error')
    }
  }
)

export const submitReview = createAsyncThunk(
  'reviews/submitReview',
  async (reviewData: ReviewFormData, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(reviewData),
      })
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to submit review')
      }
      
      const backendReview: any = await response.json()
      
      // Convert backend data to frontend format
      const review: Review = {
        id: backendReview.id.toString(),
        productId: backendReview.productId.toString(),
        productName: backendReview.productName || '',
        customerName: backendReview.customerName,
        customerEmail: backendReview.customerEmail,
        rating: backendReview.rating,
        comment: backendReview.comment,
        verified: backendReview.verified,
        approved: backendReview.approved,
        createdAt: backendReview.createdAt,
        updatedAt: backendReview.updatedAt
      }
      
      return review
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Unknown error')
    }
  }
)

export const fetchProductReviewsByRating = createAsyncThunk(
  'reviews/fetchProductReviewsByRating',
  async ({ 
    productId, 
    rating, 
    page = 0, 
    size = 3, 
    reset = true 
  }: { 
    productId: string; 
    rating: number; 
    page?: number; 
    size?: number; 
    reset?: boolean 
  }, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/reviews/product/${productId}/rating/${rating}?page=${page}&size=${size}`)
      if (!response.ok) {
        throw new Error('Failed to fetch reviews by rating')
      }
      const data = await response.json()
      
      // Handle paginated response
      const backendReviews = data.content || data
      const reviews: Review[] = Array.isArray(backendReviews) ? backendReviews.map(review => ({
        id: review?.id?.toString() || 'unknown',
        productId: review?.productId?.toString() || 'unknown',
        productName: review.productName || '',
        customerName: review.customerName,
        customerEmail: review.customerEmail,
        rating: review.rating,
        comment: review.comment,
        verified: review.verified,
        approved: review.approved,
        createdAt: review.createdAt,
        updatedAt: review.updatedAt
      })) : []
      
      return {
        reviews,
        page: data.number !== undefined ? data.number : page,
        totalPages: data.totalPages || 0,
        totalElements: data.totalElements || reviews.length,
        hasMore: data.number !== undefined ? data.number < (data.totalPages || 0) - 1 : false,
        reset
      }
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Unknown error')
    }
  }
)

const reviewsSlice = createSlice({
  name: "reviews",
  initialState,
  reducers: {
    clearReviews: (state) => {
      state.reviews = []
      state.statistics = null
      state.error = null
      state.currentPage = 0
      state.totalPages = 0
      state.totalElements = 0
      state.hasMore = false
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch product reviews
      .addCase(fetchProductReviews.pending, (state, action) => {
        const { reset } = action.meta.arg || { reset: true }
        if (reset) {
          state.loading = true
        } else {
          state.loadingMore = true
        }
        state.error = null
      })
      .addCase(fetchProductReviews.fulfilled, (state, action) => {
        const { reviews, page, totalPages, totalElements, hasMore, reset } = action.payload
        
        if (reset) {
          state.loading = false
          state.reviews = reviews
        } else {
          state.loadingMore = false
          state.reviews = [...state.reviews, ...reviews]
        }
        
        state.currentPage = page
        state.totalPages = totalPages
        state.totalElements = totalElements
        state.hasMore = hasMore
      })
      .addCase(fetchProductReviews.rejected, (state, action) => {
        state.loading = false
        state.loadingMore = false
        state.error = action.payload as string
      })
      
      // Fetch review statistics
      .addCase(fetchProductReviewStatistics.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchProductReviewStatistics.fulfilled, (state, action) => {
        state.loading = false
        state.statistics = action.payload
      })
      .addCase(fetchProductReviewStatistics.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      
      // Submit review
      .addCase(submitReview.pending, (state) => {
        state.submitting = true
        state.error = null
      })
      .addCase(submitReview.fulfilled, (state, action) => {
        state.submitting = false
        // Add the new review to the list (it will be approved by admin later)
        state.reviews.unshift(action.payload)
      })
      .addCase(submitReview.rejected, (state, action) => {
        state.submitting = false
        state.error = action.payload as string
      })
      
      // Fetch reviews by rating
      .addCase(fetchProductReviewsByRating.pending, (state, action) => {
        const { reset } = action.meta.arg || { reset: true }
        if (reset) {
          state.loading = true
        } else {
          state.loadingMore = true
        }
        state.error = null
      })
      .addCase(fetchProductReviewsByRating.fulfilled, (state, action) => {
        const { reviews, page, totalPages, totalElements, hasMore, reset } = action.payload
        
        if (reset) {
          state.loading = false
          state.reviews = reviews
        } else {
          state.loadingMore = false
          state.reviews = [...state.reviews, ...reviews]
        }
        
        state.currentPage = page
        state.totalPages = totalPages
        state.totalElements = totalElements
        state.hasMore = hasMore
      })
      .addCase(fetchProductReviewsByRating.rejected, (state, action) => {
        state.loading = false
        state.loadingMore = false
        state.error = action.payload as string
      })
  },
})

export const { clearReviews, clearError } = reviewsSlice.actions

// Selectors
export const selectAllReviews = (state: { reviews: ReviewsState }) => state.reviews.reviews
export const selectReviewStatistics = (state: { reviews: ReviewsState }) => state.reviews.statistics
export const selectReviewsLoading = (state: { reviews: ReviewsState }) => state.reviews.loading
export const selectReviewsError = (state: { reviews: ReviewsState }) => state.reviews.error
export const selectReviewSubmitting = (state: { reviews: ReviewsState }) => state.reviews.submitting

export default reviewsSlice.reducer
