"use client"
import { useState, useEffect } from "react"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { COMPANY_CONFIG } from "@/lib/config"
import { useClientService } from "@/hooks/useClientService"
import SocialNetworks from "@/components/company/SocialNetworks"
import { Phone, Mail, MapPin, Clock, Loader2 } from "lucide-react"

export default function Footer() {
  const { t, i18n } = useTranslation()
  const [mounted, setMounted] = useState(false)
  const { clientService, loading } = useClientService()
  const isRTL = mounted && i18n.language === "ar"

  useEffect(() => {
    setMounted(true)
  }, [])

  const quickLinks = [
    { name: t("navigation.products"), href: "/produits" },
    { name: t("navigation.categories"), href: "/categories" },
    { name: t("navigation.promotions"), href: "/promotions" },
    { name: t("navigation.packs"), href: "/packs" },
    { name: t("navigation.orders"), href: "/commandes" },
    { name: t("navigation.contact"), href: "/contact" },
  ]

  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Info & Social Networks */}
          <div className="lg:col-span-1">
            <div className="flex items-center space-x-3 rtl:space-x-reverse mb-6">
              {mounted && clientService?.logoUrl ? (
                <div className="w-12 h-12 rounded-full overflow-hidden shadow-lg">
                  <img 
                    src={clientService.logoUrl} 
                    alt={clientService.logoAltText || clientService.companyName}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="w-12 h-12 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center btn-hover-lift">
                  <span className="text-white font-bold text-lg">AM</span>
                </div>
              )}
              {mounted && clientService && (
                <div>
                  <span className="text-2xl font-bold">
                    {isRTL && clientService.companyNameAr?.trim()
                      ? clientService.companyNameAr
                      : clientService.companyName}
                  </span>
                  {(isRTL && clientService.subtitleAr?.trim() ? clientService.subtitleAr : clientService.subtitle) && (
                    <div className="text-sm text-yellow-400">
                      {isRTL && clientService.subtitleAr?.trim() ? clientService.subtitleAr : clientService.subtitle}
                    </div>
                  )}
                </div>
              )}
            </div>
            <p className="text-gray-300 leading-relaxed mb-6">
              {mounted && (isRTL && clientService?.experienceDescriptionAr?.trim()
                ? clientService.experienceDescriptionAr
                : clientService?.experienceDescription)
                ? (isRTL && clientService?.experienceDescriptionAr?.trim()
                    ? clientService.experienceDescriptionAr
                    : clientService?.experienceDescription)
                : isRTL 
                  ? "مجموعة حصرية من الأثاث الفاخر لتحويل منزلكم إلى مساحة فريدة."
                  : "Collection exclusive de meubles de luxe pour transformer votre intérieur."
              }
            </p>
            {/* Social Networks */}
            {mounted && clientService && (
              <div className="mt-6">
                <h4 className="text-sm font-semibold mb-3 text-gray-400 uppercase tracking-wide">
                  {isRTL ? "تابعنا" : "Suivez-nous"}
                </h4>
                <SocialNetworks size="md" className={isRTL ? "flex-row-reverse" : ""} />
              </div>
            )}
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-6 text-yellow-400">{t("footer.quickLinks")}</h3>
            <ul className="space-y-3">
              {quickLinks.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="text-gray-300 hover:text-yellow-400 transition-colors duration-200 flex items-center group"
                  >
                    <span className="w-2 h-2 bg-yellow-400 rounded-full mr-3 rtl:ml-3 rtl:mr-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200"></span>
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="text-lg font-semibold mb-6 text-yellow-400">
              {t("contact.contactInfo")}
            </h3>
            {loading ? (
              <div className="space-y-4">
                <div className="flex items-center space-x-3 rtl:space-x-reverse">
                  <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
                  <div className="h-4 bg-gray-800 rounded w-32 animate-pulse"></div>
                </div>
                <div className="flex items-center space-x-3 rtl:space-x-reverse">
                  <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
                  <div className="h-4 bg-gray-800 rounded w-40 animate-pulse"></div>
                </div>
                <div className="flex items-center space-x-3 rtl:space-x-reverse">
                  <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
                  <div className="h-4 bg-gray-800 rounded w-36 animate-pulse"></div>
                </div>
              </div>
            ) : clientService ? (
              <div className="space-y-4">
                {/* Address */}
                {clientService.address && (
                  <div className="flex items-start space-x-3 rtl:space-x-reverse group">
                    <MapPin className="w-5 h-5 text-yellow-400 mt-0.5 flex-shrink-0 group-hover:scale-110 transition-transform" />
                    <a
                      href={`https://maps.google.com/?q=${encodeURIComponent(clientService.address)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-300 hover:text-yellow-400 transition-colors duration-200 text-sm leading-relaxed"
                    >
                      {clientService.address}
                    </a>
                  </div>
                )}
                
                {/* Phone */}
                {clientService.phone && (
                  <div className="flex items-center space-x-3 rtl:space-x-reverse group">
                    <Phone className="w-5 h-5 text-yellow-400 flex-shrink-0 group-hover:scale-110 transition-transform" />
                    <a
                      href={`tel:${clientService.phone.replace(/\s/g, '')}`}
                      className="text-gray-300 hover:text-yellow-400 transition-colors duration-200 text-sm font-medium"
                    >
                      {clientService.phone}
                    </a>
                  </div>
                )}
                
                {/* Email */}
                {clientService.email && (
                  <div className="flex items-center space-x-3 rtl:space-x-reverse group">
                    <Mail className="w-5 h-5 text-yellow-400 flex-shrink-0 group-hover:scale-110 transition-transform" />
                    <a
                      href={`mailto:${clientService.email}`}
                      className="text-gray-300 hover:text-yellow-400 transition-colors duration-200 text-sm break-all"
                    >
                      {clientService.email}
                    </a>
                  </div>
                )}
                
                {/* Working Hours */}
                {(clientService.workingDays || clientService.workingHours) && (
                  <div className="flex items-center space-x-3 rtl:space-x-reverse pt-2 border-t border-gray-800">
                    <Clock className="w-5 h-5 text-yellow-400 flex-shrink-0" />
                    <div className="text-gray-300 text-sm">
                      {clientService.workingDays && (
                        <div className="font-medium">{clientService.workingDays}</div>
                      )}
                      {clientService.workingHours && (
                        <div className="text-gray-400">{clientService.workingHours}</div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-gray-400 text-sm">
                {isRTL ? "معلومات الاتصال غير متاحة" : "Informations de contact non disponibles"}
              </p>
            )}
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="text-lg font-semibold mb-6 text-yellow-400">{t("footer.customerService")}</h3>
            <div className="space-y-4">
              <p className="text-gray-300 text-sm leading-relaxed">
                {isRTL 
                  ? "نحن هنا لمساعدتك في جميع استفساراتك. لا تتردد في الاتصال بنا خلال ساعات العمل."
                  : "Nous sommes là pour vous aider avec toutes vos questions. N'hésitez pas à nous contacter pendant les heures de travail."
                }
              </p>
              {mounted && clientService?.workingDays && clientService?.workingHours && (
                <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
                  <div className="text-yellow-400 text-sm font-semibold mb-2">
                    {isRTL ? "ساعات العمل" : "Heures de service"}
                  </div>
                  <div className="text-gray-300 text-sm">
                    <div>{clientService.workingDays}</div>
                    <div className="text-gray-400">{clientService.workingHours}</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
  
        {/* Bottom Bar */}
        <div className="border-t border-gray-800 mt-12 pt-8">
          <div className="flex flex-col items-center justify-center space-y-4 text-center">
            <p className="text-gray-400 text-sm text-center">
              {isRTL 
                ? `© ${new Date().getFullYear()} ${(mounted && clientService?.companyName) || COMPANY_CONFIG.name || "Amrane meuble"}. جميع الحقوق محفوظة.`
                : `© ${new Date().getFullYear()} ${(mounted && clientService?.companyName) || COMPANY_CONFIG.name || "Amrane meuble"}. Tous droits réservés.`
              }
            </p>
            {mounted && clientService && (
              <SocialNetworks size="sm" className={isRTL ? "flex-row-reverse md:hidden" : "md:hidden"} />
            )}
          </div>
        </div>
      </div>
    </footer>
  )
}
