"use client"

import React, { useState } from "react"
import { Star, Shield, User, ThumbsUp, MessageCircle, CheckCircle2 } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useTranslation } from "react-i18next"
import type { Review } from "@/types/review"

interface ReviewCardProps {
  review: Review
  showProductName?: boolean
}

export default function ReviewCard({ review, showProductName = false }: ReviewCardProps) {
  const { t, i18n } = useTranslation()
  const isRTL = i18n.language === "ar"
  const [isExpanded, setIsExpanded] = useState(false)
  const [helpful, setHelpful] = useState(0)

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString(isRTL ? "ar-DZ" : "fr-FR", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    } catch {
      return dateString
    }
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  const getRatingColor = (rating: number) => {
    if (rating >= 4) return "from-green-400 to-green-600"
    if (rating >= 3) return "from-yellow-400 to-yellow-600"
    return "from-orange-400 to-orange-600"
  }

  const getRatingLabel = (rating: number) => {
    if (rating === 5) return t("reviews.excellent")
    if (rating === 4) return t("reviews.veryGood")
    if (rating === 3) return t("reviews.good")
    if (rating === 2) return t("reviews.average")
    return t("reviews.disappointing")
  }

  const shouldTruncate = review.comment.length > 200
  const displayComment = shouldTruncate && !isExpanded
    ? review.comment.slice(0, 200) + "..."
    : review.comment

  return (
    <Card className="bg-white border border-gray-200 hover:shadow-md hover:border-gray-300 transition-all duration-300 group rounded-2xl overflow-hidden">
      <CardContent className="p-4 sm:p-5">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-start gap-3">
            <div className={`w-10 h-10 bg-gradient-to-br ${getRatingColor(review.rating)} rounded-full flex items-center justify-center shadow-xs shrink-0`}>
              <span className="text-white font-bold text-xs">{getInitials(review.customerName)}</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                <h4 className="font-bold text-gray-900 text-sm sm:text-base">{review.customerName}</h4>
                {review.verified && (
                  <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-200 text-xs py-0 px-2 font-medium">
                    <CheckCircle2 className="w-3 h-3 me-1 shrink-0" />
                    {t("reviews.verified")}
                  </Badge>
                )}
              </div>
              <p className="text-xs text-gray-500">{formatDate(review.createdAt)}</p>
              {showProductName && (
                <p className="text-xs text-gray-600 mt-0.5">
                  {t("reviews.productLabel")} <span className="font-medium text-gray-800">{review.productName}</span>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Rating */}
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <div className="flex items-center gap-0.5 text-yellow-400">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-4 h-4 transition-all ${
                  i < review.rating
                    ? "fill-current drop-shadow-xs"
                    : "text-gray-200"
                }`}
              />
            ))}
          </div>
          <Badge variant="outline" className={`font-bold text-xs py-0.5 px-2 rounded-md ${
            review.rating >= 4 ? "text-emerald-700 border-emerald-300 bg-emerald-50" :
            review.rating >= 3 ? "text-yellow-700 border-yellow-300 bg-yellow-50" :
            "text-rose-700 border-rose-300 bg-rose-50"
          }`}>
            {getRatingLabel(review.rating)}
          </Badge>
          <span className="text-xs font-bold text-gray-500" dir="ltr">{review.rating}/5</span>
        </div>

        {/* Review content */}
        <div className="space-y-2">
          <div className="bg-gray-50/80 rounded-xl p-3.5 border border-gray-100">
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap text-sm">
              {displayComment}
            </p>
            {shouldTruncate && (
              <button
                type="button"
                onClick={() => setIsExpanded(!isExpanded)}
                className="text-yellow-600 hover:text-yellow-700 text-xs font-bold mt-2 inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                {isExpanded ? t("reviews.seeLess") : t("reviews.seeMore")}
              </button>
            )}
          </div>

          {/* Interaction footer */}
          <div className="flex items-center justify-between pt-1 text-xs">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setHelpful(helpful + 1)}
                className="flex items-center gap-1.5 text-gray-600 hover:text-yellow-600 transition-colors group/btn cursor-pointer font-medium"
              >
                <ThumbsUp className="w-3.5 h-3.5 group-hover/btn:scale-110 transition-transform shrink-0" />
                <span>{t("reviews.helpful")} {helpful > 0 && `(${helpful})`}</span>
              </button>
              <button
                type="button"
                className="flex items-center gap-1.5 text-gray-600 hover:text-yellow-600 transition-colors group/btn cursor-pointer font-medium"
              >
                <MessageCircle className="w-3.5 h-3.5 group-hover/btn:scale-110 transition-transform shrink-0" />
                <span>{t("reviews.reply")}</span>
              </button>
            </div>

            {review.verified && (
              <div className="flex items-center gap-1.5 text-gray-500 font-medium">
                <Shield className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                <span>{t("reviews.verifiedPurchase")}</span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
