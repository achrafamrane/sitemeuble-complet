"use client"

import { motion } from "framer-motion"
import { useTranslation } from "react-i18next"
import { Star, Quote } from "lucide-react"

export default function TestimonialsSection() {
  const { t, i18n } = useTranslation()
  const isRTL = i18n.language === "ar"

  const testimonials = [
    {
      id: 1,
      name: t("testimonials.testimonial1.name"),
      location: t("testimonials.testimonial1.location"),
      rating: 5,
      comment: t("testimonials.testimonial1.comment"),
      avatar: "/placeholder.svg?height=60&width=60",
    },
    {
      id: 2,
      name: t("testimonials.testimonial2.name"),
      location: t("testimonials.testimonial2.location"),
      rating: 5,
      comment: t("testimonials.testimonial2.comment"),
      avatar: "/placeholder.svg?height=60&width=60",
    },
    {
      id: 3,
      name: t("testimonials.testimonial3.name"),
      location: t("testimonials.testimonial3.location"),
      rating: 5,
      comment: t("testimonials.testimonial3.comment"),
      avatar: "/placeholder.svg?height=60&width=60",
    },
  ]

  return (
    <section className="py-16 bg-gray-900 text-white">
     
    </section>
  )
}
