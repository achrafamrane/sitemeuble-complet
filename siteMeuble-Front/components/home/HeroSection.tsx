"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { motion } from "framer-motion"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { ArrowRight, Star, Truck, Shield, Award } from "lucide-react"
import HeroDescription from "@/components/company/HeroDescription"
import { useExperience } from "@/hooks/useExperience"
import { useClientService } from "@/hooks/useClientService"
import { useHeroImage } from "@/hooks/useHeroImage"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel"

export default function HeroSection() {
  const { t, i18n } = useTranslation()
  const { experience } = useExperience()
  const { clientService } = useClientService()
  const { heroImages, primaryImage, loading: heroImageLoading } = useHeroImage()
  const isRTL = i18n.language === "ar"
  const [api, setApi] = useState<CarouselApi>()
  const [isPaused, setIsPaused] = useState(false)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const isManualNavigationRef = useRef(false)
  
  // Sort images by sortOrder (ascending) to ensure consistent display order
  const displayImages = heroImages.length > 0 
    ? [...heroImages].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
    : []
  const fallbackImage = "/placeholder.svg?height=600&width=500&text=Modern+Luxury+Living+Room"

  // Function to start/reset auto-play timer
  const startAutoPlay = useCallback(() => {
    // Clear existing interval
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }

    if (!api || displayImages.length <= 1 || isPaused) return

    // Auto-scroll every 1 minute (60 seconds)
    intervalRef.current = setInterval(() => {
      if (!isPaused && api) {
        isManualNavigationRef.current = false // Mark as auto-scroll
        if (api.canScrollNext()) {
          api.scrollNext()
        } else if (api.options().loop) {
          api.scrollNext()
        }
      }
    }, 60000) // 60000 milliseconds = 1 minute
  }, [api, displayImages.length, isPaused])

  // Auto-play carousel with smooth transitions and pause on hover
  useEffect(() => {
    startAutoPlay()
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [startAutoPlay])

  // Listen for manual clicks and reset timer
  useEffect(() => {
    if (!api) return

    const handleSelect = () => {
      // If it was a manual navigation, reset the timer
      if (isManualNavigationRef.current) {
        startAutoPlay()
      }
    }

    api.on("select", handleSelect)
    return () => {
      api.off("select", handleSelect)
    }
  }, [api, startAutoPlay])

  // Handle manual navigation clicks with faster response
  const handleManualNext = useCallback(() => {
    if (!api) return
    isManualNavigationRef.current = true
    // Clear the auto-play timer immediately
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }
    // Navigate to next (will use the fast 300ms duration from opts)
    api.scrollNext()
    // Reset the timer after navigation completes
    setTimeout(() => {
      startAutoPlay()
    }, 400) // Wait slightly longer than transition duration
  }, [api, startAutoPlay])

  const handleManualPrev = useCallback(() => {
    if (!api) return
    isManualNavigationRef.current = true
    // Clear the auto-play timer immediately
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }
    // Navigate to previous (will use the fast 300ms duration from opts)
    api.scrollPrev()
    // Reset the timer after navigation completes
    setTimeout(() => {
      startAutoPlay()
    }, 400) // Wait slightly longer than transition duration
  }, [api, startAutoPlay])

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
              {heroImageLoading ? (
                <div className="rounded-2xl shadow-2xl w-full h-[600px] bg-gray-200 animate-pulse flex items-center justify-center">
                  <div className="text-gray-400">Chargement...</div>
                </div>
              ) : displayImages.length > 1 ? (
                // Multiple images - show carousel with auto-play
                <div
                  onMouseEnter={() => setIsPaused(true)}
                  onMouseLeave={() => setIsPaused(false)}
                  className="relative"
                >
                  <Carousel 
                    className="w-full" 
                    opts={{ 
                      align: "start",
                      loop: true,
                      duration: 300, // Fast transition (300ms) for quick response, especially on manual clicks
                      dragFree: false,
                    }}
                    setApi={setApi}
                  >
                    <CarouselContent className="-ml-0">
                      {displayImages.map((image, index) => (
                        <CarouselItem key={image.id} className="pl-0">
                          <div className="relative w-full h-[600px] overflow-hidden rounded-2xl shadow-2xl">
                            <motion.img
                              src={image.imageUrl}
                              alt={`${t("hero.subtitle")} - ${index + 1}`}
                              className="w-full h-full object-cover rounded-2xl transition-transform duration-300 ease-in-out hover:scale-105"
                              initial={{ opacity: 0, scale: 1.02 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ duration: 0.3, ease: "easeOut" }}
                              onError={(e) => {
                                e.currentTarget.src = fallbackImage
                              }}
                            />
                          </div>
                        </CarouselItem>
                      ))}
                    </CarouselContent>
                    <CarouselPrevious 
                      className={isRTL ? "right-4 left-auto" : "left-4"}
                      onClick={handleManualPrev}
                    />
                    <CarouselNext 
                      className={isRTL ? "left-4 right-auto" : "right-4"}
                      onClick={handleManualNext}
                    />
                  </Carousel>
                </div>
              ) : displayImages.length === 1 ? (
                // Single image - show directly with fixed dimensions
                <div className="relative w-full h-[600px] overflow-hidden rounded-2xl shadow-2xl">
                  <motion.img
                    src={displayImages[0].imageUrl}
                    alt={t("hero.subtitle")}
                    className="w-full h-full object-cover rounded-2xl card-hover"
                    initial={{ opacity: 0, scale: 1.05 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6 }}
                    onError={(e) => {
                      e.currentTarget.src = fallbackImage
                    }}
                  />
                </div>
              ) : (
                // No images - show placeholder with fixed dimensions
                <div className="relative w-full h-[600px] overflow-hidden rounded-2xl shadow-2xl">
                  <img
                    src={fallbackImage}
                    alt={t("hero.subtitle")}
                    className="w-full h-full object-cover rounded-2xl card-hover"
                  />
                </div>
              )}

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
