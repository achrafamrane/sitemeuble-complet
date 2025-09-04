"use client"

import type React from "react"
import { Provider } from "react-redux"
import { I18nextProvider } from "react-i18next"
import { store } from "@/store/store"
import i18n from "@/lib/i18n"
import { useEffect } from "react"

function LanguageProvider({ children }: { children: React.ReactNode }) {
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

    // Initialiser avec la langue actuelle
    updateDocumentAttributes(i18n.language)

    // Écouter les changements de langue
    const handleLanguageChange = (lng: string) => {
      updateDocumentAttributes(lng)
      // Sauvegarder la préférence
      localStorage.setItem("i18nextLng", lng)
    }

    i18n.on("languageChanged", handleLanguageChange)

    // Nettoyage
    return () => {
      i18n.off("languageChanged", handleLanguageChange)
    }
  }, [])

  return <>{children}</>
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <I18nextProvider i18n={i18n}>
        <LanguageProvider>{children}</LanguageProvider>
      </I18nextProvider>
    </Provider>
  )
}
