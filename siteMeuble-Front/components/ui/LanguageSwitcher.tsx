"use client"

import { useTranslation } from "react-i18next"
import { Globe } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useEffect, useState } from "react"

export default function LanguageSwitcher() {
  const { i18n } = useTranslation()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)

    // Set initial document attributes based on current language
    const currentLang = i18n.language || "ar"
    const isRTL = currentLang === "ar"

    if (typeof document !== "undefined") {
      document.cookie = `i18nextLng=${currentLang}; path=/; max-age=31536000; SameSite=Lax`
      document.documentElement.lang = currentLang
      document.documentElement.dir = isRTL ? "rtl" : "ltr"
      document.body.dir = isRTL ? "rtl" : "ltr"

      // Add body classes for RTL styling
      if (isRTL) {
        document.body.classList.add("rtl")
        document.body.classList.remove("ltr")
      } else {
        document.body.classList.add("ltr")
        document.body.classList.remove("rtl")
      }
    }
  }, [i18n.language])

  const changeLanguage = (lng: string) => {
    const isRTL = lng === "ar"

    // Change language
    i18n.changeLanguage(lng)

    if (typeof document !== "undefined") {
      // Store in cookie for Next.js SSR
      document.cookie = `i18nextLng=${lng}; path=/; max-age=31536000; SameSite=Lax`

      // Update document attributes immediately for instant visual change
      document.documentElement.lang = lng
      document.documentElement.dir = isRTL ? "rtl" : "ltr"
      document.body.dir = isRTL ? "rtl" : "ltr"

      // Update body classes
      if (isRTL) {
        document.body.classList.add("rtl")
        document.body.classList.remove("ltr")
      } else {
        document.body.classList.add("ltr")
        document.body.classList.remove("rtl")
      }
    }

    // Store language preference in localStorage
    if (typeof localStorage !== "undefined") {
      localStorage.setItem("i18nextLng", lng)
    }

    // Force a small delay to ensure all components re-render
    setTimeout(() => {
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("languageChanged"))
      }
    }, 100)
  }

  const languages = [
    { code: "ar", name: "العربية", flag: "🇩🇿" },
    { code: "fr", name: "Français", flag: "🇫🇷" },
  ]

  if (!mounted) {
    return (
      <Button variant="ghost" size="icon" className="hover:bg-yellow-50 hover:text-yellow-600 btn-hover-lift">
        <Globe className="w-5 h-5" />
      </Button>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="hover:bg-yellow-50 hover:text-yellow-600 btn-hover-lift">
          <Globe className="w-5 h-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        {languages.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => changeLanguage(lang.code)}
            className={`cursor-pointer flex items-center gap-2 ${
              i18n.language === lang.code ? "bg-yellow-50 text-yellow-600" : ""
            }`}
          >
            <span>{lang.flag}</span>
            <span>{lang.name}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
