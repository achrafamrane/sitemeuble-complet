export interface Review {
  id: string
  productId: string
  productName: string
  customerName: string
  customerEmail: string
  rating: number
  comment: string
  verified: boolean
  approved: boolean
  createdAt: string
  updatedAt: string
}

export interface ReviewFormData {
  productId: string
  customerName: string
  customerEmail: string
  rating: number
  comment: string
}

export interface ReviewStatistics {
  totalReviews: number
  averageRating: number
  ratingCounts: {
    [key: number]: number
  }
}

export interface ReviewState {
  reviews: Review[]
  statistics: ReviewStatistics | null
  loading: boolean
  error: string | null
  submitting: boolean
}
