"use client"
import { useClientService } from "@/hooks/useClientService"
import { Award } from "lucide-react"

interface ExperienceDisplayProps {
  className?: string
  showYears?: boolean
  showDescription?: boolean
  variant?: "badge" | "simple" | "minimal"
}

export default function ExperienceDisplay({ 
  className = "",
  showYears = true,
  showDescription = true,
  variant = "simple"
}: ExperienceDisplayProps) {
  const { clientService, loading, error } = useClientService()

  if (loading) {
    return (
      <div className={`animate-pulse ${className}`}>
        {variant === "badge" ? (
          <div className="h-8 bg-gray-200 rounded-full w-24"></div>
        ) : (
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded w-1/3"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
          </div>
        )}
      </div>
    )
  }

  if (error || !clientService) {
    return (
      <div className={className}>
        {variant === "badge" ? (
          <div className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
            <Award className="w-4 h-4 mr-1" />
            20+ ans
          </div>
        ) : (
          <div>
            {showYears && (
              <div className="text-lg font-semibold text-gray-900 mb-2">
                20+ ans d'expérience
              </div>
            )}
            {showDescription && (
              <p className="text-gray-600">
                Nous nous engageons à fournir des meubles de qualité exceptionnelle.
              </p>
            )}
          </div>
        )}
      </div>
    )
  }

  const experienceYears = clientService.experienceYears || 0
  const experienceDescription = clientService.experienceDescription || 
    "Nous nous engageons à fournir des meubles de qualité exceptionnelle."

  if (variant === "badge") {
    return (
      <div className={className}>
        <div className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
          <Award className="w-4 h-4 mr-1" />
          {experienceYears > 0 ? `${experienceYears}+ ans` : '20+ ans'}
        </div>
      </div>
    )
  }

  if (variant === "minimal") {
    return (
      <div className={className}>
        {showYears && experienceYears > 0 && (
          <div className="text-sm text-gray-600">
            {experienceYears} ans d'expérience
          </div>
        )}
      </div>
    )
  }

  // Simple variant (default)
  return (
    <div className={className}>
      {showYears && experienceYears > 0 && (
        <div className="text-lg font-semibold text-gray-900 mb-2">
          {experienceYears} ans d'expérience
        </div>
      )}
      {showDescription && (
        <p className="text-gray-600">
          {experienceDescription}
        </p>
      )}
    </div>
  )
}
