// ========================================
// 🌍 TRANSLATION CONTENT HOOK
// ========================================

import { useCallback } from 'react';
import { useTranslation } from '../contexts/TranslationContext';
import { translationContent } from '../lib/translationContent';
import { logger } from '../lib/logger';

// ========================================
// 🎯 HOOK INTERFACE
// ========================================

interface UseTranslationContentReturn {
  t: (key: string, fallback?: string) => string;
  tArray: (keys: string[]) => string[];
  tObject: (keys: string[]) => Record<string, string>;
  currentLanguage: string;
  isRTL: boolean;
  changeLanguage: (language: string) => Promise<void>;
}

// ========================================
// 🚀 TRANSLATION CONTENT HOOK
// ========================================

export const useTranslationContent = (): UseTranslationContentReturn => {
  const {
    currentLanguage,
    changeLanguage,
    isRTL
  } = useTranslation();

  // ========================================
  // 🔤 TRANSLATE SINGLE KEY
  // ========================================

  const t = useCallback((key: string, fallback?: string): string => {
    try {
      // Try to get translation from content system
      const translation = translationContent.get(key, currentLanguage as any);
      
      if (translation && translation !== key) {
        return translation;
      }

      // If no translation found, try to get from core translations
      const coreTranslation = translationContent.get(key, currentLanguage as any);
      if (coreTranslation && coreTranslation !== key) {
        return coreTranslation;
      }

      // Return fallback or key
      if (fallback) {
        logger.warn(`Translation not found for key: ${key}, using fallback`);
        return fallback;
      }

      logger.warn(`Translation not found for key: ${key}, returning key`);
      return key;
    } catch (error) {
      logger.error(`Error translating key: ${key}`, error);
      return fallback || key;
    }
  }, [currentLanguage]);

  // ========================================
  // 🔤 TRANSLATE MULTIPLE KEYS TO ARRAY
  // ========================================

  const tArray = useCallback((keys: string[]): string[] => {
    try {
      return keys.map(key => t(key));
    } catch (error) {
      logger.error('Error translating array of keys', error);
      return keys;
    }
  }, [t]);

  // ========================================
  // 🔤 TRANSLATE MULTIPLE KEYS TO OBJECT
  // ========================================

  const tObject = useCallback((keys: string[]): Record<string, string> => {
    try {
      const result: Record<string, string> = {};
      keys.forEach(key => {
        result[key] = t(key);
      });
      return result;
    } catch (error) {
      logger.error('Error translating object of keys', error);
      return keys.reduce((acc, key) => ({ ...acc, [key]: key }), {});
    }
  }, [t]);

  // ========================================
  // 🎯 RETURN VALUES
  // ========================================

  return {
    t,
    tArray,
    tObject,
    currentLanguage,
    isRTL,
    changeLanguage
  };
};

// ========================================
// 🎨 SPECIALIZED TRANSLATION HOOKS
// ========================================

// Hook for page titles
export const usePageTitle = () => {
  const { t } = useTranslationContent();
  
  return useCallback((titleKey: string) => {
    const translatedTitle = t(titleKey);
    document.title = `${translatedTitle} - Ktabek Bookstore`;
    return translatedTitle;
  }, [t]);
};

// Hook for form labels
export const useFormLabels = () => {
  const { t } = useTranslationContent();
  
  return useCallback((labelKeys: Record<string, string>) => {
    const translatedLabels: Record<string, string> = {};
    Object.entries(labelKeys).forEach(([key, labelKey]) => {
      translatedLabels[key] = t(labelKey);
    });
    return translatedLabels;
  }, [t]);
};

// Hook for navigation items
export const useNavigationItems = () => {
  const { t } = useTranslationContent();
  
  return useCallback((navigationConfig: Array<{ name: string; href: string; translationKey: string }>) => {
    return navigationConfig.map(item => ({
      ...item,
      name: t(item.translationKey, item.name)
    }));
  }, [t]);
};

// Hook for error messages
export const useErrorMessage = () => {
  const { t } = useTranslationContent();
  
  return useCallback((errorKey: string, fallback?: string) => {
    return t(errorKey, fallback || 'An error occurred');
  }, [t]);
};

// Hook for success messages
export const useSuccessMessage = () => {
  const { t } = useTranslationContent();
  
  return useCallback((successKey: string, fallback?: string) => {
    return t(successKey, fallback || 'Operation completed successfully');
  }, [t]);
};

// Hook for validation messages
export const useValidationMessage = () => {
  const { t } = useTranslationContent();
  
  return useCallback((validationKey: string, fallback?: string) => {
    return t(validationKey, fallback || 'Please check your input');
  }, [t]);
};

// ========================================
// 📱 MOBILE-SPECIFIC TRANSLATION HOOKS
// ========================================

// Hook for mobile-specific content
export const useMobileTranslation = () => {
  const { t, isRTL } = useTranslationContent();
  
  return useCallback((key: string, mobileKey?: string, fallback?: string) => {
    // Use mobile-specific key if available and on mobile
    const isMobile = window.innerWidth < 768;
    const translationKey = isMobile && mobileKey ? mobileKey : key;
    
    return t(translationKey, fallback);
  }, [t, isRTL]);
};

// Hook for responsive content
export const useResponsiveTranslation = () => {
  const { t } = useTranslationContent();
  
  return useCallback((
    desktopKey: string, 
    tabletKey?: string, 
    mobileKey?: string, 
    fallback?: string
  ) => {
    const width = window.innerWidth;
    
    if (width < 640 && mobileKey) {
      return t(mobileKey, fallback);
    } else if (width < 1024 && tabletKey) {
      return t(tabletKey, fallback);
    } else {
      return t(desktopKey, fallback);
    }
  }, [t]);
};

// ========================================
// 📦 EXPORTS
// ========================================

export default useTranslationContent; 