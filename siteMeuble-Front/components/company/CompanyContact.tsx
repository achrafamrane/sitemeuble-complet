"use client"
import { useClientService } from "@/hooks/useClientService"
import { Phone, Mail, MapPin, Clock } from "lucide-react"

export default function CompanyContact() {
  const { clientService, loading } = useClientService()

  if (loading) {
    return (
      <div className="flex space-x-6">
        <div className="flex items-center space-x-2">
          <Phone className="w-4 h-4 text-gray-400" />
          <div className="h-4 bg-gray-200 rounded w-24 animate-pulse"></div>
        </div>
        <div className="flex items-center space-x-2">
          <Mail className="w-4 h-4 text-gray-400" />
          <div className="h-4 bg-gray-200 rounded w-32 animate-pulse"></div>
        </div>
      </div>
    )
  }

  if (!clientService) {
    return null
  }

  return (
    <div className="flex flex-wrap items-center space-x-6 text-sm text-gray-600">
      <div className="flex items-center space-x-2">
        <Phone className="w-4 h-4 text-gray-400" />
        <a href={`tel:${clientService.phone}`} className="hover:text-blue-600 transition-colors">
          {clientService.phone}
        </a>
      </div>
      
      <div className="flex items-center space-x-2">
        <Mail className="w-4 h-4 text-gray-400" />
        <a href={`mailto:${clientService.email}`} className="hover:text-blue-600 transition-colors">
          {clientService.email}
        </a>
      </div>
      
      <div className="flex items-center space-x-2">
        <Clock className="w-4 h-4 text-gray-400" />
        <span>{clientService.workingDays} - {clientService.workingHours}</span>
      </div>
    </div>
  )
}
