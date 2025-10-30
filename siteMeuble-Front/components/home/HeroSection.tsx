"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { ArrowRight, Star, Truck, Shield, Award } from "lucide-react"
import HeroDescription from "@/components/company/HeroDescription"
import { useExperience } from "@/hooks/useExperience"
import { useClientService } from "@/hooks/useClientService"

export default function HeroSection() {
  const { t, i18n } = useTranslation()
  const { experience } = useExperience()
  const { clientService } = useClientService()
  const isRTL = i18n.language === "ar"

  return (
    <section className="relative bg-gradient-to-br from-white via-yellow-50 to-yellow-100 overflow-hidden hero-section">
      <div className="absolute inset-0 bg-white/80"></div>

      {/* Decorative elements */}
      <div
        className={`absolute top-20 w-20 h-20 bg-yellow-400/20 rounded-full blur-xl ${isRTL ? "right-10" : "left-10"}`}
      ></div>
      <div
        className={`absolute bottom-20 w-32 h-32 bg-yellow-400/10 rounded-full blur-2xl ${isRTL ? "left-10" : "right-10"}`}
      ></div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
        <div className={`grid grid-cols-1 lg:grid-cols-2 gap-12 items-center ${isRTL ? "lg:grid-flow-col-dense" : ""}`}>
          <motion.div
            initial={{ opacity: 0, x: isRTL ? 50 : -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className={`text-center ${isRTL ? "lg:text-right lg:order-2" : "lg:text-left lg:order-1"}`}
          >
            <div
              className={`flex items-center justify-center mb-6 ${isRTL ? "lg:justify-end flex-row-reverse" : "lg:justify-start"}`}
            >
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <Star key={`star-${i}`} className="w-5 h-5 text-yellow-400 fill-current" />
                ))}
              </div>
              <span className={`text-sm text-gray-600 font-medium ${isRTL ? "mr-3" : "ml-3"}`}>
                {t("hero.satisfiedCustomers")}
              </span>
            </div>

            <h1 className="hero-title font-bold mb-6 leading-tight">
              {clientService?.companyName && (
                <>
                  <span className="text-gray-900">
                    {isRTL ? `مرحباً بكم في ${clientService.companyName}` : `Bienvenue chez ${clientService.companyName}`}
                  </span>
                  <br />
                </>
              )}
              <span className="text-gradient text-4xl lg:text-5xl">{t("hero.subtitle")}</span>
            </h1>

            {isRTL ? (
              <p
                className={`text-xl text-gray-600 mb-8 leading-relaxed max-w-lg mx-auto ${isRTL ? "lg:mr-0" : "lg:ml-0"}`}
              >
                {t("hero.description")}
              </p>
            ) : (
              <HeroDescription 
                className={`text-xl text-gray-600 mb-8 leading-relaxed max-w-lg mx-auto ${isRTL ? "lg:mr-0" : "lg:ml-0"}`}
                fallbackText={t("hero.description")}
              />
            )}

            <div
              className={`flex flex-col sm:flex-row gap-4 justify-center mb-12 ${isRTL ? "lg:justify-end" : "lg:justify-start"}`}
            >
              <Button asChild className="btn-primary ripple">
                <Link href="/produits" className={`flex items-center ${isRTL ? "flex-row-reverse" : ""}`}>
                  {t("hero.viewAllProducts")}
                  <ArrowRight className={`w-5 h-5 ${isRTL ? "mr-2 rotate-180" : "ml-2"}`} />
                </Link>
              </Button>

              <Button asChild className="btn-secondary ripple">
                <Link href="/promotions">{t("hero.discoverPromotions")}</Link>
              </Button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className={`text-center ${isRTL ? "lg:text-right" : "lg:text-left"}`}
              >
                <div
                  className={`w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center mx-auto mb-3 btn-hover-lift ${isRTL ? "lg:mr-0" : "lg:ml-0"}`}
                >
                  <Truck className="w-6 h-6 text-gray-900" />
                </div>
                <div className="text-lg font-semibold text-gray-900">{t("hero.freeShipping")}</div>
                <div className="text-sm text-gray-600">{t("hero.allOverAlgeria")}</div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className={`text-center ${isRTL ? "lg:text-right" : "lg:text-left"}`}
              >
                <div
                  className={`w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center mx-auto mb-3 btn-hover-lift ${isRTL ? "lg:mr-0" : "lg:ml-0"}`}
                >
                  <Shield className="w-6 h-6 text-gray-900" />
                </div>
                <div className="text-lg font-semibold text-gray-900">{t("hero.warranty5Years")}</div>
                <div className="text-sm text-gray-600">{t("hero.allProducts")}</div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
                className={`text-center ${isRTL ? "lg:text-right" : "lg:text-left"}`}
              >
                <div
                  className={`w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center mx-auto mb-3 btn-hover-lift ${isRTL ? "lg:mr-0" : "lg:ml-0"}`}
                >
                  <Award className="w-6 h-6 text-gray-900" />
                </div>
                <div className="text-lg font-semibold text-gray-900">{t("hero.premiumQuality")}</div>
                <div className="text-sm text-gray-600">{t("hero.nobleMaterials")}</div>
              </motion.div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: isRTL ? -50 : 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className={`relative ${isRTL ? "lg:order-1" : "lg:order-2"}`}
          >
            <div className="relative">
              <img
                src="/placeholder.svg?height=600&width=500&text=Modern+Luxury+Living+Room"
                alt={t("hero.subtitle")}
                className="rounded-2xl shadow-2xl w-full card-hover image-zoom"
              />

              {/* Floating promotion card 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 1 }}
                className={`absolute -bottom-6 bg-white p-6 rounded-2xl shadow-xl border border-yellow-100 ${isRTL ? "-right-6" : "-left-6"}`}
              >
                <div className="text-3xl font-bold text-yellow-600 mb-1">-30%</div>
                <div className="text-sm text-gray-600">{t("promotions.discount")}</div>
                <div className="text-sm text-gray-600">{t("products.onSale")}</div>
                <div className="w-full h-1 bg-yellow-400 rounded-full mt-3"></div>
              </motion.div>*/}

              {/* Floating stats card */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 1.2 }}
                className={`absolute -top-6 bg-yellow-400 text-gray-900 p-4 rounded-2xl shadow-xl ${isRTL ? "-left-6" : "-right-6"}`}
              >
                <div className="text-2xl font-bold">
                  {experience?.experienceYears ? `${experience.experienceYears}+` : '20+'}
                </div>
                <div className="text-xs font-medium">{t("hero.yearsExperience")}</div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
