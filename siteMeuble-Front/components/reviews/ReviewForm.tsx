"use client"

import React, { useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useTranslation } from "react-i18next"
import { Star, Send, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { submitReview } from "@/store/slices/reviewsSlice"
import type { RootState, AppDispatch } from "@/store/store"
import type { ReviewFormData } from "@/types/review"

interface ReviewFormProps {
  productId: string
  productName: string
  onSuccess?: () => void
}

export default function ReviewForm({ productId, productName, onSuccess }: ReviewFormProps) {
  const { t, i18n } = useTranslation()
  const isRTL = i18n.language === "ar"
  const dispatch = useDispatch<AppDispatch>()
  const { submitting, error } = useSelector((state: RootState) => state.reviews)

  const [formData, setFormData] = useState<ReviewFormData>({
    productId,
    customerName: "",
    customerEmail: "",
    rating: 0,
    comment: "",
  })

  const [errors, setErrors] = useState<Partial<Record<keyof ReviewFormData, string>>>({})

  const handleInputChange = (field: keyof ReviewFormData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }))
    }
  }

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof ReviewFormData, string>> = {}

    if (!formData.customerName.trim()) {
      newErrors.customerName = t("validation.nameRequired")
    }

    if (!formData.customerEmail.trim()) {
      newErrors.customerEmail = t("validation.emailRequired")
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.customerEmail)) {
      newErrors.customerEmail = t("validation.emailInvalid")
    }

    if (formData.rating === 0) {
      newErrors.rating = t("reviews.pleaseSelectRating")
    }

    if (!formData.comment.trim()) {
      newErrors.comment = t("validation.commentRequired")
    } else if (formData.comment.trim().length < 10) {
      newErrors.comment = t("reviews.commentMinLength")
    } else if (formData.comment.trim().length > 1000) {
      newErrors.comment = t("reviews.commentMaxLength")
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    try {
      await dispatch(submitReview(formData)).unwrap()
      toast.success(t("reviews.reviewSubmitted"))
      
      // Reset form
      setFormData({
        productId,
        customerName: "",
        customerEmail: "",
        rating: 0,
        comment: "",
      })
      
      onSuccess?.()
    } catch (error) {
      toast.error(error as string)
    }
  }

  const getRatingLabel = (rating: number) => {
    if (rating === 5) return t("reviews.excellent")
    if (rating === 4) return t("reviews.veryGood")
    if (rating === 3) return t("reviews.good")
    if (rating === 2) return t("reviews.average")
    if (rating === 1) return t("reviews.disappointing")
    return t("reviews.selectRatingPlaceholder")
  }

  const renderStars = () => {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => handleInputChange("rating", star)}
              className="focus:outline-none transform transition-all hover:scale-110 active:scale-95 cursor-pointer"
            >
              <Star
                className={`w-8 h-8 transition-all duration-200 ${
                  star <= formData.rating
                    ? "text-yellow-400 fill-current drop-shadow-md"
                    : "text-gray-300 hover:text-yellow-300"
                }`}
              />
            </button>
          ))}
        </div>
        {formData.rating > 0 && (
          <div className="flex items-center gap-2">
            <Badge variant="outline" className={`${
              formData.rating >= 4 ? "bg-emerald-50 text-emerald-700 border-emerald-300" :
              formData.rating >= 3 ? "bg-yellow-50 text-yellow-700 border-yellow-300" :
              "bg-rose-50 text-rose-700 border-rose-300"
            } font-bold text-xs py-0.5 px-2`}>
              {formData.rating}/5
            </Badge>
            <span className="text-sm font-semibold text-gray-700">
              {getRatingLabel(formData.rating)}
            </span>
          </div>
        )}
      </div>
    )
  }

  return (
    <Card className="w-full max-w-2xl border border-yellow-200/90 shadow-md rounded-2xl overflow-hidden bg-white" dir={isRTL ? "rtl" : "ltr"}>
      <CardHeader className="bg-gradient-to-r from-amber-50/80 to-yellow-50/80 border-b border-yellow-100 p-4 sm:p-6">
        <CardTitle className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-amber-600 rounded-xl flex items-center justify-center shadow-xs shrink-0">
            <Star className="w-5 h-5 text-white fill-current" />
          </div>
          <div>
            <span className="text-lg sm:text-xl font-bold text-gray-900 block">{t("reviews.leaveReview")}</span>
            <span className="text-xs sm:text-sm font-medium text-gray-600">{productName}</span>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 sm:p-6 pt-5">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Name */}
          <div className="space-y-1.5">
            <Label htmlFor="customerName" className="text-xs sm:text-sm font-bold text-gray-800">
              {t("reviews.fullName")} <span className="text-red-500">*</span>
            </Label>
            <Input
              id="customerName"
              type="text"
              value={formData.customerName}
              onChange={(e) => handleInputChange("customerName", e.target.value)}
              placeholder={t("orderForm.fullName")}
              className={`rounded-xl ${errors.customerName ? "border-red-500" : ""}`}
            />
            {errors.customerName && (
              <p className="text-xs text-red-600 flex items-center gap-1 mt-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                {errors.customerName}
              </p>
            )}
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <Label htmlFor="customerEmail" className="text-xs sm:text-sm font-bold text-gray-800">
              {t("reviews.email")} <span className="text-red-500">*</span>
            </Label>
            <Input
              id="customerEmail"
              type="email"
              value={formData.customerEmail}
              onChange={(e) => handleInputChange("customerEmail", e.target.value)}
              placeholder={t("orderForm.emailPlaceholder")}
              className={`rounded-xl ${errors.customerEmail ? "border-red-500" : ""}`}
            />
            {errors.customerEmail && (
              <p className="text-xs text-red-600 flex items-center gap-1 mt-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                {errors.customerEmail}
              </p>
            )}
          </div>

          {/* Rating */}
          <div className="space-y-2">
            <Label className="text-xs sm:text-sm font-bold text-gray-800">
              {t("reviews.yourRating")} <span className="text-red-500">*</span>
            </Label>
            <div className="bg-gray-50/80 rounded-xl p-4 border border-gray-200">
              {renderStars()}
            </div>
            {errors.rating && (
              <p className="text-xs text-red-600 flex items-center gap-1 mt-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                {errors.rating}
              </p>
            )}
          </div>

          {/* Comment */}
          <div className="space-y-1.5">
            <Label htmlFor="comment" className="text-xs sm:text-sm font-bold text-gray-800">
              {t("reviews.comment")} <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="comment"
              value={formData.comment}
              onChange={(e) => handleInputChange("comment", e.target.value)}
              placeholder={t("reviews.commentPlaceholder")}
              rows={4}
              maxLength={1000}
              className={`rounded-xl ${errors.comment ? "border-red-500" : ""}`}
            />
            <div className="flex justify-between items-center text-xs">
              {errors.comment ? (
                <p className="text-red-600 flex items-center gap-1 font-medium">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  {errors.comment}
                </p>
              ) : <div />}
              <p className="text-gray-400 ms-auto font-mono">
                {formData.comment.length}/1000 {t("reviews.characters")}
              </p>
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl">
              <p className="text-xs sm:text-sm text-red-600 flex items-center gap-1.5 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </p>
            </div>
          )}

          {/* Submit button */}
          <div className="pt-4 border-t border-gray-100">
            <Button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-yellow-500 via-amber-500 to-yellow-600 hover:from-yellow-600 hover:to-amber-700 text-white font-bold shadow-md hover:shadow-lg transition-all transform hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
            >
              {submitting ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>{t("reviews.publishing")}</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Send className={`w-4 h-4 ${isRTL ? "rotate-180" : ""}`} />
                  <span>{t("reviews.publishReview")}</span>
                </div>
              )}
            </Button>
            <p className="text-xs text-gray-500 text-center mt-3 font-medium">
              {t("reviews.moderationNotice")}
            </p>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
