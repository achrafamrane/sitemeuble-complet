"use client"

import { useSelector } from "react-redux"
import { motion } from "framer-motion"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import type { RootState } from "@/store/store"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"

export default function CategoriesSection() {
  const { t, i18n } = useTranslation()
  const { items: categories } = useSelector((state: RootState) => state.categories)
  const isRTL = i18n.language === "ar"

  // Filter only active categories and get first 6
  const activeCategories = categories.filter(category => category.active)
  const displayCategories = activeCategories.slice(0, 6)

  return (
    <section className="py-16 bg-white">
      {/* Main container with responsive padding */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }} // Start invisible and 20px below
          whileInView={{ opacity: 1, y: 0 }} // Animate to visible and original position
          transition={{ duration: 0.6 }} // Animation duration
          viewport={{ once: true }} // Only animate once when in view
          className="text-center mb-12"
        >
          <h2 className="section-title font-bold text-gray-900 mb-4">{t("categories.title")}</h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">{t("categories.description")}</p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {displayCategories.map((category, index) => (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }} // Stagger animation with delay
              viewport={{ once: true }}
            >
              <Link href={`/produits?category=${category.slug}`}>
                <div className="group relative overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
                  <img
                    src={category.image || "/placeholder.svg?height=300&width=300"}
                    alt={category.name}
                    className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
                  <div className="absolute inset-0 flex flex-col justify-end p-6 text-white">
                    <div className="text-4xl mb-2">{category.icon}</div>
                    <h3 className="text-2xl font-bold mb-2">{category.name}</h3>
                    <p className="text-sm mb-3 opacity-90">{category.description}</p>
                    <div className="text-sm font-medium text-yellow-400">
                      {category.productCount} {t("categories.productsAvailable")}
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <Button asChild className="btn-outline">
            <Link href="/categories">
              {t("categories.viewAllCategories")}
              <ArrowRight className={`w-5 h-5 ${isRTL ? "mr-2" : "ml-2"}`} />
            </Link>
          </Button>
        </motion.div>
      </div>
    </section>
  )
}
