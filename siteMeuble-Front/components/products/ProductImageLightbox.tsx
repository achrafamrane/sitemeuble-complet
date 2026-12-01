"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ZoomIn, ZoomOut, RotateCcw, X, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"

interface ProductImageLightboxProps {
  isOpen: boolean
  onClose: () => void
  images: string[]
  initialIndex?: number
  productName: string
  isRTL?: boolean
}

export default function ProductImageLightbox({
  isOpen,
  onClose,
  images = [],
  initialIndex = 0,
  productName,
  isRTL = false,
}: ProductImageLightboxProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex)
  const [zoomLevel, setZoomLevel] = useState(1) // 1x to 3.5x
  const [panPosition, setPanPosition] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const dragStartRef = useRef({ x: 0, y: 0 })
  const initialPinchDistanceRef = useRef<number | null>(null)
  const initialZoomRef = useRef<number>(1)

  // Sync index when initialIndex changes or modal opens
  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(initialIndex >= 0 && initialIndex < images.length ? initialIndex : 0)
      setZoomLevel(1)
      setPanPosition({ x: 0, y: 0 })
    }
  }, [isOpen, initialIndex, images.length])

  // Reset zoom & pan when image changes
  const changeImage = useCallback((newIndex: number) => {
    setCurrentIndex(newIndex)
    setZoomLevel(1)
    setPanPosition({ x: 0, y: 0 })
  }, [])

  const handleNext = useCallback(() => {
    if (images.length <= 1) return
    const nextIdx = (currentIndex + 1) % images.length
    changeImage(nextIdx)
  }, [currentIndex, images.length, changeImage])

  const handlePrev = useCallback(() => {
    if (images.length <= 1) return
    const prevIdx = (currentIndex - 1 + images.length) % images.length
    changeImage(prevIdx)
  }, [currentIndex, images.length, changeImage])

  // Zoom controls
  const handleZoomIn = useCallback(() => {
    setZoomLevel((prev) => Math.min(3.5, Number((prev + 0.5).toFixed(2))))
  }, [])

  const handleZoomOut = useCallback(() => {
    setZoomLevel((prev) => {
      const next = Math.max(1, Number((prev - 0.5).toFixed(2)))
      if (next === 1) {
        setPanPosition({ x: 0, y: 0 })
      }
      return next
    })
  }, [])

  const handleResetZoom = useCallback(() => {
    setZoomLevel(1)
    setPanPosition({ x: 0, y: 0 })
  }, [])

  // Double click toggles 1x <-> 2x
  const handleDoubleClick = (e: React.MouseEvent) => {
    e.preventDefault()
    if (zoomLevel > 1) {
      handleResetZoom()
    } else {
      setZoomLevel(2)
    }
  }

  // Keyboard navigation & zoom shortcuts
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose()
      } else if (e.key === "ArrowRight") {
        if (isRTL) handlePrev()
        else handleNext()
      } else if (e.key === "ArrowLeft") {
        if (isRTL) handleNext()
        else handlePrev()
      } else if (e.key === "+" || e.key === "=") {
        handleZoomIn()
      } else if (e.key === "-" || e.key === "_") {
        handleZoomOut()
      } else if (e.key === "0") {
        handleResetZoom()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    // Prevent body scroll while lightbox is open
    document.body.style.overflow = "hidden"

    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      document.body.style.overflow = ""
    }
  }, [isOpen, onClose, handleNext, handlePrev, handleZoomIn, handleZoomOut, handleResetZoom, isRTL])

  // Mouse wheel zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault()
    if (e.deltaY < 0) {
      setZoomLevel((prev) => Math.min(3.5, Number((prev + 0.25).toFixed(2))))
    } else {
      setZoomLevel((prev) => {
        const next = Math.max(1, Number((prev - 0.25).toFixed(2)))
        if (next === 1) {
          setPanPosition({ x: 0, y: 0 })
        }
        return next
      })
    }
  }

  // Mouse drag panning when zoomed
  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoomLevel <= 1) return
    e.preventDefault()
    setIsDragging(true)
    dragStartRef.current = {
      x: e.clientX - panPosition.x,
      y: e.clientY - panPosition.y,
    }
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || zoomLevel <= 1) return
    e.preventDefault()
    setPanPosition({
      x: e.clientX - dragStartRef.current.x,
      y: e.clientY - dragStartRef.current.y,
    })
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  // Touch drag & pinch-to-zoom for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1 && zoomLevel > 1) {
      setIsDragging(true)
      dragStartRef.current = {
        x: e.touches[0].clientX - panPosition.x,
        y: e.touches[0].clientY - panPosition.y,
      }
    } else if (e.touches.length === 2) {
      const distance = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      )
      initialPinchDistanceRef.current = distance
      initialZoomRef.current = zoomLevel
    }
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 1 && isDragging && zoomLevel > 1) {
      setPanPosition({
        x: e.touches[0].clientX - dragStartRef.current.x,
        y: e.touches[0].clientY - dragStartRef.current.y,
      })
    } else if (e.touches.length === 2 && initialPinchDistanceRef.current !== null) {
      const distance = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      )
      const scale = distance / initialPinchDistanceRef.current
      const nextZoom = Math.min(3.5, Math.max(1, Number((initialZoomRef.current * scale).toFixed(2))))
      setZoomLevel(nextZoom)
      if (nextZoom === 1) {
        setPanPosition({ x: 0, y: 0 })
      }
    }
  }

  const handleTouchEnd = () => {
    setIsDragging(false)
    initialPinchDistanceRef.current = null
  }

  if (!isOpen) return null

  const currentImage = images[currentIndex] || "/placeholder.svg"

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col select-none touch-none"
        dir={isRTL ? "rtl" : "ltr"}
      >
        {/* Top Header Bar */}
        <div className="relative z-20 flex items-center justify-between px-3 sm:px-6 py-3 bg-gradient-to-b from-black/80 to-transparent text-white">
          {/* Left: Product title & counter */}
          <div className="flex items-center gap-3 min-w-0 pr-2">
            <span className="text-xs sm:text-sm font-medium px-2.5 py-1 bg-white/10 rounded-full shrink-0">
              {currentIndex + 1} / {Math.max(images.length, 1)}
            </span>
            <h2 className="text-xs sm:text-sm font-semibold truncate text-gray-200 hidden xs:block max-w-[180px] sm:max-w-md">
              {productName}
            </h2>
          </div>

          {/* Right: Zoom controls & Close */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Zoom Out Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleZoomOut}
              disabled={zoomLevel <= 1}
              className="h-8 w-8 sm:h-9 sm:w-9 p-0 text-white hover:bg-white/20 hover:text-white disabled:opacity-30 rounded-full"
              title="Zoom out (-)"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-4 h-4 sm:w-5 sm:h-5" />
            </Button>

            {/* Current Zoom Level Percentage Badge */}
            <button
              onClick={handleResetZoom}
              className="text-[11px] sm:text-xs font-mono font-bold px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-yellow-400 transition-colors"
              title="Reset zoom (0)"
            >
              {Math.round(zoomLevel * 100)}%
            </button>

            {/* Zoom In Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleZoomIn}
              disabled={zoomLevel >= 3.5}
              className="h-8 w-8 sm:h-9 sm:w-9 p-0 text-white hover:bg-white/20 hover:text-white disabled:opacity-30 rounded-full"
              title="Zoom in (+)"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-4 h-4 sm:w-5 sm:h-5" />
            </Button>

            {/* Reset Zoom Button */}
            {zoomLevel > 1 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleResetZoom}
                className="h-8 w-8 sm:h-9 sm:w-9 p-0 text-white hover:bg-white/20 hover:text-white rounded-full hidden sm:inline-flex"
                title="Reset zoom"
                aria-label="Reset zoom"
              >
                <RotateCcw className="w-4 h-4" />
              </Button>
            )}

            <div className="h-5 w-px bg-white/20 mx-1" />

            {/* Close Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-8 w-8 sm:h-9 sm:w-9 p-0 text-white hover:bg-red-500/80 hover:text-white rounded-full transition-colors"
              title="Close (Esc)"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Main Interactive Zoom Viewport */}
        <div
          className="relative flex-1 w-full h-full overflow-hidden flex items-center justify-center"
          onWheel={handleWheel}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          style={{
            cursor: zoomLevel > 1 ? (isDragging ? "grabbing" : "grab") : "zoom-in",
          }}
        >
          {/* Left image button */}
          {images.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                if (isRTL) handleNext()
                else handlePrev()
              }}
              className="carousel-nav-button absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-30 p-2 sm:p-3 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/20 backdrop-blur-md transition-all hover:scale-110 active:scale-90"
              title={isRTL ? "الصورة التالية" : "Image précédente"}
              aria-label={isRTL ? "الصورة التالية" : "Image précédente"}
            >
              <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          )}

          {/* Right image button */}
          {images.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                if (isRTL) handlePrev()
                else handleNext()
              }}
              className="carousel-nav-button absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-30 p-2 sm:p-3 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/20 backdrop-blur-md transition-all hover:scale-110 active:scale-90"
              title={isRTL ? "الصورة السابقة" : "Image suivante"}
              aria-label={isRTL ? "الصورة السابقة" : "Image suivante"}
            >
              <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          )}

          {/* Image Container with Dynamic Transform */}
          <div
            className="w-full h-full flex items-center justify-center p-4 sm:p-8"
            onDoubleClick={handleDoubleClick}
          >
            {/* Standard img tag avoids next/image optimization proxy and uses direct CORS-enabled asset */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={currentImage}
              alt={productName}
              draggable={false}
              className="max-h-[80vh] max-w-[90vw] object-contain select-none transition-transform will-change-transform"
              style={{
                transform: `scale(${zoomLevel}) translate(${panPosition.x / zoomLevel}px, ${panPosition.y / zoomLevel}px)`,
                transition: isDragging ? "none" : "transform 0.15s ease-out",
              }}
            />
          </div>
        </div>

        {/* Bottom Bar: Thumbnail Strip & Hints */}
        <div className="relative z-20 px-4 py-3 bg-gradient-to-t from-black/85 via-black/50 to-transparent flex flex-col items-center gap-2">
          {/* Thumbnails strip */}
          {images.length > 1 && (
            <div className="flex items-center gap-2 max-w-full overflow-x-auto py-1 px-2 no-scrollbar">
              {images.map((img, idx) => (
                <button
                  key={`lightbox-thumb-${idx}`}
                  onClick={() => changeImage(idx)}
                  className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-lg overflow-hidden border-2 transition-all shrink-0 ${
                    currentIndex === idx
                      ? "border-yellow-400 scale-105 shadow-lg shadow-yellow-400/20"
                      : "border-white/30 opacity-60 hover:opacity-100 hover:border-white"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img}
                    alt={`Thumbnail ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* User Hint */}
          <p className="text-[10px] sm:text-xs text-gray-400 text-center">
            {isRTL
              ? "انقر مرتين أو استخدم الأزرار للتكبير والتصغير • اسحب الصورة للتنقل"
              : "Double-cliquez ou utilisez les boutons pour zoomer • Glissez pour déplacer l'image"
            }
          </p>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
