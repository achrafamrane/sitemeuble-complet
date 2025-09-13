"use client"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { Facebook, Instagram, Twitter, Mail, Phone, MapPin, Clock } from "lucide-react"
import { COMPANY_CONFIG } from "@/lib/config"

export default function Footer() {
  const { t, i18n } = useTranslation()
  const isRTL = i18n.language === "ar"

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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="lg:col-span-2">
            <div className="flex items-center space-x-3 rtl:space-x-reverse mb-6">
              <div className="w-12 h-12 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center btn-hover-lift">
                <span className="text-white font-bold text-lg">AM</span>
              </div>
              <div>
                <span className="text-2xl font-bold">{isRTL ? "أمران للأثاث" : COMPANY_CONFIG.name}</span>
                <div className="text-sm text-yellow-400">{t("hero.subtitle")}</div>
              </div>
            </div>
            <p className="text-gray-300 mb-6 leading-relaxed max-w-md">
              {isRTL
                ? "منذ أكثر من 20 عاماً، يقدم لكم أمران للأثاث مجموعة حصرية من الأثاث الفاخر. نجمع بين الأناقة والراحة والجودة لتحويل منزلكم إلى مساحة فريدة."
                : `Depuis plus de 20 ans, ${COMPANY_CONFIG.name} vous propose une collection exclusive de meubles de luxe. Nous combinons élégance, confort et qualité pour transformer votre intérieur en un espace unique.`}
            </p>
            <div className="flex space-x-4 rtl:space-x-reverse">
              <div className="w-10 h-10 bg-yellow-400 hover:bg-yellow-500 rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 btn-hover-lift">
                <Facebook className="w-5 h-5 text-gray-900" />
              </div>
              <div className="w-10 h-10 bg-yellow-400 hover:bg-yellow-500 rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 btn-hover-lift">
                <Instagram className="w-5 h-5 text-gray-900" />
              </div>
              <div className="w-10 h-10 bg-yellow-400 hover:bg-yellow-500 rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 btn-hover-lift">
                <Twitter className="w-5 h-5 text-gray-900" />
              </div>
            </div>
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

          {/* Contact Info */}
          <div>
            <h3 className="text-lg font-semibold mb-6 text-yellow-400">{t("footer.customerService")}</h3>
            <div className="space-y-4">
              <div className="flex items-start space-x-3 rtl:space-x-reverse">
                <MapPin className="w-5 h-5 text-yellow-400 mt-1 flex-shrink-0" />
                <div>
                  <p className="text-gray-300">{isRTL ? "123 شارع الأثاث" : "123 Rue des Meubles"}</p>
                  <p className="text-gray-300">{isRTL ? "وسط الجزائر، الجزائر" : "Alger Centre, Algérie"}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 rtl:space-x-reverse">
                <Phone className="w-5 h-5 text-yellow-400" />
                <span className="text-gray-300">+213 21 123 456</span>
              </div>
              <div className="flex items-center space-x-3 rtl:space-x-reverse">
                <Mail className="w-5 h-5 text-yellow-400" />
                <span className="text-gray-300">contact@amranemeuble.dz</span>
              </div>
              <div className="flex items-start space-x-3 rtl:space-x-reverse">
                <Clock className="w-5 h-5 text-yellow-400 mt-1" />
                <div>
                  <p className="text-gray-300">{isRTL ? "الاثنين - السبت: 9ص - 7م" : "Lun - Sam: 9h - 19h"}</p>
                  <p className="text-gray-300">{isRTL ? "الأحد: 10ص - 5م" : "Dimanche: 10h - 17h"}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">
              {isRTL ? "© 2024 أمران للأثاث. جميع الحقوق محفوظة." : `© 2024 ${COMPANY_CONFIG.name}. Tous droits réservés.`}
            </p>
            <div className="flex space-x-6 rtl:space-x-reverse mt-4 md:mt-0">
              <Link href="#" className="text-gray-400 hover:text-yellow-400 text-sm transition-colors duration-200">
                {isRTL ? "شروط الاستخدام" : "Conditions d'utilisation"}
              </Link>
              <Link href="#" className="text-gray-400 hover:text-yellow-400 text-sm transition-colors duration-200">
                {isRTL ? "سياسة الخصوصية" : "Politique de confidentialité"}
              </Link>
              <Link href="#" className="text-gray-400 hover:text-yellow-400 text-sm transition-colors duration-200">
                {t("footer.deliveryAndReturns")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
