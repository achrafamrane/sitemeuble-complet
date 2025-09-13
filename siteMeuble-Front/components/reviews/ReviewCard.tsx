"use client"

import React from "react"
import { Star, Shield, User } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { Review } from "@/types/review"

interface ReviewCardProps {
  review: Review
}

export default function ReviewCard({ review }: ReviewCardProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  return (
    <Card className="bg-white border border-gray-200 hover:shadow-md transition-shadow duration-200">
      <CardContent className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-white" />
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">{review.customerName}</h4>
              <p className="text-sm text-gray-500">{formatDate(review.createdAt)}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {/* Rating */}
            <div className="flex items-center space-x-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i < review.rating
                      ? "text-yellow-400 fill-current"
                      : "text-gray-300"
                  }`}
                />
              ))}
            </div>
            
            {/* Verified badge */}
            {review.verified && (
              <Badge variant="secondary" className="bg-green-100 text-green-800 text-xs">
                <Shield className="w-3 h-3 mr-1" />
                Vérifié
              </Badge>
            )}
          </div>
        </div>

        {/* Review content */}
        <div className="space-y-3">
          <p className="text-gray-700 leading-relaxed">{review.comment}</p>
          
          {/* Rating badge */}
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="text-yellow-600 border-yellow-200">
              {review.rating}/5 étoiles
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
