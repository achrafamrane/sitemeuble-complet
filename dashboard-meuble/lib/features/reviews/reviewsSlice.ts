import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import * as reviewsAPI from '../../api/reviews';
import type { Review, ReviewFormData, PageableResponse, ReviewStatistics } from '../../api/reviews';

interface ReviewsState {
  reviews: Review[];
  pendingReviews: Review[];
  currentReview: Review | null;
  statistics: ReviewStatistics | null;
  loading: boolean;
  error: string | null;
  currentPage: number;
  totalPages: number;
  totalElements: number;
}

const initialState: ReviewsState = {
  reviews: [],
  pendingReviews: [],
  currentReview: null,
  statistics: null,
  loading: false,
  error: null,
  currentPage: 0,
  totalPages: 0,
  totalElements: 0,
};

// Async thunks
export const fetchReviews = createAsyncThunk(
  'reviews/fetchReviews',
  async ({ page = 0, size = 10 }: { page?: number; size?: number }) => {
    const response = await reviewsAPI.getAllReviews(page, size);
    return response;
  }
);

export const fetchPendingReviews = createAsyncThunk(
  'reviews/fetchPendingReviews',
  async () => {
    const response = await reviewsAPI.getPendingReviews();
    return response;
  }
);

export const fetchReviewById = createAsyncThunk(
  'reviews/fetchReviewById',
  async (id: number) => {
    const response = await reviewsAPI.getReviewById(id);
    return response;
  }
);

export const fetchProductReviews = createAsyncThunk(
  'reviews/fetchProductReviews',
  async ({ productId, page = 0, size = 10 }: { productId: number; page?: number; size?: number }) => {
    const response = await reviewsAPI.getProductReviews(productId, page, size);
    return response;
  }
);

export const fetchProductReviewStatistics = createAsyncThunk(
  'reviews/fetchProductReviewStatistics',
  async (productId: number) => {
    const response = await reviewsAPI.getProductReviewStatistics(productId);
    return response;
  }
);

export const createReview = createAsyncThunk(
  'reviews/createReview',
  async (reviewData: ReviewFormData) => {
    const response = await reviewsAPI.createReview(reviewData);
    return response;
  }
);

export const updateReview = createAsyncThunk(
  'reviews/updateReview',
  async ({ id, reviewData }: { id: number; reviewData: Partial<Review> }) => {
    const response = await reviewsAPI.updateReview(id, reviewData);
    return response;
  }
);

export const approveReview = createAsyncThunk(
  'reviews/approveReview',
  async (id: number) => {
    const response = await reviewsAPI.approveReview(id);
    return response;
  }
);

export const rejectReview = createAsyncThunk(
  'reviews/rejectReview',
  async (id: number) => {
    await reviewsAPI.rejectReview(id);
    return id;
  }
);

export const deleteReview = createAsyncThunk(
  'reviews/deleteReview',
  async (id: number) => {
    await reviewsAPI.deleteReview(id);
    return id;
  }
);

const reviewsSlice = createSlice({
  name: 'reviews',
  initialState,
  reducers: {
    clearCurrentReview: (state) => {
      state.currentReview = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all reviews
      .addCase(fetchReviews.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReviews.fulfilled, (state, action: PayloadAction<PageableResponse<Review>>) => {
        state.loading = false;
        state.reviews = action.payload.content;
        state.currentPage = action.payload.pageable.pageNumber;
        state.totalPages = action.payload.totalPages;
        state.totalElements = action.payload.totalElements;
      })
      .addCase(fetchReviews.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch reviews';
      })
      
      // Fetch pending reviews
      .addCase(fetchPendingReviews.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPendingReviews.fulfilled, (state, action: PayloadAction<Review[]>) => {
        state.loading = false;
        state.pendingReviews = action.payload;
      })
      .addCase(fetchPendingReviews.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch pending reviews';
      })
      
      // Fetch review by ID
      .addCase(fetchReviewById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReviewById.fulfilled, (state, action: PayloadAction<Review>) => {
        state.loading = false;
        state.currentReview = action.payload;
      })
      .addCase(fetchReviewById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch review';
      })
      
      // Fetch product reviews
      .addCase(fetchProductReviews.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProductReviews.fulfilled, (state, action: PayloadAction<PageableResponse<Review>>) => {
        state.loading = false;
        state.reviews = action.payload.content;
        state.currentPage = action.payload.pageable.pageNumber;
        state.totalPages = action.payload.totalPages;
        state.totalElements = action.payload.totalElements;
      })
      .addCase(fetchProductReviews.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch product reviews';
      })
      
      // Fetch product review statistics
      .addCase(fetchProductReviewStatistics.pending, (state) => {
        state.error = null;
      })
      .addCase(fetchProductReviewStatistics.fulfilled, (state, action: PayloadAction<ReviewStatistics>) => {
        state.statistics = action.payload;
      })
      .addCase(fetchProductReviewStatistics.rejected, (state, action) => {
        state.error = action.error.message || 'Failed to fetch statistics';
      })
      
      // Create review
      .addCase(createReview.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createReview.fulfilled, (state, action: PayloadAction<Review>) => {
        state.loading = false;
        state.reviews.unshift(action.payload);
        state.totalElements += 1;
      })
      .addCase(createReview.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to create review';
      })
      
      // Update review
      .addCase(updateReview.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateReview.fulfilled, (state, action: PayloadAction<Review>) => {
        state.loading = false;
        const index = state.reviews.findIndex(r => r.id === action.payload.id);
        if (index !== -1) {
          state.reviews[index] = action.payload;
        }
        if (state.currentReview?.id === action.payload.id) {
          state.currentReview = action.payload;
        }
        // Update in pending reviews if it exists there
        const pendingIndex = state.pendingReviews.findIndex(r => r.id === action.payload.id);
        if (pendingIndex !== -1) {
          if (action.payload.approved) {
            state.pendingReviews.splice(pendingIndex, 1);
          } else {
            state.pendingReviews[pendingIndex] = action.payload;
          }
        }
      })
      .addCase(updateReview.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to update review';
      })
      
      // Approve review
      .addCase(approveReview.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(approveReview.fulfilled, (state, action: PayloadAction<Review>) => {
        state.loading = false;
        const index = state.reviews.findIndex(r => r.id === action.payload.id);
        if (index !== -1) {
          state.reviews[index] = action.payload;
        }
        // Remove from pending reviews
        state.pendingReviews = state.pendingReviews.filter(r => r.id !== action.payload.id);
      })
      .addCase(approveReview.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to approve review';
      })
      
      // Reject review
      .addCase(rejectReview.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(rejectReview.fulfilled, (state, action: PayloadAction<number>) => {
        state.loading = false;
        state.reviews = state.reviews.filter(r => r.id !== action.payload);
        state.pendingReviews = state.pendingReviews.filter(r => r.id !== action.payload);
        state.totalElements -= 1;
      })
      .addCase(rejectReview.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to reject review';
      })
      
      // Delete review
      .addCase(deleteReview.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteReview.fulfilled, (state, action: PayloadAction<number>) => {
        state.loading = false;
        state.reviews = state.reviews.filter(r => r.id !== action.payload);
        state.pendingReviews = state.pendingReviews.filter(r => r.id !== action.payload);
        state.totalElements -= 1;
      })
      .addCase(deleteReview.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to delete review';
      });
  },
});

export const { clearCurrentReview, clearError } = reviewsSlice.actions;
export default reviewsSlice.reducer;

