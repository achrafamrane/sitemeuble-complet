"use client"
import { useClientService } from "@/hooks/useClientService"
import { Award } from "lucide-react"

interface ExperienceBadgeProps {
  className?: string
  size?: "sm" | "md" | "lg"
  showIcon?: boolean
}

export default function ExperienceBadge({ 
  className = "",
  size = "md",
  showIcon = true
}: ExperienceBadgeProps) {
  const { clientService, loading, error } = useClientService()

  if (loading) {
    return (
      <div className={`animate-pulse ${className}`}>
        <div className={`bg-gray-200 rounded-full ${
          size === 'sm' ? 'h-6 w-16' : 
          size === 'lg' ? 'h-10 w-24' : 
          'h-8 w-20'
        }`}></div>
      </div>
    )
  }

  const experienceYears = clientService?.experienceYears || 0
  const displayYears = experienceYears > 0 ? experienceYears : 20

  const sizeClasses = {
    sm: "px-2 py-1 text-xs",
    md: "px-3 py-1 text-sm", 
    lg: "px-4 py-2 text-base"
  }

  const iconSizes = {
    sm: "w-3 h-3",
    md: "w-4 h-4",
    lg: "w-5 h-5"
  }

  return (
    <div className={`inline-flex items-center bg-blue-100 text-blue-800 rounded-full font-medium ${sizeClasses[size]} ${className}`}>
      {showIcon && <Award className={`${iconSizes[size]} mr-1`} />}
      {displayYears}+ ans
    </div>
  )
}
