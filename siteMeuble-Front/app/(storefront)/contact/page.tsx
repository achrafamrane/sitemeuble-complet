"use client"

import { motion } from "framer-motion"
import { useTranslation } from "react-i18next"
import { Mail, Phone, MapPin, Clock, Send, MessageSquare, HeadphonesIcon } from "lucide-react"
import ContactForm from "@/components/company/ContactForm"
import CompanyContact from "@/components/company/CompanyContact"
import { useClientService } from "@/hooks/useClientService"
import { Card, CardContent } from "@/components/ui/card"

export default function ContactPage() {
  const { t, i18n } = useTranslation()
  const { clientService, loading } = useClientService()
  const isRTL = i18n.language === "ar"

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-yellow-50/30 to-white">
      {/* Header Section */}
      <section className="bg-gradient-to-r from-yellow-400/10 via-yellow-500/10 to-yellow-400/10 border-b-2 border-yellow-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full mb-6 shadow-lg">
              <HeadphonesIcon className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              {t("contact.title")}
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              {t("contact.subtitle")}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact Information Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-1 space-y-6"
          >
            {/* Contact Info Card */}
            <Card className="border-2 border-yellow-200 shadow-lg bg-gradient-to-br from-white to-yellow-50/30">
              <CardContent className="pt-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <MessageSquare className="w-6 h-6 text-yellow-600" />
                  {t("contact.contactInfo")}
                </h2>
                <div className="space-y-6">
                  {clientService?.phone && (
                    <div className="flex items-start gap-4 group">
                      <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center group-hover:bg-yellow-200 transition-colors flex-shrink-0">
                        <Phone className="w-6 h-6 text-yellow-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-1">{t("contact.phone")}</h3>
                        <a
                          href={`tel:${clientService.phone.replace(/\s/g, '')}`}
                          className="text-yellow-600 hover:text-yellow-700 transition-colors"
                        >
                          {clientService.phone}
                        </a>
                      </div>
                    </div>
                  )}

                  {clientService?.email && (
                    <div className="flex items-start gap-4 group">
                      <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center group-hover:bg-yellow-200 transition-colors flex-shrink-0">
                        <Mail className="w-6 h-6 text-yellow-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-1">{t("contact.email")}</h3>
                        <a
                          href={`mailto:${clientService.email}`}
                          className="text-yellow-600 hover:text-yellow-700 transition-colors break-all"
                        >
                          {clientService.email}
                        </a>
                      </div>
                    </div>
                  )}

                  {clientService?.address && (
                    <div className="flex items-start gap-4 group">
                      <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center group-hover:bg-yellow-200 transition-colors flex-shrink-0">
                        <MapPin className="w-6 h-6 text-yellow-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-1">{t("contact.address")}</h3>
                        <p className="text-gray-600">{clientService.address}</p>
                        <a
                          href={`https://maps.google.com/?q=${encodeURIComponent(clientService.address)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-yellow-600 hover:text-yellow-700 transition-colors text-sm mt-1 inline-block"
                        >
                          {t("contact.viewOnMap")} →
                        </a>
                      </div>
                    </div>
                  )}

                  {(clientService?.workingDays || clientService?.workingHours) && (
                    <div className="flex items-start gap-4 group">
                      <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center group-hover:bg-yellow-200 transition-colors flex-shrink-0">
                        <Clock className="w-6 h-6 text-yellow-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-1">{t("contact.workingHours")}</h3>
                        <p className="text-gray-600">
                          {clientService.workingDays}
                          {clientService.workingDays && clientService.workingHours && " - "}
                          {clientService.workingHours}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Quick Contact Card 
            <Card className="border-2 border-yellow-200 shadow-lg bg-gradient-to-br from-yellow-50 to-yellow-100/50">
              <CardContent className="pt-6">
                <div className="text-center">
                  <Send className="w-12 h-12 text-yellow-600 mx-auto mb-4" />
                  <h3 className="text-lg font-bold text-gray-900 mb-2">
                    Besoin d'aide ?
                  </h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Notre équipe est disponible pour vous accompagner dans votre projet.
                  </p>
                  <div className="space-y-2 text-sm text-gray-700">
                    <p>✓ Réponse rapide garantie</p>
                    <p>✓ Conseils personnalisés</p>
                    <p>✓ Support après-vente</p>
                  </div>
                </div>
              </CardContent>
            </Card>*/}
          </motion.div>

          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="lg:col-span-2"
          >
            <ContactForm />
          </motion.div>
        </div>

        {/* Additional Information Section 
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-12"
        >
          <Card className="border-2 border-yellow-200 shadow-lg bg-gradient-to-r from-yellow-50/50 to-white">
            <CardContent className="pt-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Pourquoi nous contacter ?
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <MessageSquare className="w-8 h-8 text-yellow-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Questions produits</h3>
                  <p className="text-sm text-gray-600">
                    Besoin d'informations sur nos produits ? Nous sommes là pour vous renseigner.
                  </p>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <HeadphonesIcon className="w-8 h-8 text-yellow-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Support technique</h3>
                  <p className="text-sm text-gray-600">
                    Problème avec votre commande ? Notre équipe vous assiste rapidement.
                  </p>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Send className="w-8 h-8 text-yellow-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Devis personnalisé</h3>
                  <p className="text-sm text-gray-600">
                    Demandez un devis sur mesure pour vos projets d'aménagement.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>*/}
      </div>
    </div>
  )
}

