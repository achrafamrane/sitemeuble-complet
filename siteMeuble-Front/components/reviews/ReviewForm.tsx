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

  const renderStars = () => {
    return (
      <div className="flex items-center space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => handleInputChange("rating", star)}
            className="focus:outline-none"
          >
            <Star
              className={`w-6 h-6 transition-colors ${
                star <= formData.rating
                  ? "text-yellow-400 fill-current"
                  : "text-gray-300 hover:text-yellow-300"
              }`}
            />
          </button>
        ))}
        {formData.rating > 0 && (
          <span className="ml-2 text-sm text-gray-600">
            {formData.rating} étoile{formData.rating > 1 ? "s" : ""}
          </span>
        )}
      </div>
    )
  }

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Star className="w-5 h-5 text-yellow-500" />
          <span>Laisser un avis pour "{productName}"</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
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
          <div className="space-y-2">
            <Label>Note *</Label>
            {renderStars()}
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
          <Button
            type="submit"
            disabled={submitting}
            className="w-full bg-yellow-500 hover:bg-yellow-600 text-white"
          >
            {submitting ? (
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Envoi en cours...</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Send className="w-4 h-4" />
                <span>Publier l'avis</span>
              </div>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
