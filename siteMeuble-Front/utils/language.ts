import type { SupportedLanguages } from "@/types/i18n"

export const SUPPORTED_LANGUAGES: SupportedLanguages[] = ["fr", "ar"]
export const DEFAULT_LANGUAGE: SupportedLanguages = "fr"

export function detectLanguage(): SupportedLanguages {
  // Check localStorage first
  const storedLang = localStorage.getItem("i18nextLng") as SupportedLanguages
  if (storedLang && SUPPORTED_LANGUAGES.includes(storedLang)) {
    return storedLang
  }

  // Check browser language
  const browserLang = navigator.language.split("-")[0] as SupportedLanguages
  if (SUPPORTED_LANGUAGES.includes(browserLang)) {
    return browserLang
  }

  // Fallback to default
  return DEFAULT_LANGUAGE
}

export function isRTL(language: string): boolean {
  return language === "ar"
}

export function getLanguageDirection(language: string): "ltr" | "rtl" {
  return isRTL(language) ? "rtl" : "ltr"
}

export function getLanguageFlag(language: SupportedLanguages): string {
  const flags = {
    fr: "🇫🇷",
    ar: "🇩🇿",
  }
  return flags[language] || "🌐"
}

export function getLanguageName(language: SupportedLanguages): string {
  const names = {
    fr: "Français",
    ar: "العربية",
  }
  return names[language] || language
}
