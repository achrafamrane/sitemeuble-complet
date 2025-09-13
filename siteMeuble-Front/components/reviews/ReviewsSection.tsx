"use client"

import React, { useState } from "react"
import { useTranslation } from "react-i18next"
import { MessageSquare, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import ReviewForm from "./ReviewForm"
import ReviewList from "./ReviewList"

interface ReviewsSectionProps {
  productId: string
  productName: string
}

export default function ReviewsSection({ productId, productName }: ReviewsSectionProps) {
  const { t } = useTranslation()
  const [showReviewForm, setShowReviewForm] = useState(false)

  return (
    <div className="w-full space-y-8">
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <MessageSquare className="w-6 h-6 text-yellow-500" />
          <h2 className="text-2xl font-bold text-gray-900">Avis clients</h2>
        </div>
        <Button
          onClick={() => setShowReviewForm(!showReviewForm)}
          className="bg-yellow-500 hover:bg-yellow-600 text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          {showReviewForm ? t("common.cancel") : t("reviews.writeReview")}
        </Button>
      </div>

      {/* Review Form */}
      {showReviewForm && (
        <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200">
          <CardContent className="p-6">
            <ReviewForm
              productId={productId}
              productName={productName}
              onSuccess={() => setShowReviewForm(false)}
            />
          </CardContent>
        </Card>
      )}

      {/* Reviews List */}
      <ReviewList productId={productId} productName={productName} />
    </div>
  )
}
