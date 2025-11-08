"use client"
import { useClientService } from "@/hooks/useClientService"
import { Facebook, Instagram, Twitter, Linkedin, Youtube, Globe, Loader2 } from "lucide-react"

// Custom TikTok Icon Component
const TikTokIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z" />
  </svg>
)

interface SocialNetworksProps {
  size?: "sm" | "md" | "lg"
  showLabels?: boolean
  className?: string
  variant?: "default" | "minimal" | "outline"
}

export default function SocialNetworks({ 
  size = "md", 
  showLabels = false, 
  className = "",
  variant = "default"
}: SocialNetworksProps) {
  const { clientService, loading } = useClientService()

  if (loading) {
    return (
      <div className={`flex gap-3 ${className}`}>
        <div className={`bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse ${
          size === "sm" ? "w-8 h-8" : size === "lg" ? "w-12 h-12" : "w-10 h-10"
        }`}></div>
        <div className={`bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse ${
          size === "sm" ? "w-8 h-8" : size === "lg" ? "w-12 h-12" : "w-10 h-10"
        }`}></div>
        <div className={`bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse ${
          size === "sm" ? "w-8 h-8" : size === "lg" ? "w-12 h-12" : "w-10 h-10"
        }`}></div>
      </div>
    )
  }

  if (!clientService) {
    return null
  }

  const socialLinks = [
    { 
      url: clientService.facebookUrl, 
      icon: Facebook, 
      label: 'Facebook', 
      color: 'bg-[#1877F2] hover:bg-[#166FE5]',
      hoverColor: 'hover:text-[#1877F2]',
      borderColor: 'border-[#1877F2]'
    },
    { 
      url: clientService.instagramUrl, 
      icon: Instagram, 
      label: 'Instagram', 
      color: 'bg-gradient-to-r from-[#E4405F] to-[#F56040] hover:from-[#D92A4B] hover:to-[#E54F2E]',
      hoverColor: 'hover:text-[#E4405F]',
      borderColor: 'border-[#E4405F]'
    },
    { 
      url: clientService.twitterUrl, 
      icon: Twitter, 
      label: 'Twitter', 
      color: 'bg-[#1DA1F2] hover:bg-[#1A91DA]',
      hoverColor: 'hover:text-[#1DA1F2]',
      borderColor: 'border-[#1DA1F2]'
    },
    { 
      url: clientService.linkedinUrl, 
      icon: Linkedin, 
      label: 'LinkedIn', 
      color: 'bg-[#0A66C2] hover:bg-[#095195]',
      hoverColor: 'hover:text-[#0A66C2]',
      borderColor: 'border-[#0A66C2]'
    },
    { 
      url: clientService.youtubeUrl, 
      icon: Youtube, 
      label: 'YouTube', 
      color: 'bg-[#FF0000] hover:bg-[#E60000]',
      hoverColor: 'hover:text-[#FF0000]',
      borderColor: 'border-[#FF0000]'
    },
    { 
      url: clientService.tiktokUrl, 
      icon: TikTokIcon, 
      label: 'TikTok', 
      color: 'bg-black hover:bg-gray-900',
      hoverColor: 'hover:text-black',
      borderColor: 'border-black'
    },
    { 
      url: clientService.websiteUrl, 
      icon: Globe, 
      label: 'Site Web', 
      color: 'bg-gray-600 hover:bg-gray-700',
      hoverColor: 'hover:text-gray-600',
      borderColor: 'border-gray-600'
    },
  ].filter(link => link.url && link.url.trim() !== '')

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

  const getVariantClasses = (link: typeof socialLinks[0]) => {
    switch (variant) {
      case "minimal":
        return `text-gray-400 ${link.hoverColor} border border-gray-700 hover:border-current bg-transparent hover:bg-transparent`
      case "outline":
        return `text-white ${link.borderColor} border-2 bg-transparent hover:bg-transparent ${link.hoverColor}`
      default:
        return `${link.color} text-white border-0`
    }
  }

  return (
    <div className={`flex gap-3 flex-wrap ${className}`}>
      {socialLinks.map((link) => {
        const { url, icon: Icon, label } = link
        return (
          <a
            key={label}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className={`
              ${sizeClasses[size]} 
              ${getVariantClasses(link)}
              rounded-full 
              flex 
              items-center 
              justify-center 
              transition-all 
              duration-300 
              hover:scale-110 
              focus:outline-none 
              focus:ring-2 
              focus:ring-offset-2 
              focus:ring-yellow-400
              shadow-lg 
              hover:shadow-xl
            `}
            aria-label={label}
            title={label}
          >
            <Icon className={iconSizeClasses[size]} />
          </a>
        )
      })}
    </div>
  )
}
