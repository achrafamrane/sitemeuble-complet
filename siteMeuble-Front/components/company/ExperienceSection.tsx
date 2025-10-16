"use client"
import { useClientService } from "@/hooks/useClientService"
import { Award, Calendar, Users, Star, TrendingUp, Shield } from "lucide-react"

interface ExperienceSectionProps {
  className?: string
  showStats?: boolean
  showDescription?: boolean
  variant?: "default" | "compact" | "detailed"
}

export default function ExperienceSection({ 
  className = "",
  showStats = true,
  showDescription = true,
  variant = "default"
}: ExperienceSectionProps) {
  const { clientService, loading, error } = useClientService()

  if (loading) {
    return (
      <div className={`animate-pulse ${className}`}>
        <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
        <div className="space-y-3">
          <div className="h-4 bg-gray-200 rounded w-full"></div>
          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
        {showStats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        )}
      </div>
    )
  }

  if (error || !clientService) {
    return (
      <div className={`bg-gray-50 rounded-lg p-6 ${className}`}>
        <h3 className="text-xl font-semibold text-gray-800 mb-3 flex items-center">
          <Award className="w-6 h-6 mr-2 text-blue-600" />
          Notre Expérience
        </h3>
        <p className="text-gray-600">
          Depuis plus de 20 ans, nous nous engageons à fournir des meubles de qualité exceptionnelle 
          et un service client incomparable.
        </p>
      </div>
    )
  }

  const experienceYears = clientService.experienceYears || 0
  const experienceDescription = clientService.experienceDescription || 
    "Nous nous engageons à fournir des meubles de qualité exceptionnelle et un service client incomparable."

  const stats = [
    {
      icon: Calendar,
      value: `${experienceYears}+`,
      label: "Années d'expérience",
      color: "text-blue-600"
    },
    {
      icon: Users,
      value: "1000+",
      label: "Clients satisfaits",
      color: "text-green-600"
    },
    {
      icon: Star,
      value: "4.9/5",
      label: "Note moyenne",
      color: "text-yellow-600"
    },
    {
      icon: TrendingUp,
      value: "95%",
      label: "Taux de satisfaction",
      color: "text-purple-600"
    }
  ]

  if (variant === "compact") {
    return (
      <div className={`bg-white rounded-lg p-4 border ${className}`}>
        <div className="flex items-center space-x-3">
          <div className="bg-blue-100 p-2 rounded-full">
            <Award className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h4 className="font-semibold text-gray-900">
              {experienceYears} ans d'expérience
            </h4>
            <p className="text-sm text-gray-600">
              {experienceDescription.length > 100 
                ? `${experienceDescription.substring(0, 100)}...` 
                : experienceDescription
              }
            </p>
          </div>
        </div>
      </div>
    )
  }

  if (variant === "detailed") {
    return (
      <div className={`bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-8 ${className}`}>
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4">
            <Award className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            {experienceYears} Ans d'Excellence
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            {experienceDescription}
          </p>
        </div>

        {showStats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className={`inline-flex items-center justify-center w-12 h-12 bg-white rounded-full mb-3 shadow-sm`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
                <div className="text-2xl font-bold text-gray-900 mb-1">
                  {stat.value}
                </div>
                <div className="text-sm text-gray-600">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="flex items-center justify-center space-x-6 text-sm text-gray-600">
            <div className="flex items-center">
              <Shield className="w-4 h-4 mr-1 text-green-600" />
              Garantie qualité
            </div>
            <div className="flex items-center">
              <Award className="w-4 h-4 mr-1 text-blue-600" />
              Certifié professionnel
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Default variant
  return (
    <div className={`bg-white rounded-lg shadow-lg p-6 ${className}`}>
      <div className="flex items-center space-x-4 mb-6">
        <div className="bg-blue-100 p-3 rounded-full">
          <Award className="w-8 h-8 text-blue-600" />
        </div>
        <div>
          <h3 className="text-2xl font-bold text-gray-900">
            Notre Expérience
          </h3>
          {experienceYears > 0 && (
            <p className="text-lg text-blue-600 font-semibold">
              {experienceYears} ans d'expertise
            </p>
          )}
        </div>
      </div>

      {showDescription && (
        <div className="mb-6">
          <p className="text-gray-600 leading-relaxed">
            {experienceDescription}
          </p>
        </div>
      )}

      {showStats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((stat, index) => (
            <div key={index} className="bg-gray-50 rounded-lg p-4 text-center">
              <stat.icon className={`w-6 h-6 ${stat.color} mx-auto mb-2`} />
              <div className="text-xl font-bold text-gray-900 mb-1">
                {stat.value}
              </div>
              <div className="text-sm text-gray-600">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
