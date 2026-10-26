"use client"

import React, { useState } from "react"
import { motion } from "framer-motion"
import { useTranslation } from "react-i18next"
import { Mail, Send, AlertCircle, CheckCircle2, Phone, User, MessageSquare, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "sonner"
import { API_CONFIG } from "@/lib/config"
import { trackContact } from "@/lib/pixel"

interface ContactFormData {
  name: string
  email: string
  phone: string
  subject: string
  message: string
}

interface ContactFormErrors {
  name?: string
  email?: string
  phone?: string
  subject?: string
  message?: string
}

interface ContactFormProps {
  className?: string
  variant?: "default" | "compact"
  showTitle?: boolean
}

export default function ContactForm({ 
  className = "", 
  variant = "default",
  showTitle = true 
}: ContactFormProps) {
  const { t } = useTranslation()
  const [formData, setFormData] = useState<ContactFormData>({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  })

  const [errors, setErrors] = useState<ContactFormErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleInputChange = (field: keyof ContactFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }))
    }
    // Reset submitted state when user starts typing
    if (submitted) {
      setSubmitted(false)
    }
  }

  const validateForm = (): boolean => {
    const newErrors: ContactFormErrors = {}

    if (!formData.name.trim()) {
      newErrors.name = t("contact.nameRequired")
    } else if (formData.name.trim().length < 2) {
      newErrors.name = t("contact.nameMinLength")
    } else if (formData.name.trim().length > 100) {
      newErrors.name = t("contact.nameMaxLength")
    }

    if (!formData.email.trim()) {
      newErrors.email = t("contact.emailRequired")
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = t("contact.emailInvalid")
    } else if (formData.email.length > 255) {
      newErrors.email = t("contact.emailMaxLength")
    }

    if (formData.phone.trim()) {
      const phoneRegex = /^[+]?[0-9\s\-\(\)]{8,20}$/
      if (!phoneRegex.test(formData.phone)) {
        newErrors.phone = t("contact.phoneInvalid")
      }
      if (formData.phone.length > 20) {
        newErrors.phone = t("contact.phoneMaxLength")
      }
    }

    if (formData.subject.trim() && formData.subject.length > 200) {
      newErrors.subject = t("contact.subjectMaxLength")
    }

    if (!formData.message.trim()) {
      newErrors.message = t("contact.messageRequired")
    } else if (formData.message.trim().length < 10) {
      newErrors.message = t("contact.messageMinLength")
    } else if (formData.message.trim().length > 5000) {
      newErrors.message = t("contact.messageMaxLength")
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      toast.error(t("contact.formErrorsToast"))
      return
    }

    setSubmitting(true)

    try {
      const response = await fetch(`${API_CONFIG.apiUrl}/contacts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim() || null,
          subject: formData.subject.trim() || null,
          message: formData.message.trim(),
          status: "UNREAD",
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || `Erreur ${response.status}: ${response.statusText}`)
      }

      const result = await response.json()
      
      // Track Contact event for Meta and TikTok pixels
      trackContact({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim() || undefined,
        subject: formData.subject.trim() || undefined,
      })

      toast.success(t("contact.successToast"))
      setSubmitted(true)

      // Reset form after successful submission
      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      })
      setErrors({})
    } catch (error) {
      console.error("Error submitting contact form:", error)
      toast.error(
        error instanceof Error 
          ? error.message 
          : t("contact.errorToast")
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (variant === "compact") {
    return (
      <Card className={`border-2 border-yellow-200 shadow-xl bg-gradient-to-br from-white to-yellow-50/30 ${className}`}>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name-compact" className="text-sm font-semibold flex items-center gap-2">
                  <User className="w-4 h-4 text-yellow-600" />
                  {t("contact.fullName")} *
                </Label>
                <Input
                  id="name-compact"
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder={t("contact.namePlaceholder")}
                  className={errors.name ? "border-red-500" : "border-yellow-200 focus:border-yellow-400"}
                  disabled={submitting}
                />
                {errors.name && (
                  <p className="text-xs text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email-compact" className="text-sm font-semibold flex items-center gap-2">
                  <Mail className="w-4 h-4 text-yellow-600" />
                  {t("contact.email")} *
                </Label>
                <Input
                  id="email-compact"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  placeholder={t("contact.emailPlaceholder")}
                  className={errors.email ? "border-red-500" : "border-yellow-200 focus:border-yellow-400"}
                  disabled={submitting}
                />
                {errors.email && (
                  <p className="text-xs text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {errors.email}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="message-compact" className="text-sm font-semibold flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-yellow-600" />
                {t("contact.message")} *
              </Label>
              <Textarea
                id="message-compact"
                value={formData.message}
                onChange={(e) => handleInputChange("message", e.target.value)}
                placeholder={t("contact.messagePlaceholderCompact")}
                rows={4}
                className={errors.message ? "border-red-500" : "border-yellow-200 focus:border-yellow-400"}
                disabled={submitting}
              />
              {errors.message && (
                <p className="text-xs text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              disabled={submitting}
              className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all"
            >
              {submitting ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{t("contact.sending")}</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Send className="w-4 h-4" />
                  <span>{t("contact.send")}</span>
                </div>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className={className}
    >
      <Card className="border-2 border-yellow-200 shadow-2xl bg-gradient-to-br from-white via-yellow-50/50 to-white overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-yellow-400/10 via-yellow-500/10 to-yellow-400/10 border-b-2 border-yellow-200">
          {showTitle && (
            <CardTitle className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center shadow-lg">
                <Mail className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="text-2xl font-bold text-gray-900 block">{t("contact.formTitle")}</span>
                <span className="text-sm font-normal text-gray-600">
                  {t("contact.formSubtitle")}
                </span>
              </div>
            </CardTitle>
          )}
        </CardHeader>
        <CardContent className="pt-6">
          {submitted ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-8"
            >
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                {t("contact.messageSentSuccess")}
              </h3>
              <p className="text-gray-600 mb-4">
                {t("contact.messageSentDesc")}
              </p>
              <Button
                onClick={() => setSubmitted(false)}
                variant="outline"
                className="border-yellow-300 text-yellow-700 hover:bg-yellow-50"
              >
                {t("contact.sendAnotherMessage")}
              </Button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Name and Email Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <User className="w-4 h-4 text-yellow-600" />
                    {t("contact.fullName")} *
                  </Label>
                  <Input
                    id="name"
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    placeholder={t("contact.fullNamePlaceholder")}
                    className={`h-12 ${errors.name ? "border-red-500 focus:border-red-500 focus:ring-red-500" : "border-yellow-200 focus:border-yellow-400 focus:ring-yellow-400"}`}
                    disabled={submitting}
                  />
                  {errors.name && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-sm text-red-600 flex items-center gap-1"
                    >
                      <AlertCircle className="w-4 h-4" />
                      {errors.name}
                    </motion.p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <Mail className="w-4 h-4 text-yellow-600" />
                    {t("contact.email")} *
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    placeholder={t("contact.emailPlaceholder")}
                    className={`h-12 ${errors.email ? "border-red-500 focus:border-red-500 focus:ring-red-500" : "border-yellow-200 focus:border-yellow-400 focus:ring-yellow-400"}`}
                    disabled={submitting}
                  />
                  {errors.email && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-sm text-red-600 flex items-center gap-1"
                    >
                      <AlertCircle className="w-4 h-4" />
                      {errors.email}
                    </motion.p>
                  )}
                </div>
              </div>

              {/* Phone and Subject Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <Phone className="w-4 h-4 text-yellow-600" />
                    {t("contact.phoneOptional")} <span className="text-gray-400 font-normal">({t("contact.optional")})</span>
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                    placeholder={t("contact.phonePlaceholder")}
                    className={`h-12 ${errors.phone ? "border-red-500 focus:border-red-500 focus:ring-red-500" : "border-yellow-200 focus:border-yellow-400 focus:ring-yellow-400"}`}
                    disabled={submitting}
                  />
                  {errors.phone && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-sm text-red-600 flex items-center gap-1"
                    >
                      <AlertCircle className="w-4 h-4" />
                      {errors.phone}
                    </motion.p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subject" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-yellow-600" />
                    {t("contact.subjectOptional")} <span className="text-gray-400 font-normal">({t("contact.optional")})</span>
                  </Label>
                  <Input
                    id="subject"
                    type="text"
                    value={formData.subject}
                    onChange={(e) => handleInputChange("subject", e.target.value)}
                    placeholder={t("contact.subjectPlaceholder")}
                    className={`h-12 ${errors.subject ? "border-red-500 focus:border-red-500 focus:ring-red-500" : "border-yellow-200 focus:border-yellow-400 focus:ring-yellow-400"}`}
                    disabled={submitting}
                  />
                  {errors.subject && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-sm text-red-600 flex items-center gap-1"
                    >
                      <AlertCircle className="w-4 h-4" />
                      {errors.subject}
                    </motion.p>
                  )}
                </div>
              </div>

              {/* Message */}
              <div className="space-y-2">
                <Label htmlFor="message" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-yellow-600" />
                  {t("contact.message")} *
                </Label>
                <Textarea
                  id="message"
                  value={formData.message}
                  onChange={(e) => handleInputChange("message", e.target.value)}
                  placeholder={t("contact.messagePlaceholder")}
                  rows={6}
                  className={`resize-none ${errors.message ? "border-red-500 focus:border-red-500 focus:ring-red-500" : "border-yellow-200 focus:border-yellow-400 focus:ring-yellow-400"}`}
                  disabled={submitting}
                />
                <div className="flex justify-between items-center">
                  {errors.message && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-sm text-red-600 flex items-center gap-1"
                    >
                      <AlertCircle className="w-4 h-4" />
                      {errors.message}
                    </motion.p>
                  )}
                  <p className="text-xs text-gray-500 ml-auto">
                    {t("contact.charactersCount", { count: formData.message.length })}
                  </p>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-4 border-t-2 border-yellow-100">
                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-14 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white font-bold text-lg shadow-lg hover:shadow-xl transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <div className="flex items-center space-x-3">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>{t("contact.sendingMessage")}</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-3">
                      <Send className="w-5 h-5" />
                      <span>{t("contact.sendMessage")}</span>
                    </div>
                  )}
                </Button>
                <p className="text-xs text-gray-500 text-center mt-3">
                  {t("contact.requiredFields")}
                </p>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}

