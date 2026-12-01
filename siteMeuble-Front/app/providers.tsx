"use client"

import type React from "react"
import { Provider } from "react-redux"
import { I18nextProvider } from "react-i18next"
import { store } from "@/store/store"
import i18n from "@/lib/i18n"
import { useEffect } from "react"

function LanguageProvider({ 
  children, 
  initialLanguage = "ar" 
}: { 
  children: React.ReactNode
  initialLanguage?: string 
}) {
  useEffect(() => {
    // Fonction pour mettre à jour les attributs du document
    const updateDocumentAttributes = (language: string) => {
      const isRTL = language === "ar"

      // Mettre à jour les attributs HTML
      document.documentElement.lang = language
      document.documentElement.dir = isRTL ? "rtl" : "ltr"

      // Mettre à jour la direction du body
      document.body.dir = isRTL ? "rtl" : "ltr"

      // Ajouter/supprimer les classes CSS pour RTL
      if (isRTL) {
        document.body.classList.add("rtl")
        document.body.classList.remove("ltr")
      } else {
        document.body.classList.add("ltr")
        document.body.classList.remove("rtl")
      }
    }

    // Récupérer la langue sauvegardée dans localStorage ou cookie
    const localLng = typeof localStorage !== "undefined" ? localStorage.getItem("i18nextLng") : null
    const targetLng = localLng || initialLanguage || "ar"

    // Mettre à jour le cookie si nécessaire pour les requêtes SSR futures
    if (typeof document !== "undefined") {
      document.cookie = `i18nextLng=${targetLng}; path=/; max-age=31536000; SameSite=Lax`
    }

    if (targetLng && targetLng !== i18n.language) {
      i18n.changeLanguage(targetLng)
    }

    // Initialiser les attributs du document avec la langue
    updateDocumentAttributes(targetLng)

    // Écouter les changements de langue
    const handleLanguageChange = (lng: string) => {
      updateDocumentAttributes(lng)
      localStorage.setItem("i18nextLng", lng)
      document.cookie = `i18nextLng=${lng}; path=/; max-age=31536000; SameSite=Lax`
    }

    i18n.on("languageChanged", handleLanguageChange)

    // Nettoyage
    return () => {
      i18n.off("languageChanged", handleLanguageChange)
    }
  }, [initialLanguage])

  return <>{children}</>
}

export function Providers({ 
  children,
  initialLanguage = "ar"
}: { 
  children: React.ReactNode
  initialLanguage?: string 
}) {
  // Aligner i18n avec initialLanguage pendant le rendu (SSR et Client)
  if (initialLanguage && i18n.language !== initialLanguage) {
    i18n.changeLanguage(initialLanguage)
  }

  return (
    <Provider store={store}>
      <I18nextProvider i18n={i18n}>
        <LanguageProvider initialLanguage={initialLanguage}>{children}</LanguageProvider>
      </I18nextProvider>
    </Provider>
  )
}
