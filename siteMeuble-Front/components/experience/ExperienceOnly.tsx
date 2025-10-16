"use client"
import { useExperience } from "@/hooks/useExperience"
import { Award } from "lucide-react"

interface ExperienceOnlyProps {
  className?: string
  showDescription?: boolean
  variant?: "badge" | "text" | "card"
}

export default function ExperienceOnly({ 
  className = "",
  showDescription = true,
  variant = "text"
}: ExperienceOnlyProps) {
  const { experience, loading, error } = useExperience()

  if (loading) {
    return (
      <div className={`animate-pulse ${className}`}>
        {variant === "badge" ? (
          <div className="h-6 bg-gray-200 rounded-full w-20"></div>
        ) : variant === "card" ? (
          <div className="h-16 bg-gray-200 rounded-lg"></div>
        ) : (
          <div className="h-4 bg-gray-200 rounded w-32"></div>
        )}
      </div>
    )
  }

  if (error || !experience) {
    return (
      <div className={className}>
        {variant === "badge" ? (
          <div className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
            <Award className="w-4 h-4 mr-1" />
            20+ ans
          </div>
        ) : variant === "card" ? (
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Award className="w-5 h-5 text-blue-600" />
              <span className="font-semibold text-blue-800">20+ ans d'expérience</span>
            </div>
            <p className="text-blue-700 text-sm">
              Nous nous engageons à fournir des meubles de qualité exceptionnelle.
            </p>
          </div>
        ) : (
          <div>
            <div className="text-lg font-semibold text-gray-900">
              20+ ans d'expérience
            </div>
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

  const experienceYears = experience.experienceYears || 0
  const experienceDescription = experience.experienceDescription || 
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

  if (variant === "card") {
    return (
      <div className={`bg-blue-50 rounded-lg p-4 ${className}`}>
        <div className="flex items-center space-x-2 mb-2">
          <Award className="w-5 h-5 text-blue-600" />
          <span className="font-semibold text-blue-800">
            {experienceYears > 0 ? `${experienceYears}+ ans` : '20+ ans'} d'expérience
          </span>
        </div>
        {showDescription && (
          <p className="text-blue-700 text-sm">
            {experienceDescription}
          </p>
        )}
      </div>
    )
  }

  // Text variant (default)
  return (
    <div className={className}>
      <div className="text-lg font-semibold text-gray-900">
        {experienceYears > 0 ? `${experienceYears}+ ans` : '20+ ans'} d'expérience
      </div>
      {showDescription && (
        <p className="text-gray-600">
          {experienceDescription}
        </p>
      )}
    </div>
  )
}
