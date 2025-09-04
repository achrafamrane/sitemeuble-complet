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
      name: isRTL ? "مريم دوبوا" : "Marie Dubois",
      location: isRTL ? "الجزائر" : "Alger",
      rating: 5,
      comment: isRTL
        ? "خدمة ممتازة ومنتجات ذات جودة استثنائية. صالوني لم يكن أجمل من هذا أبداً!"
        : "Excellent service et produits de qualité exceptionnelle. Mon salon n'a jamais été aussi beau !",
      avatar: "/placeholder.svg?height=60&width=60",
    },
    {
      id: 2,
      name: isRTL ? "بيير مارتن" : "Pierre Martin",
      location: isRTL ? "وهران" : "Oran",
      rating: 5,
      comment: isRTL
        ? "توصيل سريع وتركيب مثالي. أنصح بشدة بأمران للأثاث."
        : "Livraison rapide et montage impeccable. Je recommande vivement Amrane Meuble.",
      avatar: "/placeholder.svg?height=60&width=60",
    },
    {
      id: 3,
      name: isRTL ? "صوفيا لوران" : "Sophie Laurent",
      location: isRTL ? "قسنطينة" : "Constantine",
      rating: 5,
      comment: isRTL
        ? "مجموعة واسعة من الأثاث العصري بأسعار تنافسية جداً. خدمة العملاء في القمة!"
        : "Un large choix de meubles design à des prix très compétitifs. Service client au top !",
      avatar: "/placeholder.svg?height=60&width=60",
    },
  ]

  return (
    <section className="py-16 bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="section-title font-bold mb-4">{isRTL ? "ماذا يقول عملاؤنا" : "Ce que disent nos clients"}</h2>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            {isRTL
              ? "اكتشفوا شهادات عملائنا الراضين الذين وثقوا بأمران للأثاث لتحويل منازلهم"
              : "Découvrez les témoignages de nos clients satisfaits qui ont fait confiance à Amrane Meuble pour transformer leur intérieur"}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.2 }}
              viewport={{ once: true }}
              className="bg-gray-800 rounded-2xl p-6 relative card-hover"
            >
              <Quote className={`absolute top-4 w-8 h-8 text-yellow-400 opacity-50 ${isRTL ? "left-4" : "right-4"}`} />

              <div className="flex items-center mb-4 rtl:flex-row-reverse">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                ))}
              </div>

              <p className="text-gray-300 mb-6 italic leading-relaxed">"{testimonial.comment}"</p>

              <div className="flex items-center rtl:flex-row-reverse">
                <img
                  src={testimonial.avatar || "/placeholder.svg?height=48&width=48"}
                  alt={testimonial.name}
                  className="w-12 h-12 rounded-full mr-4 rtl:ml-4 rtl:mr-0"
                />
                <div>
                  <div className="font-semibold text-white">{testimonial.name}</div>
                  <div className="text-sm text-gray-400">{testimonial.location}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
