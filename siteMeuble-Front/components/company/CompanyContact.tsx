"use client"
import { useClientService } from "@/hooks/useClientService"
import { Phone, Mail, MapPin, Clock, Loader2 } from "lucide-react"

interface CompanyContactProps {
  showAddress?: boolean
  showWorkingHours?: boolean
  className?: string
  variant?: "horizontal" | "vertical"
}

export default function CompanyContact({ 
  showAddress = true, 
  showWorkingHours = true,
  className = "",
  variant = "horizontal"
}: CompanyContactProps) {
  const { clientService, loading } = useClientService()

  if (loading) {
    return (
      <div className={`flex ${variant === "vertical" ? "flex-col space-y-4" : "flex-wrap items-center space-x-6"} ${className}`}>
        <div className="flex items-center space-x-2">
          <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
          <div className="h-4 bg-gray-200 rounded w-24 animate-pulse"></div>
        </div>
        <div className="flex items-center space-x-2">
          <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
          <div className="h-4 bg-gray-200 rounded w-32 animate-pulse"></div>
        </div>
        {showAddress && (
          <div className="flex items-center space-x-2">
            <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
            <div className="h-4 bg-gray-200 rounded w-40 animate-pulse"></div>
          </div>
        )}
      </div>
    )
  }

  if (!clientService) {
    return null
  }

  const contactItems = [
    clientService.phone && {
      icon: Phone,
      content: clientService.phone,
      href: `tel:${clientService.phone.replace(/\s/g, '')}`,
      label: "Phone"
    },
    clientService.email && {
      icon: Mail,
      content: clientService.email,
      href: `mailto:${clientService.email}`,
      label: "Email"
    },
    showAddress && clientService.address && {
      icon: MapPin,
      content: clientService.address,
      href: `https://maps.google.com/?q=${encodeURIComponent(clientService.address)}`,
      label: "Address",
      target: "_blank"
    },
    showWorkingHours && (clientService.workingDays || clientService.workingHours) && {
      icon: Clock,
      content: `${clientService.workingDays || ''}${clientService.workingDays && clientService.workingHours ? ' - ' : ''}${clientService.workingHours || ''}`,
      href: undefined,
      label: "Working Hours"
    },
  ].filter(Boolean) as Array<{
    icon: typeof Phone
    content: string
    href?: string
    label: string
    target?: string
  }>

  return (
    <div className={`flex ${variant === "vertical" ? "flex-col space-y-4" : "flex-wrap items-center gap-4"} text-sm text-gray-600 ${className}`}>
      {contactItems.map((item, index) => {
        const Icon = item.icon
        const content = (
          <div className="flex items-center space-x-2 group">
            <Icon className="w-4 h-4 text-gray-400 group-hover:text-blue-600 transition-colors flex-shrink-0" />
            <span className="group-hover:text-blue-600 transition-colors">
              {item.content}
            </span>
          </div>
        )

        if (item.href) {
          return (
            <a
              key={index}
              href={item.href}
              target={item.target}
              rel={item.target === "_blank" ? "noopener noreferrer" : undefined}
              className="hover:text-blue-600 transition-colors"
              aria-label={item.label}
            >
              {content}
            </a>
          )
        }

        return (
          <div key={index} className="flex items-center">
            {content}
          </div>
        )
      })}
    </div>
  )
}
