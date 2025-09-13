"use client"

import { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { motion } from "framer-motion"
import type { RootState, AppDispatch } from "@/store/store"
import { fetchProducts } from "@/store/slices/productsSlice"
import { fetchCategories } from "@/store/slices/categoriesSlice"
import { fetchPromotions } from "@/store/slices/promotionsSlice"
import HeroSection from "@/components/home/HeroSection"
import FeaturedProducts from "@/components/home/FeaturedProducts"
import CategoriesSection from "@/components/home/CategoriesSection"
import PromotionsSection from "@/components/home/PromotionsSection"
import TestimonialsSection from "@/components/home/TestimonialsSection"
import LoadingSpinner from "@/components/ui/LoadingSpinner"

export default function HomePage() {
  const dispatch = useDispatch<AppDispatch>()
  const { loading: productsLoading } = useSelector((state: RootState) => state.products)
  const { loading: categoriesLoading } = useSelector((state: RootState) => state.categories)
  const { loading: promotionsLoading } = useSelector((state: RootState) => state.promotions)

  useEffect(() => {
    dispatch(fetchProducts({ page: 0, size: 100, reset: true }))
    dispatch(fetchCategories())
    dispatch(fetchPromotions())
  }, [dispatch])

  const isLoading = productsLoading || categoriesLoading || promotionsLoading

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      <HeroSection />
      <FeaturedProducts />
      <CategoriesSection />
      <PromotionsSection />
      <TestimonialsSection />
    </motion.div>
  )
}
