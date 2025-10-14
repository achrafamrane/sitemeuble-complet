"use client"
import { useClientService } from "@/hooks/useClientService"

interface CompanyDescriptionProps {
  className?: string
  fallbackText?: string
}

export default function CompanyDescription({ 
  className = "", 
  fallbackText = "Depuis plus de 20 ans, Amrane Meuble vous propose une collection exclusive de meubles de luxe. Nous combinons élégance, confort et qualité pour transformer votre intérieur en un espace unique."
}: CompanyDescriptionProps) {
  const { clientService, loading } = useClientService()

  if (loading) {
    return (
      <div className={`animate-pulse ${className}`}>
        <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
      </div>
    )
  }

  const description = clientService?.experienceDescription || fallbackText

  return (
    <p className={`text-gray-600 leading-relaxed ${className}`}>
      {description}
    </p>
  )
}
