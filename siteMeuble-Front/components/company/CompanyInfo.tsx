"use client"
import { useClientService } from "@/hooks/useClientService"
import { Facebook, Instagram, Twitter, Linkedin, Youtube, Globe, Mail, Phone, MapPin, Clock, Building, Award, Users, Star, TrendingUp, Shield } from "lucide-react"

export default function CompanyInfo() {
  const { clientService, loading, error } = useClientService()

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-red-800 mb-2">Erreur de chargement</h3>
        <p className="text-red-600">Impossible de charger les informations de l'entreprise: {error}</p>
      </div>
    )
  }

  if (!clientService) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-yellow-800 mb-2">Aucune information</h3>
        <p className="text-yellow-600">Aucune information d'entreprise trouvée dans le système.</p>
      </div>
    )
  }

  const socialLinks = [
    { url: clientService.facebookUrl, icon: Facebook, label: 'Facebook', color: 'bg-blue-500' },
    { url: clientService.instagramUrl, icon: Instagram, label: 'Instagram', color: 'bg-pink-500' },
    { url: clientService.twitterUrl, icon: Twitter, label: 'Twitter', color: 'bg-blue-400' },
    { url: clientService.linkedinUrl, icon: Linkedin, label: 'LinkedIn', color: 'bg-blue-600' },
    { url: clientService.youtubeUrl, icon: Youtube, label: 'YouTube', color: 'bg-red-500' },
    { url: clientService.websiteUrl, icon: Globe, label: 'Site Web', color: 'bg-gray-500' },
  ].filter(link => link.url)

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      {/* Company Header */}
      <div className="flex items-center space-x-4 mb-6">
        {clientService.logoUrl && (
          <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center">
            <img 
              src={clientService.logoUrl} 
              alt={clientService.logoAltText || clientService.companyName}
              className="w-full h-full object-cover"
            />
          </div>
        )}
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{clientService.companyName}</h2>
          {clientService.experienceYears && (
            <p className="text-sm text-gray-600 flex items-center">
              <Award className="w-4 h-4 mr-1" />
              {clientService.experienceYears} ans d'expérience
            </p>
          )}
        </div>
      </div>

      {/* Contact Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <Building className="w-5 h-5 mr-2 text-blue-600" />
            Informations de contact
          </h3>
          
          <div className="space-y-3">
            <div className="flex items-start space-x-3">
              <MapPin className="w-5 h-5 text-gray-400 mt-1" />
              <div>
                <p className="text-gray-900 font-medium">Adresse</p>
                <p className="text-gray-600">{clientService.address}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <Phone className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-gray-900 font-medium">Téléphone</p>
                <a href={`tel:${clientService.phone}`} className="text-blue-600 hover:text-blue-800">
                  {clientService.phone}
                </a>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <Mail className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-gray-900 font-medium">Email</p>
                <a href={`mailto:${clientService.email}`} className="text-blue-600 hover:text-blue-800">
                  {clientService.email}
                </a>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <Clock className="w-5 h-5 text-gray-400 mt-1" />
              <div>
                <p className="text-gray-900 font-medium">Horaires de travail</p>
                <p className="text-gray-600">{clientService.workingDays}</p>
                <p className="text-gray-600">{clientService.workingHours}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Social Networks */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Réseaux sociaux</h3>
          {socialLinks.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {socialLinks.map(({ url, icon: Icon, label, color }) => (
                <a
                  key={label}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${color} text-white p-3 rounded-lg hover:opacity-90 transition-opacity flex items-center space-x-2`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-sm font-medium">{label}</span>
                </a>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">Aucun réseau social configuré</p>
          )}
        </div>
      </div>

      {/* Simple Experience Display */}
      {clientService.experienceYears && clientService.experienceYears > 0 && (
        <div className="border-t pt-6">
          <div className="flex items-center space-x-3 mb-3">
            <div className="bg-blue-100 p-2 rounded-full">
              <Award className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-lg font-semibold text-gray-900">
              {clientService.experienceYears} ans d'expérience
            </span>
          </div>
          
          {clientService.experienceDescription && (
            <p className="text-gray-600 leading-relaxed">
              {clientService.experienceDescription}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
