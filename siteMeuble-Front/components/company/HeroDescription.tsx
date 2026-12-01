"use client"
import { useClientService } from "@/hooks/useClientService"
import { useTranslation } from "react-i18next"

interface HeroDescriptionProps {
  className?: string
  fallbackText?: string
}

export default function HeroDescription({ 
  className = "text-lg text-gray-600 mb-8 max-w-2xl mx-auto",
  fallbackText = "Depuis plus de 20 ans, Amrane Meuble vous propose une collection exclusive de meubles de luxe. Nous combinons élégance, confort et qualité pour transformer votre intérieur en un espace unique."
}: HeroDescriptionProps) {
  const { clientService, loading } = useClientService()
  const { i18n } = useTranslation()
  const isArabic = i18n.language === "ar"

  if (loading) {
    return (
      <div className={`animate-pulse ${className}`}>
        <div className="h-6 bg-gray-200 rounded w-full mb-2"></div>
        <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
        <div className="h-6 bg-gray-200 rounded w-1/2"></div>
      </div>
    )
  }

  const description = (isArabic && clientService?.experienceDescriptionAr?.trim()
    ? clientService.experienceDescriptionAr
    : clientService?.experienceDescription) || fallbackText

  return (
    <p className={className}>
      {description}
    </p>
  )
}
