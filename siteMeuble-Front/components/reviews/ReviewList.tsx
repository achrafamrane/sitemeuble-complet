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
  const { t, i18n } = useTranslation()
  const isRTL = i18n.language === "ar"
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
        <Card className="border-2 border-dashed border-gray-300 bg-gray-50/70 rounded-2xl">
          <CardContent className="p-6 text-center">
            <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-amber-500 rounded-full flex items-center justify-center mx-auto mb-3 shadow-sm">
              <MessageSquare className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">{t("reviews.noReviewsYet")}</h3>
            <p className="text-sm text-gray-600">{t("reviews.beFirstToReview")}</p>
          </CardContent>
        </Card>
      )
    }

    return (
      <Card className="border border-yellow-200/80 bg-gradient-to-br from-amber-50/40 via-yellow-50/20 to-white shadow-sm rounded-2xl overflow-hidden">
        <CardHeader className="pb-2 pt-4 px-4 sm:px-6">
          <CardTitle className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-gradient-to-br from-yellow-400 to-amber-600 rounded-lg flex items-center justify-center shrink-0 shadow-xs">
              <TrendingUp className="w-4 h-4 text-white" />
            </div>
            <span className="text-base sm:text-lg font-bold text-gray-900">{t("reviews.reviewStatistics")}</span>
            <Badge variant="secondary" className="ms-2 bg-yellow-100 text-yellow-800 text-xs font-semibold">
              {statistics.totalReviews} {t("reviews.reviews")}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-4 sm:p-6 pt-1">
          {/* Average rating */}
          <div className="flex flex-col md:flex-row items-center gap-4 sm:gap-6">
            <div className="text-center bg-white rounded-xl p-4 shadow-xs border border-gray-200/80 min-w-[150px] w-full md:w-auto">
              <div className="text-3xl font-extrabold bg-gradient-to-r from-yellow-500 to-amber-600 bg-clip-text text-transparent mb-1">
                {statistics.averageRating.toFixed(1)}
              </div>
              <div className="flex items-center justify-center gap-1 mb-1.5 text-yellow-400">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.floor(statistics.averageRating)
                        ? "fill-current"
                        : i < statistics.averageRating
                        ? "fill-current opacity-50"
                        : "text-gray-300"
                    }`}
                  />
                ))}
              </div>
              <p className="text-xs font-bold text-gray-700">{t("reviews.averageRating")}</p>
              <p className="text-xs text-gray-500 mt-0.5">{t("reviews.basedOnReviews", { count: statistics.totalReviews })}</p>
            </div>
            
            <Separator orientation="vertical" className="hidden md:block h-24" />
            
            {/* Rating distribution */}
            <div className="flex-1 space-y-2 w-full">
              {[5, 4, 3, 2, 1].map((rating) => {
                const count = statistics.ratingCounts[rating] || 0
                const percentage = statistics.totalReviews > 0 ? (count / statistics.totalReviews) * 100 : 0
                
                return (
                  <div key={rating} className="flex items-center gap-2 group cursor-pointer hover:bg-white/70 rounded-lg p-1.5 transition-all">
                    <span className="text-xs font-bold w-4 text-gray-700">{rating}</span>
                    <Star className="w-3.5 h-3.5 text-yellow-400 fill-current shrink-0" />
                    <div className="flex-1 bg-gray-200/80 rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-2 rounded-full transition-all duration-500 ${
                          rating >= 4 ? "bg-gradient-to-r from-emerald-500 to-green-500" :
                          rating >= 3 ? "bg-gradient-to-r from-yellow-400 to-amber-500" :
                          "bg-gradient-to-r from-orange-400 to-rose-500"
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-gray-700 min-w-[50px] text-end">
                      {count} ({percentage.toFixed(0)}%)
                    </span>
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
      <Card className="bg-white border border-gray-200/80 rounded-xl shadow-xs">
        <CardContent className="p-3.5">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center shrink-0">
                <Filter className="w-4 h-4 text-yellow-700" />
              </div>
              <div>
                <span className="text-xs font-bold text-gray-900 block">{t("reviews.filterReviews")}</span>
                <span className="text-xs text-gray-500">{t("reviews.selectRating")}</span>
              </div>
            </div>
            <Select value={selectedRating?.toString() || "all"} onValueChange={handleRatingFilter}>
              <SelectTrigger className="w-56 border border-gray-200 hover:border-yellow-400 transition-colors text-sm rounded-lg">
                <SelectValue placeholder={t("reviews.allRatings")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{t("reviews.allRatings")}</span>
                    <Badge variant="outline" className="text-xs">{statistics.totalReviews}</Badge>
                  </div>
                </SelectItem>
                {[5, 4, 3, 2, 1].map((rating) => (
                  <SelectItem key={rating} value={rating.toString()}>
                    <div className="flex items-center gap-2">
                      <div className="flex text-yellow-400">
                        {[...Array(rating)].map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-current" />
                        ))}
                      </div>
                      <span className="text-sm font-medium">{rating} {rating > 1 ? t("reviews.stars") : t("reviews.star")}</span>
                      <Badge variant="outline" className="ms-auto text-xs">
                        {statistics.ratingCounts[rating] || 0}
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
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
          <CardContent className="p-4 text-center">
            <p className="text-red-600 text-sm">{t("reviews.errorLoadingReviews")}</p>
            <Button
              onClick={() => {
                dispatch(fetchProductReviews({ productId, page: 0, size: 3, reset: true }))
                dispatch(fetchProductReviewStatistics(productId))
              }}
              className="mt-3 text-sm"
              size="sm"
            >
              {t("reviews.retry")}
            </Button>
          </CardContent>
        </Card>
      )
    }

    if (reviews.length === 0) {
      const message = selectedRating 
        ? t("reviews.noReviewsWithRating", { 
            rating: selectedRating, 
            stars: selectedRating > 1 ? t("reviews.stars") : t("reviews.star")
          })
        : t("reviews.noReviewsFound")
      
      return (
        <Card>
          <CardContent className="p-4 text-center">
            <MessageSquare className="w-10 h-10 text-gray-400 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-gray-900 mb-2">{message}</h3>
            {selectedRating && (
              <Button
                onClick={() => handleRatingFilter("all")}
                variant="outline"
                className="mt-2 text-sm"
                size="sm"
              >
                {t("reviews.viewAllReviews")}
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
    <div className="w-full max-w-4xl space-y-6">
      {/* Statistics */}
      {showStatistics && renderStatistics()}
      
      {/* Filter - Only show when there are reviews */}
      {reviews.length > 0 && renderFilter()}
      
      {/* Reviews */}
      <div>
        {reviews.length > 0 && (
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-yellow-600" />
              {selectedRating 
                ? (isRTL ? `تقييمات ${selectedRating} نجوم` : `Avis ${selectedRating} étoile${selectedRating > 1 ? "s" : ""}`)
                : (isRTL ? "جميع التقييمات" : "Tous les avis")
              }
              <Badge variant="secondary" className="ms-2 bg-yellow-100 text-yellow-800 text-xs font-semibold">
                {totalElements} {t("reviews.reviews")}
              </Badge>
            </h3>
            {(statistics && statistics.totalReviews > 0) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowStatistics(!showStatistics)}
                className="hover:bg-yellow-50 text-xs font-medium"
              >
                {showStatistics ? t("reviews.hideStatistics") : t("reviews.showStatistics")}
              </Button>
            )}
          </div>
        )}
        
        {renderReviews()}
      </div>

    </div>
  )
}
