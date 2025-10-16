"use client"
import { useClientService } from "@/hooks/useClientService"
import { Award, Calendar, Users, Star, TrendingUp, Shield, CheckCircle } from "lucide-react"

interface ExperienceStatsProps {
  className?: string
  showExperienceYears?: boolean
  showAchievements?: boolean
  layout?: "grid" | "list" | "cards"
  size?: "sm" | "md" | "lg"
}

export default function ExperienceStats({ 
  className = "",
  showExperienceYears = true,
  showAchievements = true,
  layout = "grid",
  size = "md"
}: ExperienceStatsProps) {
  const { clientService, loading, error } = useClientService()

  if (loading) {
    return (
      <div className={`animate-pulse ${className}`}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    )
  }

  if (error || !clientService) {
    return (
      <div className={`grid grid-cols-2 md:grid-cols-4 gap-4 ${className}`}>
        <div className="bg-blue-50 rounded-lg p-4 text-center">
          <Calendar className="w-6 h-6 text-blue-600 mx-auto mb-2" />
          <div className="text-xl font-bold text-gray-900">20+</div>
          <div className="text-sm text-gray-600">Années</div>
        </div>
        <div className="bg-green-50 rounded-lg p-4 text-center">
          <Users className="w-6 h-6 text-green-600 mx-auto mb-2" />
          <div className="text-xl font-bold text-gray-900">1000+</div>
          <div className="text-sm text-gray-600">Clients</div>
        </div>
        <div className="bg-yellow-50 rounded-lg p-4 text-center">
          <Star className="w-6 h-6 text-yellow-600 mx-auto mb-2" />
          <div className="text-xl font-bold text-gray-900">4.9/5</div>
          <div className="text-sm text-gray-600">Note</div>
        </div>
        <div className="bg-purple-50 rounded-lg p-4 text-center">
          <TrendingUp className="w-6 h-6 text-purple-600 mx-auto mb-2" />
          <div className="text-xl font-bold text-gray-900">95%</div>
          <div className="text-sm text-gray-600">Satisfaction</div>
        </div>
      </div>
    )
  }

  const experienceYears = clientService.experienceYears || 0

  const stats = [
    ...(showExperienceYears ? [{
      icon: Calendar,
      value: `${experienceYears}+`,
      label: "Années d'expérience",
      color: "text-blue-600",
      bgColor: "bg-blue-50"
    }] : []),
    {
      icon: Users,
      value: "1000+",
      label: "Clients satisfaits",
      color: "text-green-600",
      bgColor: "bg-green-50"
    },
    {
      icon: Star,
      value: "4.9/5",
      label: "Note moyenne",
      color: "text-yellow-600",
      bgColor: "bg-yellow-50"
    },
    {
      icon: TrendingUp,
      value: "95%",
      label: "Taux de satisfaction",
      color: "text-purple-600",
      bgColor: "bg-purple-50"
    }
  ]

  const achievements = [
    "Certification qualité ISO",
    "Prix excellence 2023",
    "Meilleur service client",
    "Innovation design"
  ]

  const sizeClasses = {
    sm: "p-3 text-sm",
    md: "p-4 text-base",
    lg: "p-6 text-lg"
  }

  const iconSizes = {
    sm: "w-5 h-5",
    md: "w-6 h-6",
    lg: "w-8 h-8"
  }

  if (layout === "list") {
    return (
      <div className={`space-y-4 ${className}`}>
        {stats.map((stat, index) => (
          <div key={index} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
            <div className={`${stat.bgColor} p-2 rounded-full`}>
              <stat.icon className={`${iconSizes[size]} ${stat.color}`} />
            </div>
            <div className="flex-1">
              <div className="text-lg font-semibold text-gray-900">
                {stat.value}
              </div>
              <div className="text-sm text-gray-600">
                {stat.label}
              </div>
            </div>
          </div>
        ))}
        
        {showAchievements && (
          <div className="mt-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-3">Nos Réalisations</h4>
            <div className="space-y-2">
              {achievements.map((achievement, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-gray-700">{achievement}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  if (layout === "cards") {
    return (
      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 ${className}`}>
        {stats.map((stat, index) => (
          <div key={index} className={`${stat.bgColor} rounded-lg ${sizeClasses[size]} text-center border`}>
            <stat.icon className={`${iconSizes[size]} ${stat.color} mx-auto mb-3`} />
            <div className={`font-bold text-gray-900 mb-1 ${size === 'lg' ? 'text-2xl' : size === 'md' ? 'text-xl' : 'text-lg'}`}>
              {stat.value}
            </div>
            <div className={`text-gray-600 ${size === 'sm' ? 'text-xs' : 'text-sm'}`}>
              {stat.label}
            </div>
          </div>
        ))}
        
        {showAchievements && (
          <div className="md:col-span-2 lg:col-span-4">
            <div className="bg-white rounded-lg p-4 border">
              <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                <Shield className="w-5 h-5 mr-2 text-blue-600" />
                Nos Réalisations
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {achievements.map((achievement, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                    <span className="text-gray-700 text-sm">{achievement}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  // Default grid layout
  return (
    <div className={`grid grid-cols-2 md:grid-cols-4 gap-4 ${className}`}>
      {stats.map((stat, index) => (
        <div key={index} className={`${stat.bgColor} rounded-lg ${sizeClasses[size]} text-center`}>
          <stat.icon className={`${iconSizes[size]} ${stat.color} mx-auto mb-2`} />
          <div className={`font-bold text-gray-900 mb-1 ${size === 'lg' ? 'text-2xl' : size === 'md' ? 'text-xl' : 'text-lg'}`}>
            {stat.value}
          </div>
          <div className={`text-gray-600 ${size === 'sm' ? 'text-xs' : 'text-sm'}`}>
            {stat.label}
          </div>
        </div>
      ))}
    </div>
  )
}
