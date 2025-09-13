"use client"

import React, { useState, useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useTranslation } from "react-i18next"
import { Star, Filter, MessageSquare, TrendingUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { LoadingSpinner } from "@/components/ui/LoadingSpinner"
import ProductPagination from "@/components/ui/ProductPagination"
import ReviewCard from "./ReviewCard"
import { fetchProductReviews, fetchProductReviewStatistics, fetchProductReviewsByRating } from "@/store/slices/reviewsSlice"
import type { RootState, AppDispatch } from "@/store/store"
import type { ReviewStatistics } from "@/types/review"

interface ReviewListProps {
  productId: string
  productName: string
}

export default function ReviewList({ productId, productName }: ReviewListProps) {
  const { t } = useTranslation()
  const dispatch = useDispatch<AppDispatch>()
  const { 
    reviews, 
    statistics, 
    loading, 
    loadingMore,
    error,
    currentPage,
    totalPages,
    totalElements,
    hasMore
  } = useSelector((state: RootState) => state.reviews)

  const [selectedRating, setSelectedRating] = useState<number | null>(null)
  const [showStatistics, setShowStatistics] = useState(true)
  const [localCurrentPage, setLocalCurrentPage] = useState(1)

  // Debug logging
  console.log('🔍 ReviewList Debug:', {
    reviewsCount: reviews.length,
    totalPages,
    totalElements,
    currentPage,
    localCurrentPage,
    loading,
    error
  })



  useEffect(() => {
    // Fetch reviews and statistics when component mounts
    dispatch(fetchProductReviews({ productId, page: 0, size: 3, reset: true }))
    dispatch(fetchProductReviewStatistics(productId))
    setLocalCurrentPage(1) // Reset local page to 1 when product changes
  }, [dispatch, productId])

  // Sync local page with Redux state
  useEffect(() => {
    setLocalCurrentPage(currentPage + 1) // Convert 0-based to 1-based
  }, [currentPage])


  const handleRatingFilter = (rating: string) => {
    if (rating === "all") {
      setSelectedRating(null)
      dispatch(fetchProductReviews({ productId, page: 0, size: 3, reset: true }))
    } else {
      const ratingNum = parseInt(rating)
      setSelectedRating(ratingNum)
      dispatch(fetchProductReviewsByRating({ productId, rating: ratingNum, page: 0, size: 3, reset: true }))
    }
    setLocalCurrentPage(1) // Reset to first page after filter change
  }

  const handlePageChange = (page: number) => {
    setLocalCurrentPage(page)
    const pageIndex = page - 1 // Convert to 0-based index
    
    if (selectedRating) {
      dispatch(fetchProductReviewsByRating({ 
        productId, 
        rating: selectedRating, 
        page: pageIndex, 
        size: 3, 
        reset: true 
      }))
    } else {
      dispatch(fetchProductReviews({ 
        productId, 
        page: pageIndex, 
        size: 3, 
        reset: true 
      }))
    }
  }

  const renderStatistics = () => {
    if (!statistics || statistics.totalReviews === 0) {
      return (
        <Card className="mb-6">
          <CardContent className="p-6 text-center">
            <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Aucun avis pour le moment</h3>
            <p className="text-gray-600">Soyez le premier à laisser un avis pour ce produit !</p>
          </CardContent>
        </Card>
      )
    }

    return (
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-yellow-500" />
            <span>Avis clients</span>
            <Badge variant="secondary" className="ml-2">
              {statistics.totalReviews} avis
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Average rating */}
          <div className="flex items-center space-x-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-600">
                {statistics.averageRating.toFixed(1)}
              </div>
              <div className="flex items-center justify-center space-x-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.floor(statistics.averageRating)
                        ? "text-yellow-400 fill-current"
                        : "text-gray-300"
                    }`}
                  />
                ))}
              </div>
              <p className="text-sm text-gray-600 mt-1">Note moyenne</p>
            </div>
            
            <Separator orientation="vertical" className="h-16" />
            
            {/* Rating distribution */}
            <div className="flex-1 space-y-2">
              {[5, 4, 3, 2, 1].map((rating) => {
                const count = statistics.ratingCounts[rating] || 0
                const percentage = statistics.totalReviews > 0 ? (count / statistics.totalReviews) * 100 : 0
                
                return (
                  <div key={rating} className="flex items-center space-x-3">
                    <span className="text-sm font-medium w-4">{rating}</span>
                    <Star className="w-3 h-3 text-yellow-400 fill-current" />
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-yellow-400 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="text-sm text-gray-600 w-8">{count}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  const renderFilter = () => {
    if (!statistics || statistics.totalReviews === 0) {
      return null
    }

    return (
      <div className="flex items-center space-x-4 mb-6">
        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-gray-600" />
          <span className="text-sm font-medium">Filtrer par note:</span>
        </div>
        <Select value={selectedRating?.toString() || "all"} onValueChange={handleRatingFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder={t("reviews.allRatings")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("reviews.allRatings")}</SelectItem>
            {[5, 4, 3, 2, 1].map((rating) => (
              <SelectItem key={rating} value={rating.toString()}>
                {rating} {t("reviews.star")}{rating > 1 ? "s" : ""} ({statistics.ratingCounts[rating] || 0})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    )
  }

  const renderReviews = () => {
    if (loading) {
      return (
        <div className="flex justify-center items-center py-8">
          <LoadingSpinner />
        </div>
      )
    }

    if (error) {
      return (
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-red-600">Une erreur s'est produite lors du chargement des avis.</p>
            <Button
              onClick={() => {
                dispatch(fetchProductReviews({ productId, page: 0, size: 3, reset: true }))
                dispatch(fetchProductReviewStatistics(productId))
              }}
              className="mt-4"
            >
              Réessayer
            </Button>
          </CardContent>
        </Card>
      )
    }

    if (reviews.length === 0) {
      const message = selectedRating 
        ? `Aucun avis ${selectedRating} étoile${selectedRating > 1 ? "s" : ""} trouvé`
        : "Aucun avis trouvé"
      
      return (
        <Card>
          <CardContent className="p-6 text-center">
            <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">{message}</h3>
            {selectedRating && (
              <Button
                onClick={() => handleRatingFilter("all")}
                variant="outline"
                className="mt-2"
              >
                Voir tous les avis
              </Button>
            )}
          </CardContent>
        </Card>
      )
    }

    return (
      <div className="space-y-4">
        {reviews.map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
        
        {/* Debug Info
        <div className="bg-yellow-100 p-4 rounded-lg text-sm">
          <strong>Debug Info:</strong><br/>
          Reviews: {reviews.length} | Total Pages: {totalPages} | Total Elements: {totalElements}<br/>
          Current Page: {currentPage} | Local Page: {localCurrentPage} | Loading: {loading ? 'Yes' : 'No'}
        </div> */}

        {/* Pagination - Only show when there are more than 3 reviews */}
        {totalElements > 3 && totalPages > 1 && (
          <div className="flex flex-col items-center gap-4 py-6">
            <ProductPagination
              currentPage={localCurrentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
            <div className="text-sm text-gray-600">
              {t("common.page")} {localCurrentPage} {t("common.of")} {totalPages} - {t("common.showingResults", { count: totalElements })}
            </div>
          </div>
        )}
        
        {/* Show message when no pagination needed */}
        {totalElements <= 3 && reviews.length > 0 && (
          <div className="text-center py-4 text-gray-600">
            {t("reviews.showingAllReviews", { count: reviews.length })}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="w-full max-w-4xl">
      {/* Statistics - Always show when no reviews or when statistics are available */}
      
      {/* Filter - Only show when there are reviews */}
      {reviews.length > 0 && renderFilter()}
      
      {/* Reviews */}
      <div>
        {reviews.length > 0 && (
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              {selectedRating 
                ? `Avis ${selectedRating} étoile${selectedRating > 1 ? "s" : ""} (${reviews.length})`
                : `Tous les avis (${reviews.length})`
              }
            </h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowStatistics(!showStatistics)}
            >
              {showStatistics ? t("reviews.hideStatistics") : t("reviews.showStatistics")}
            </Button>
          </div>
        )}
        
        {renderReviews()}
      </div>

    </div>
  )
}
