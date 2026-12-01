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
  const { t, i18n } = useTranslation()
  const isRTL = i18n.language === "ar"
  const [showReviewForm, setShowReviewForm] = useState(false)

  return (
    <div className="w-full space-y-8" dir={isRTL ? "rtl" : "ltr"}>
      {/* Section Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-yellow-100 text-yellow-700 flex items-center justify-center shrink-0 shadow-xs">
            <MessageSquare className="w-5 h-5 text-yellow-600" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
              {t("reviews.customerReviews")}
            </h2>
            <p className="text-xs sm:text-sm text-gray-500">
              {productName}
            </p>
          </div>
        </div>
        <Button
          onClick={() => setShowReviewForm(!showReviewForm)}
          className="rounded-xl font-bold shadow-md hover:shadow-lg transition-all"
        >
          <Plus className={`w-4 h-4 me-2 transition-transform duration-200 ${showReviewForm ? "rotate-45" : ""}`} />
          {showReviewForm ? t("common.cancel") : t("reviews.writeReview")}
        </Button>
      </div>

      {/* Review Form */}
      {showReviewForm && (
        <Card className="bg-gradient-to-r from-yellow-50/70 via-amber-50/40 to-orange-50/60 border border-yellow-200/80 rounded-2xl shadow-sm overflow-hidden">
          <CardContent className="p-4 sm:p-6">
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
