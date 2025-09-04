import { useTranslation as useI18nTranslation } from "react-i18next"

export function useTranslation(namespace?: string) {
  const { t, i18n, ready } = useI18nTranslation(namespace)

  // Safe translation function that handles missing keys
  const safeT = (key: string, options?: any) => {
    try {
      const translation = t(key, options)
      // If translation returns the key itself, it means the key is missing
      if (translation === key && !key.includes(".")) {
        console.warn(`Translation missing for key: ${key}`)
        return key
      }
      return translation
    } catch (error) {
      console.error(`Translation error for key: ${key}`, error)
      return key
    }
  }

  return {
    t: safeT,
    i18n,
    ready,
    language: i18n.language,
    changeLanguage: i18n.changeLanguage.bind(i18n),
  }
}
