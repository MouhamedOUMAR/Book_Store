import { useCallback } from 'react'
import { useTranslation } from '../contexts/TranslationContext'
import { translateText, getTranslation, SupportedLanguage, isLanguageSupported } from '../lib/offlineTranslations'

export function useOfflineTranslation() {
  const { currentLanguage } = useTranslation()

  // Get the current language, ensuring it's supported
  const getCurrentLanguage = useCallback((): SupportedLanguage => {
    if (isLanguageSupported(currentLanguage)) {
      return currentLanguage
    }
    return 'ar' // Default to Arabic if current language is not supported
  }, [currentLanguage])

  // Translate text using the offline dictionary
  const translate = useCallback((text: string): string => {
    // Safety check for text parameter
    if (!text || typeof text !== 'string') {
      return text || ''
    }

    const targetLanguage = getCurrentLanguage()
    return translateText(text, targetLanguage)
  }, [getCurrentLanguage])

  // Get translation by key
  const t = useCallback((key: string, fallback?: string): string => {
    // Safety check for key parameter
    if (!key || typeof key !== 'string') {
      return key || ''
    }

    const targetLanguage = getCurrentLanguage()
    const translation = getTranslation(key, targetLanguage)

    // If translation is the same as key (not found), use fallback or original key
    if (translation === key && fallback) {
      return translateText(fallback, targetLanguage)
    }

    return translation
  }, [getCurrentLanguage])

  // Translate multiple texts
  const translateBatch = useCallback((texts: string[]): string[] => {
    // Safety check for texts parameter
    if (!Array.isArray(texts)) {
      return []
    }

    const targetLanguage = getCurrentLanguage()
    return texts.map(text => translateText(text, targetLanguage))
  }, [getCurrentLanguage])

  // Check if current language is supported
  const isCurrentLanguageSupported = useCallback((): boolean => {
    return isLanguageSupported(currentLanguage)
  }, [currentLanguage])

  return {
    translate,
    t,
    translateBatch,
    currentLanguage: getCurrentLanguage(),
    isCurrentLanguageSupported,
    isOfflineMode: true // Always true for offline translation
  }
}


