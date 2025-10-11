"use client"

import { useSelector } from "react-redux"
import { motion } from "framer-motion"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import type { RootState } from "@/store/store"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, Clock } from "lucide-react"

export default function PromotionsSection() {
  const { t, i18n } = useTranslation()
  const { items: promotions } = useSelector((state: RootState) => state.promotions)
  const isRTL = i18n.language === "ar"

  // Get first 2 promotions
  const displayPromotions = promotions.slice(0, 2)

  return (
    <section className="py-16 bg-gradient-to-br from-yellow-50 via-white to-yellow-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="section-title font-bold text-gray-900 mb-4">{t("promotions.title")}</h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">{t("promotions.description")}</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {displayPromotions.map((promotion, index) => (
            <motion.div
              key={promotion.id}
              initial={{ opacity: 0, x: isRTL ? (index === 0 ? 50 : -50) : index === 0 ? -50 : 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: index * 0.2 }}
              viewport={{ once: true }}
            >
              <div className="relative overflow-hidden rounded-2xl shadow-lg bg-white card-hover">
                <img
                  src={promotion.image || "/placeholder.svg?height=300&width=600"}
                  alt={promotion.title}
                  className="w-full h-64 object-cover"
                />
                <div className="absolute top-4 left-4 rtl:right-4 rtl:left-auto flex flex-col gap-2">
                  {promotion.type === "PERCENTAGE" && (
                    <Badge className="bg-red-500 text-white text-lg px-4 py-2 font-bold">-{promotion.discount}%</Badge>
                  )}
                  {promotion.type === "FIXED" && (
                    <Badge className="bg-blue-500 text-white text-lg px-4 py-2 font-bold">-{promotion.discount}DA</Badge>
                  )}
                  {promotion.type === "SHIPPING" && (
                    <Badge className="bg-green-500 text-white text-lg px-4 py-2 font-bold">{t("common.freeShipping")}</Badge>
                  )}
                  {/* Scope badge */}
                  <Badge className="bg-purple-500 text-white text-sm px-3 py-1 font-bold">
                    {promotion.scope === "ALL_PRODUCTS" && t("promotions.scope.allProducts")}
                    {promotion.scope === "SPECIFIC_CATEGORIES" && t("promotions.scope.specificCategories")}
                    {promotion.scope === "ALL_PACKS" && t("promotions.scope.allPacks")}
                    {promotion.scope === "SPECIFIC_PRODUCTS" && t("promotions.scope.specificProducts")}
                  </Badge>
                </div>
                <div className="p-6">
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">{promotion.title}</h3>
                  <p className="text-gray-600 mb-4">{promotion.description}</p>
                  <div className="flex items-center text-sm text-gray-500 mb-4 rtl:flex-row-reverse">
                    <Clock className={`w-4 h-4 ${isRTL ? "ml-2" : "mr-2"}`} />
                    {t("promotions.validUntil")}{" "}
                    {new Date(promotion.validUntil).toLocaleDateString(isRTL ? "ar-DZ" : "fr-FR")}
                  </div>
                  <Button
                    asChild
                    className="w-full"
                  >
                    <Link href="/promotions">
                      {t("promotions.takeAdvantage")}
                      <ArrowRight className={`w-4 h-4 ${isRTL ? "mr-2" : "ml-2"}`} />
                    </Link>
                  </Button>
                </div>
              </div>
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
          <Button
            asChild
            className="px-8 py-4"
          >
            <Link href="/promotions">
              {t("promotions.viewAllPromotions")}
              <ArrowRight className={`w-5 h-5 ${isRTL ? "mr-2" : "ml-2"}`} />
            </Link>
          </Button>
        </motion.div>
      </div>
    </section>
  )
}
