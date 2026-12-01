"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { motion } from "framer-motion"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { ChevronRight, ChevronLeft, ArrowRight, ArrowLeft } from "lucide-react"
import HeroDescription from "@/components/company/HeroDescription"
import { useClientService } from "@/hooks/useClientService"
import { useHeroImage } from "@/hooks/useHeroImage"
import { cn } from "@/lib/utils"

export default function HeroSection() {
  const { t, i18n } = useTranslation()
  const { clientService } = useClientService()
  const { heroImages, loading: heroImageLoading } = useHeroImage()
  const [mounted, setMounted] = useState(false)
  const isRTL = mounted && i18n.language === "ar"
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const touchStartX = useRef<number | null>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Sort images by sortOrder (ascending)
  const displayImages = heroImages.length > 0
    ? [...heroImages].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
    : []

  const fallbackImage = "/placeholder.jpg"

  // Consistent navigation: Next advances (0 -> 1 -> 2), Prev goes back (2 -> 1 -> 0)
  const handleNext = useCallback(() => {
    if (displayImages.length <= 1) return
    setCurrentIndex((prev) => (prev + 1) % displayImages.length)
  }, [displayImages.length])

  const handlePrev = useCallback(() => {
    if (displayImages.length <= 1) return
    setCurrentIndex((prev) => (prev - 1 + displayImages.length) % displayImages.length)
  }, [displayImages.length])

  // Auto-play timer (6 seconds)
  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }

    if (displayImages.length <= 1 || isPaused) return

    intervalRef.current = setInterval(() => {
      handleNext()
    }, 6000)

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [displayImages.length, isPaused, handleNext])

  // Touch gesture handlers for mobile swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return
    const diff = e.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        // Swiped right -> go to previous
        handlePrev()
      } else {
        // Swiped left -> go to next
        handleNext()
      }
    }
    touchStartX.current = null
  }

  // Company texts
  const compName = (isRTL && clientService?.companyNameAr?.trim()
    ? clientService.companyNameAr
    : clientService?.companyName)?.trim()

  const compSubtitle = (isRTL && clientService?.subtitleAr?.trim()
    ? clientService.subtitleAr
    : clientService?.subtitle)?.trim()

  return (
    <section
      className="relative w-full overflow-hidden bg-neutral-950 text-white h-[480px] sm:h-[560px] lg:h-[640px] xl:h-[700px] flex items-center select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* 1. CROSS-FADE IMAGE SLIDER (100% RELIABLE IN BOTH ARABIC & FRENCH) */}
      <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none">
        {heroImageLoading ? (
          <div className="w-full h-full bg-neutral-900 animate-pulse flex items-center justify-center">
            <div className="text-neutral-500 text-sm">Chargement...</div>
          </div>
        ) : displayImages.length > 0 ? (
          displayImages.map((image, index) => {
            const isActive = currentIndex === index
            return (
              <div
                key={image.id}
                className={cn(
                  "absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out",
                  isActive ? "opacity-100 z-10" : "opacity-0 z-0"
                )}
              >
                <img
                  src={image.imageUrl}
                  alt={`${compSubtitle || compName || "Hero"} - ${index + 1}`}
                  className="w-full h-full object-cover object-center"
                  loading={index === 0 ? "eager" : "lazy"}
                  onError={(e) => {
                    if (e.currentTarget.src !== fallbackImage) {
                      e.currentTarget.src = fallbackImage
                    }
                  }}
                />
              </div>
            )
          })
        ) : (
          <div className="w-full h-full">
            <img
              src={fallbackImage}
              alt={compSubtitle || compName || "Hero"}
              className="w-full h-full object-cover object-center"
            />
          </div>
        )}

        {/* SUBTLE NATURAL GRADIENT OVERLAY (FOR CRISP TEXT CONTRAST) */}
        <div
          className={cn(
            "absolute inset-0 z-15 pointer-events-none transition-all duration-300",
            isRTL
              ? "bg-gradient-to-l from-black/75 via-black/35 to-transparent"
              : "bg-gradient-to-r from-black/75 via-black/35 to-transparent"
          )}
        />
      </div>

      {/* 2. OVERLAY CONTENT: CLEAN, MINIMAL LUXURY TYPOGRAPHY DIRECTLY OVER IMAGE */}
      <div className="relative z-20 w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 pointer-events-none">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className={cn(
            "max-w-md sm:max-w-lg pointer-events-auto",
            isRTL ? "text-right me-auto" : "text-left ms-0"
          )}
        >
          {/* Main Title: Bold, Elegant, All-Caps */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[52px] font-extrabold text-white tracking-wide uppercase leading-tight drop-shadow-[0_2px_14px_rgba(0,0,0,0.9)]">
            {compSubtitle || (isRTL ? "الأناقة والراحة" : "MASTERED LUXURY")}
          </h1>

          {/* Subtitle / Description */}
          <div className="mt-4 mb-7">
            {compName && (
              <p className="text-sm sm:text-base font-semibold text-amber-300 drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)] mb-1">
                {isRTL ? `مرحباً بكم في ${compName}` : compName}
              </p>
            )}
            <HeroDescription
              className="text-sm sm:text-base md:text-lg text-white/95 font-light leading-relaxed drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] max-w-md"
              fallbackText={t("hero.description")}
            />
          </div>

          {/* Solid Luxury Amber Button (Proper Arabic Typography with No Broken Letter-Spacing) */}
          <div className="flex items-center gap-3">
            <Link
              href="/produits"
              className={cn(
                "inline-flex items-center justify-center bg-[#E5933A] hover:bg-[#D48228] text-white px-7 py-3.5 rounded-sm sm:rounded-md shadow-xl transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 font-bold",
                isRTL
                  ? "text-sm sm:text-base tracking-normal font-sans"
                  : "text-xs sm:text-sm tracking-widest uppercase"
              )}
            >
              <span>{isRTL ? "اكتشف المجموعة" : t("hero.discoverCollection", "DISCOVER COLLECTION")}</span>
              {isRTL ? (
                <ArrowLeft className="w-4 h-4 me-2 transition-transform group-hover:-translate-x-1" />
              ) : (
                <ArrowRight className="w-4 h-4 ms-2 transition-transform group-hover:translate-x-1" />
              )}
            </Link>
          </div>
        </motion.div>
      </div>

      {/* 3. SLIDE CONTROLS (ARROWS & PAGINATION DOTS) */}
      {displayImages.length > 1 && (
        <>
          {/* Left Arrow: Smoothly navigates left / previous */}
          <button
            onClick={handlePrev}
            className="hidden sm:flex absolute left-5 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-black/30 hover:bg-black/60 text-white/80 hover:text-white backdrop-blur-xs items-center justify-center transition-all cursor-pointer shadow-lg hover:scale-105 active:scale-95"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Right Arrow: Smoothly navigates right / next */}
          <button
            onClick={handleNext}
            className="hidden sm:flex absolute right-5 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-black/30 hover:bg-black/60 text-white/80 hover:text-white backdrop-blur-xs items-center justify-center transition-all cursor-pointer shadow-lg hover:scale-105 active:scale-95"
            aria-label="Next slide"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Minimal Pagination Dots at Bottom Center */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-black/35 backdrop-blur-xs shadow-md">
            {displayImages.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                className={cn(
                  "transition-all duration-300 rounded-full cursor-pointer",
                  currentIndex === i
                    ? "w-2.5 h-2.5 bg-white scale-110 shadow-sm"
                    : "w-2 h-2 bg-white/40 hover:bg-white/70"
                )}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  )
}
