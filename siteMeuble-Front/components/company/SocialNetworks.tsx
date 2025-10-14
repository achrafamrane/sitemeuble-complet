"use client"
import { useClientService } from "@/hooks/useClientService"
import { Facebook, Instagram, Twitter, Linkedin, Youtube, Globe } from "lucide-react"

interface SocialNetworksProps {
  size?: "sm" | "md" | "lg"
  showLabels?: boolean
  className?: string
}

export default function SocialNetworks({ 
  size = "md", 
  showLabels = false, 
  className = "" 
}: SocialNetworksProps) {
  const { clientService, loading } = useClientService()

  if (loading) {
    return (
      <div className={`flex space-x-3 ${className}`}>
        <div className={`bg-gray-200 rounded-full animate-pulse ${
          size === "sm" ? "w-8 h-8" : size === "lg" ? "w-12 h-12" : "w-10 h-10"
        }`}></div>
        <div className={`bg-gray-200 rounded-full animate-pulse ${
          size === "sm" ? "w-8 h-8" : size === "lg" ? "w-12 h-12" : "w-10 h-10"
        }`}></div>
        <div className={`bg-gray-200 rounded-full animate-pulse ${
          size === "sm" ? "w-8 h-8" : size === "lg" ? "w-12 h-12" : "w-10 h-10"
        }`}></div>
      </div>
    )
  }

  if (!clientService) {
    return null
  }

  const socialLinks = [
    { url: clientService.facebookUrl, icon: Facebook, label: 'Facebook', color: 'bg-blue-500 hover:bg-blue-600' },
    { url: clientService.instagramUrl, icon: Instagram, label: 'Instagram', color: 'bg-pink-500 hover:bg-pink-600' },
    { url: clientService.twitterUrl, icon: Twitter, label: 'Twitter', color: 'bg-blue-400 hover:bg-blue-500' },
    { url: clientService.linkedinUrl, icon: Linkedin, label: 'LinkedIn', color: 'bg-blue-600 hover:bg-blue-700' },
    { url: clientService.youtubeUrl, icon: Youtube, label: 'YouTube', color: 'bg-red-500 hover:bg-red-600' },
    { url: clientService.websiteUrl, icon: Globe, label: 'Site Web', color: 'bg-gray-500 hover:bg-gray-600' },
  ].filter(link => link.url)

  if (socialLinks.length === 0) {
    return null
  }

  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-10 h-10", 
    lg: "w-12 h-12"
  }

  const iconSizeClasses = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-6 h-6"
  }

  return (
    <div className={`flex space-x-3 ${className}`}>
      {socialLinks.map(({ url, icon: Icon, label, color }) => (
        <a
          key={label}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className={`${color} ${sizeClasses[size]} rounded-full flex items-center justify-center text-white transition-all duration-300 hover:scale-110`}
          aria-label={label}
        >
          <Icon className={iconSizeClasses[size]} />
        </a>
      ))}
    </div>
  )
}
