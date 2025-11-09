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
  const { t } = useTranslation()
  const [isExpanded, setIsExpanded] = useState(false)
  const [helpful, setHelpful] = useState(0)

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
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
    if (rating === 5) return "Excellent"
    if (rating === 4) return "Très bien"
    if (rating === 3) return "Bien"
    if (rating === 2) return "Moyen"
    return "Décevant"
  }

  const shouldTruncate = review.comment.length > 200
  const displayComment = shouldTruncate && !isExpanded
    ? review.comment.slice(0, 200) + "..."
    : review.comment

  return (
    <Card className="bg-white border border-gray-200 hover:shadow-md hover:border-gray-300 transition-all duration-300 group">
      <CardContent className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-start space-x-3">
            <div className={`w-10 h-10 bg-gradient-to-br ${getRatingColor(review.rating)} rounded-full flex items-center justify-center shadow-sm`}>
              <span className="text-white font-bold text-xs">{getInitials(review.customerName)}</span>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-0.5">
                <h4 className="font-semibold text-gray-900 text-base">{review.customerName}</h4>
                {review.verified && (
                  <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-200 text-xs">
                    <CheckCircle2 className="w-2.5 h-2.5 mr-1" />
                    Vérifié
                  </Badge>
                )}
              </div>
              <p className="text-xs text-gray-500">{formatDate(review.createdAt)}</p>
              {showProductName && (
                <p className="text-xs text-gray-600 mt-0.5">
                  Produit: <span className="font-medium">{review.productName}</span>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Rating */}
        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center space-x-0.5">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-4 h-4 transition-all ${
                  i < review.rating
                    ? "text-yellow-400 fill-current drop-shadow-sm"
                    : "text-gray-300"
                }`}
              />
            ))}
          </div>
          <Badge variant="outline" className={`font-semibold text-xs ${
            review.rating >= 4 ? "text-green-700 border-green-300 bg-green-50" :
            review.rating >= 3 ? "text-yellow-700 border-yellow-300 bg-yellow-50" :
            "text-orange-700 border-orange-300 bg-orange-50"
          }`}>
            {getRatingLabel(review.rating)}
          </Badge>
          <span className="text-xs font-medium text-gray-600">{review.rating}/5</span>
        </div>

        {/* Review content */}
        <div className="space-y-2">
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-md p-3 border border-gray-200">
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap text-sm">
              {displayComment}
            </p>
            {shouldTruncate && (
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="text-blue-600 hover:text-blue-700 text-xs font-medium mt-1.5 flex items-center gap-1 transition-colors"
              >
                {isExpanded ? t("reviews.seeLess") : t("reviews.seeMore")}
              </button>
            )}
          </div>

          {/* Interaction footer */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setHelpful(helpful + 1)}
                className="flex items-center gap-1.5 text-xs text-gray-600 hover:text-blue-600 transition-colors group/btn"
              >
                <ThumbsUp className="w-3.5 h-3.5 group-hover/btn:scale-110 transition-transform" />
                <span>Utile {helpful > 0 && `(${helpful})`}</span>
              </button>
              <button className="flex items-center gap-1.5 text-xs text-gray-600 hover:text-blue-600 transition-colors group/btn">
                <MessageCircle className="w-3.5 h-3.5 group-hover/btn:scale-110 transition-transform" />
                <span>Répondre</span>
              </button>
            </div>

            {review.verified && (
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <Shield className="w-3.5 h-3.5 text-blue-500" />
                <span>Achat vérifié</span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
