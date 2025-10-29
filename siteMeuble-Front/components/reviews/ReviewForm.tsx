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
  const { t } = useTranslation()
  const dispatch = useDispatch<AppDispatch>()
  const { submitting, error } = useSelector((state: RootState) => state.reviews)

  const [formData, setFormData] = useState<ReviewFormData>({
    productId,
    customerName: "",
    customerEmail: "",
    rating: 0,
    comment: "",
  })

  const [errors, setErrors] = useState<Partial<ReviewFormData>>({})

  const handleInputChange = (field: keyof ReviewFormData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }))
    }
  }

  const validateForm = (): boolean => {
    const newErrors: Partial<ReviewFormData> = {}

    if (!formData.customerName.trim()) {
      newErrors.customerName = t("validation.nameRequired")
    }

    if (!formData.customerEmail.trim()) {
      newErrors.customerEmail = "L'email est obligatoire"
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.customerEmail)) {
      newErrors.customerEmail = "L'email n'est pas valide"
    }

    if (formData.rating === 0) {
      newErrors.rating = "Veuillez sélectionner une note"
    }

    if (!formData.comment.trim()) {
      newErrors.comment = t("validation.commentRequired")
    } else if (formData.comment.trim().length < 10) {
      newErrors.comment = "Le commentaire doit contenir au moins 10 caractères"
    } else if (formData.comment.trim().length > 1000) {
      newErrors.comment = "Le commentaire ne peut pas dépasser 1000 caractères"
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
      toast.success("Votre avis a été soumis avec succès et sera publié après modération")
      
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
    if (rating === 5) return "Excellent !"
    if (rating === 4) return "Très bien"
    if (rating === 3) return "Bien"
    if (rating === 2) return "Moyen"
    if (rating === 1) return "Décevant"
    return "Sélectionnez une note"
  }

  const renderStars = () => {
    return (
      <div className="space-y-3">
        <div className="flex items-center space-x-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => handleInputChange("rating", star)}
              className="focus:outline-none transform transition-all hover:scale-110 active:scale-95"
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
              formData.rating >= 4 ? "bg-green-50 text-green-700 border-green-300" :
              formData.rating >= 3 ? "bg-yellow-50 text-yellow-700 border-yellow-300" :
              "bg-orange-50 text-orange-700 border-orange-300"
            }`}>
              {formData.rating}/5
            </Badge>
            <span className="text-sm font-medium text-gray-700">
              {getRatingLabel(formData.rating)}
            </span>
          </div>
        )}
      </div>
    )
  }

  return (
    <Card className="w-full max-w-2xl border-2 border-blue-100 shadow-lg">
      <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-blue-100">
        <CardTitle className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center shadow-md">
            <Star className="w-5 h-5 text-white fill-current" />
          </div>
          <div>
            <span className="text-xl font-bold text-gray-900 block">Laisser un avis</span>
            <span className="text-sm font-normal text-gray-600">{productName}</span>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="customerName">Nom complet *</Label>
            <Input
              id="customerName"
              type="text"
              value={formData.customerName}
              onChange={(e) => handleInputChange("customerName", e.target.value)}
              placeholder={t("orderForm.fullName")}
              className={errors.customerName ? "border-red-500" : ""}
            />
            {errors.customerName && (
              <p className="text-sm text-red-600 flex items-center">
                <AlertCircle className="w-4 h-4 mr-1" />
                {errors.customerName}
              </p>
            )}
          </div>

          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="customerEmail">Email *</Label>
            <Input
              id="customerEmail"
              type="email"
              value={formData.customerEmail}
              onChange={(e) => handleInputChange("customerEmail", e.target.value)}
              placeholder={t("orderForm.emailPlaceholder")}
              className={errors.customerEmail ? "border-red-500" : ""}
            />
            {errors.customerEmail && (
              <p className="text-sm text-red-600 flex items-center">
                <AlertCircle className="w-4 h-4 mr-1" />
                {errors.customerEmail}
              </p>
            )}
          </div>

          {/* Rating */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Votre note *</Label>
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-4 border-2 border-gray-200">
              {renderStars()}
            </div>
            {errors.rating && (
              <p className="text-sm text-red-600 flex items-center">
                <AlertCircle className="w-4 h-4 mr-1" />
                {errors.rating}
              </p>
            )}
          </div>

          {/* Comment */}
          <div className="space-y-2">
            <Label htmlFor="comment">Commentaire *</Label>
            <Textarea
              id="comment"
              value={formData.comment}
              onChange={(e) => handleInputChange("comment", e.target.value)}
              placeholder={t("reviews.commentPlaceholder")}
              rows={4}
              maxLength={1000}
              className={errors.comment ? "border-red-500" : ""}
            />
            <div className="flex justify-between items-center">
              {errors.comment && (
                <p className="text-sm text-red-600 flex items-center">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.comment}
                </p>
              )}
              <p className="text-sm text-gray-500 ml-auto">
                {formData.comment.length}/1000 caractères
              </p>
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600 flex items-center">
                <AlertCircle className="w-4 h-4 mr-2" />
                {error}
              </p>
            </div>
          )}

          {/* Submit button */}
          <div className="pt-4 border-t border-gray-200">
            <Button
              type="submit"
              disabled={submitting}
              className="w-full h-12 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all transform hover:scale-[1.02] active:scale-[0.98]"
            >
              {submitting ? (
                <div className="flex items-center space-x-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Envoi en cours...</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Send className="w-5 h-5" />
                  <span>Publier mon avis</span>
                </div>
              )}
            </Button>
            <p className="text-xs text-gray-500 text-center mt-3">
              Votre avis sera publié après modération par notre équipe
            </p>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
