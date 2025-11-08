"use client"

import { useState, useRef, useEffect } from "react"
import { motion } from "framer-motion"
import ProductCard from "./ProductCard"
import type { Product } from "@/store/slices/productsSlice"
import type { Promotion } from "@/store/slices/promotionsSlice"

interface LazyProductCardProps {
  product: Product
  onAddToCart?: (product: Product) => void
  onQuickPreview?: (product: Product) => void
  index: number
  promotion?: Promotion | null
}

function LazyProductCard({ product, onAddToCart, onQuickPreview, index, promotion }: LazyProductCardProps) {
  const [isVisible, setIsVisible] = useState(false)
  const [hasBeenVisible, setHasBeenVisible] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          setHasBeenVisible(true)
          observer.disconnect()
        }
      },
      {
        rootMargin: "100px" // Load when 100px away from viewport
      }
    )

    if (cardRef.current) {
      observer.observe(cardRef.current)
    }

    return () => observer.disconnect()
  }, [])

  return (
    <div ref={cardRef} className="w-full">
      {hasBeenVisible ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05, duration: 0.3 }}
        >
          <ProductCard
            product={product}
            onAddToCart={onAddToCart}
            onQuickPreview={onQuickPreview}
            promotion={promotion}
          />
        </motion.div>
      ) : (
        <div className="w-full h-96 bg-gray-100 rounded-2xl animate-pulse">
          <div className="p-4 space-y-3">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-6 bg-gray-200 rounded w-1/3"></div>
          </div>
        </div>
      )}
    </div>
  )
}

export default LazyProductCard
