// ========================================
// 🌍 TRANSLATION CONTEXT
// ========================================

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { getAvailableLanguages, SupportedLanguage } from '../lib/offlineTranslations';
import { logger } from '../lib/logger';

// ========================================
// 📝 CONTEXT INTERFACES
// ========================================

interface LanguageConfig {
  code: SupportedLanguage;
  name: string;
  nativeName: string;
  flag: string;
}

interface TranslationContextType {
  currentLanguage: SupportedLanguage;
  languageConfig: LanguageConfig;
  changeLanguage: (language: SupportedLanguage) => void;
  isRTL: boolean;
  supportedLanguages: LanguageConfig[];
  isLoading: boolean;
  error: string | null;
}

interface TranslationProviderProps {
  children: ReactNode;
  defaultLanguage?: SupportedLanguage;
}

// ========================================
// 🎯 DEFAULT VALUES
// ========================================

const defaultLanguage: SupportedLanguage = 'ar';
const availableLanguages = getAvailableLanguages();

const defaultContext: TranslationContextType = {
  currentLanguage: defaultLanguage,
  languageConfig: availableLanguages[0],
  changeLanguage: () => {},
  isRTL: false,
  supportedLanguages: availableLanguages,
  isLoading: false,
  error: null
};

// ========================================
// 🚀 CONTEXT CREATION
// ========================================

const TranslationContext = createContext<TranslationContextType>(defaultContext);

// ========================================
// 🔧 CONTEXT PROVIDER
// ========================================

export const TranslationProvider: React.FC<TranslationProviderProps> = ({
  children,
  defaultLanguage: initialLanguage = defaultLanguage
}) => {
  const [currentLanguage, setCurrentLanguage] = useState<SupportedLanguage>(initialLanguage);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get current language configuration
  const languageConfig = availableLanguages.find(lang => lang.code === currentLanguage) || availableLanguages[0];
  const isRTL = currentLanguage === 'ar'; // Arabic is RTL

  // ========================================
  // 🌐 LANGUAGE MANAGEMENT
  // ========================================

  const changeLanguage = async (language: SupportedLanguage) => {
    if (language === currentLanguage) return;

    setIsLoading(true);
    setError(null);

    try {
      logger.info(`Changing language from ${currentLanguage} to ${language}`);

      // Update state
      setCurrentLanguage(language);

      // Update document attributes
      document.documentElement.lang = language;
      document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';

      // Save to localStorage
      localStorage.setItem('ktabek_language', language);

      // Update body classes for language and direction support
      document.body.classList.remove('lang-ar', 'lang-en', 'lang-fr', 'rtl', 'ltr');
      document.body.classList.add(`lang-${language}`, language === 'ar' ? 'rtl' : 'ltr');

      logger.info(`Language changed successfully to ${language}`);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to change language';
      setError(errorMessage);
      logger.error('Language change error', err);
    } finally {
      setIsLoading(false);
    }
  };

  // ========================================
  // 🔄 INITIALIZATION
  // ========================================

  useEffect(() => {
    const initializeLanguage = () => {
      try {
        // Try to get saved language from localStorage
        const savedLanguage = localStorage.getItem('ktabek_language') as SupportedLanguage;

        if (savedLanguage && availableLanguages.find(lang => lang.code === savedLanguage)) {
          logger.info(`Restoring saved language: ${savedLanguage}`);
          setCurrentLanguage(savedLanguage);
        } else {
          // Try to detect browser language
          const browserLanguage = navigator.language.split('-')[0] as SupportedLanguage;

          if (availableLanguages.find(lang => lang.code === browserLanguage)) {
            logger.info(`Using browser language: ${browserLanguage}`);
            setCurrentLanguage(browserLanguage);
          } else {
            logger.info(`Using default language: ${initialLanguage}`);
            setCurrentLanguage(initialLanguage);
          }
        }
      } catch (err) {
        logger.warn('Failed to initialize language, using default', err);
        setCurrentLanguage(initialLanguage);
      }
    };

    initializeLanguage();
  }, [initialLanguage]);

  // ========================================
  // 🎨 LANGUAGE SUPPORT
  // ========================================

  useEffect(() => {
    // Update document language when language changes
    document.documentElement.lang = currentLanguage;

    // Update body classes for language and direction
    document.body.classList.remove('lang-ar', 'lang-en', 'lang-fr', 'rtl', 'ltr');
    document.body.classList.add(`lang-${currentLanguage}`, currentLanguage === 'ar' ? 'rtl' : 'ltr');

    // Update document direction
    document.documentElement.dir = currentLanguage === 'ar' ? 'rtl' : 'ltr';

    logger.debug(`Document language updated to ${currentLanguage}, direction: ${currentLanguage === 'ar' ? 'rtl' : 'ltr'}`);
  }, [currentLanguage]);

  // ========================================
  // 📱 RESPONSIVE LANGUAGE SWITCHING
  // ========================================

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'ktabek_language' && event.newValue) {
        const newLanguage = event.newValue as SupportedLanguage;
        if (availableLanguages.find(lang => lang.code === newLanguage) && newLanguage !== currentLanguage) {
          logger.info(`Language changed via storage: ${newLanguage}`);
          setCurrentLanguage(newLanguage);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [currentLanguage]);

  // ========================================
  // 🎯 CONTEXT VALUE
  // ========================================

  const contextValue: TranslationContextType = {
    currentLanguage,
    languageConfig,
    changeLanguage,
    isRTL,
    supportedLanguages: availableLanguages,
    isLoading,
    error
  };

  return (
    <TranslationContext.Provider value={contextValue}>
      {children}
    </TranslationContext.Provider>
  );
};

// ========================================
// 🎣 CONTEXT HOOK
// ========================================

export const useTranslation = (): TranslationContextType => {
  const context = useContext(TranslationContext);
  
  if (!context) {
    throw new Error('useTranslation must be used within a TranslationProvider');
  }
  
  return context;
};

// ========================================
// 🌐 LANGUAGE UTILITIES
// ========================================

export const getLanguageFlag = (language: Language): string => {
  return SUPPORTED_LANGUAGES[language]?.flag || '🌐';
};

export const getLanguageName = (language: Language, native: boolean = false): string => {
  const config = SUPPORTED_LANGUAGES[language];
  return native ? config?.nativeName || language : config?.name || language;
};

export const isLanguageRTL = (language: Language): boolean => {
  return SUPPORTED_LANGUAGES[language]?.rtl || false;
};

// ========================================
// 📱 RTL STYLE UTILITIES
// ========================================

export const getRTLStyles = (isRTL: boolean) => ({
  textAlign: isRTL ? 'right' : 'left' as const,
  direction: isRTL ? 'rtl' : 'ltr' as const,
  transform: isRTL ? 'scaleX(-1)' : 'none',
  marginLeft: isRTL ? 'auto' : undefined,
  marginRight: isRTL ? 'auto' : undefined
});

export const getFlexDirection = (isRTL: boolean, baseDirection: 'row' | 'row-reverse' = 'row') => {
  if (baseDirection === 'row') {
    return isRTL ? 'row-reverse' : 'row';
  }
  return baseDirection;
};

// ========================================
// 📦 EXPORTS
// ========================================

export default TranslationContext;
export type { TranslationContextType, TranslationProviderProps }; 