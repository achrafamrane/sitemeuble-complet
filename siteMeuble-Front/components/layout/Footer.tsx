"use client"
import { useState, useEffect } from "react"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { COMPANY_CONFIG } from "@/lib/config"
import { useClientService } from "@/hooks/useClientService"

export default function Footer() {
  const { t, i18n } = useTranslation()
  const [mounted, setMounted] = useState(false)
  const { clientService } = useClientService()
  const isRTL = i18n.language === "ar"

  useEffect(() => {
    setMounted(true)
  }, [])

  const quickLinks = [
    { name: t("navigation.products"), href: "/produits" },
    { name: t("navigation.categories"), href: "/categories" },
    { name: t("navigation.promotions"), href: "/promotions" },
    { name: t("navigation.packs"), href: "/packs" },
    { name: t("navigation.orders"), href: "/commandes" },
  ]


  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Brand Info */}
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
              <div>
                <span className="text-2xl font-bold">
                  {mounted && clientService?.companyName ? clientService.companyName : (isRTL ? "أمران للأثاث" : COMPANY_CONFIG.name)}
                </span>
                <div className="text-sm text-yellow-400">{t("hero.subtitle")}</div>
              </div>
            </div>
            <p className="text-gray-300 leading-relaxed">
              {isRTL 
                ? "مجموعة حصرية من الأثاث الفاخر لتحويل منزلكم إلى مساحة فريدة."
                : "Collection exclusive de meubles de luxe pour transformer votre intérieur."
              }
            </p>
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

          {/* Basic Contact */}
          <div>
            <h3 className="text-lg font-semibold mb-6 text-yellow-400">{t("footer.customerService")}</h3>
            <div className="space-y-4">
              <p className="text-gray-300">
                {isRTL ? "خدمة العملاء متاحة" : "Service client disponible"}
              </p>
              <p className="text-gray-300">
                {isRTL ? "توصيل مجاني في جميع أنحاء الجزائر" : "Livraison gratuite partout en Algérie"}
              </p>
            </div>
          </div>
        </div>
  
        <div className="border-t border-gray-800 mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">
              {isRTL ? "© 2024 أمران للأثاث. جميع الحقوق محفوظة." : `© 2024 ${mounted && clientService?.companyName ? clientService.companyName : COMPANY_CONFIG.name}. Tous droits réservés.`}
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
