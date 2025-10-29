import { API_CONFIG } from './config';

export interface Review {
  id: number;
  productId: number;
  productName: string;
  customerName: string;
  customerEmail: string;
  rating: number;
  comment: string;
  verified: boolean;
  approved: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface ReviewFormData {
  productId: number;
  customerName: string;
  customerEmail: string;
  rating: number;
  comment: string;
}

export interface PageableResponse<T> {
  content: T[];
  pageable: {
    pageNumber: number;
    pageSize: number;
  };
  totalPages: number;
  totalElements: number;
  last: boolean;
  first: boolean;
  numberOfElements: number;
}

export interface ReviewStatistics {
  totalReviews: number;
  averageRating: number;
  ratingCounts: {
    [key: number]: number;
  };
}

const API_BASE_URL = API_CONFIG.BASE_URL;

// Get all reviews with pagination
export const getAllReviews = async (page = 0, size = 10): Promise<PageableResponse<Review>> => {
  const response = await fetch(`${API_BASE_URL}/api/reviews?page=${page}&size=${size}&sort=createdAt,desc`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch reviews');
  }

  return response.json();
};

// Get review by ID
export const getReviewById = async (id: number): Promise<Review> => {
  const response = await fetch(`${API_BASE_URL}/api/reviews/${id}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch review');
  }

  return response.json();
};

// Get pending reviews
export const getPendingReviews = async (): Promise<Review[]> => {
  const response = await fetch(`${API_BASE_URL}/api/reviews/pending`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch pending reviews');
  }

  return response.json();
};

// Get reviews for a specific product
export const getProductReviews = async (
  productId: number,
  page = 0,
  size = 10
): Promise<PageableResponse<Review>> => {
  const response = await fetch(
    `${API_BASE_URL}/api/reviews/product/${productId}/paged?page=${page}&size=${size}`,
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );

  if (!response.ok) {
    throw new Error('Failed to fetch product reviews');
  }

  return response.json();
};

// Get product review statistics
export const getProductReviewStatistics = async (productId: number): Promise<ReviewStatistics> => {
  const response = await fetch(`${API_BASE_URL}/api/reviews/product/${productId}/statistics`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch review statistics');
  }

  return response.json();
};

// Create a new review
export const createReview = async (reviewData: ReviewFormData): Promise<Review> => {
  const response = await fetch(`${API_BASE_URL}/api/reviews`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(reviewData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to create review');
  }

  return response.json();
};

// Update a review
export const updateReview = async (id: number, reviewData: Partial<Review>): Promise<Review> => {
  const response = await fetch(`${API_BASE_URL}/api/reviews/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(reviewData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to update review');
  }

  return response.json();
};

// Approve a review
export const approveReview = async (id: number): Promise<Review> => {
  const response = await fetch(`${API_BASE_URL}/api/reviews/${id}/approve`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Failed to approve review');
  }

  return response.json();
};

// Reject a review
export const rejectReview = async (id: number): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/api/reviews/${id}/reject`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Failed to reject review');
  }
};

// Delete a review
export const deleteReview = async (id: number): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/api/reviews/${id}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Failed to delete review');
  }
};

