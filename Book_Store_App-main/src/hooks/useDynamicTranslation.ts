import { useState, useCallback, useEffect, useRef } from 'react'
import { useTranslation } from '../contexts/TranslationContext'
import { simpleTranslationService, SimpleTranslationRequest } from '../lib/simpleTranslation'
import { logger } from '../lib/logger'

interface DynamicTranslationOptions {
  enableAutoTranslate?: boolean
  debounceMs?: number
  maxLength?: number
  context?: string
  preserveFormatting?: boolean
}

interface TranslationState {
  originalText: string
  translatedText: string
  isLoading: boolean
  error: string | null
  confidence: number
  sourceLanguage?: string
}

interface UseDynamicTranslationReturn {
  translate: (text: string, options?: DynamicTranslationOptions) => Promise<string>
  translateBatch: (texts: string[], options?: DynamicTranslationOptions) => Promise<string[]>
  getTranslationState: (text: string) => TranslationState | null
  clearCache: () => void
  isLoading: boolean
  error: string | null
  supportedLanguages: string[]
}

export function useDynamicTranslation(): UseDynamicTranslationReturn {
  const { currentLanguage } = useTranslation()
  const [translationStates, setTranslationStates] = useState<Map<string, TranslationState>>(new Map())
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const debounceTimers = useRef<Map<string, NodeJS.Timeout>>(new Map())

  // Clear debounce timers on unmount
  useEffect(() => {
    return () => {
      debounceTimers.current.forEach(timer => clearTimeout(timer))
      debounceTimers.current.clear()
    }
  }, [])

  const updateTranslationState = useCallback((text: string, update: Partial<TranslationState>) => {
    setTranslationStates(prev => {
      const newMap = new Map(prev)
      const existing = newMap.get(text) || {
        originalText: text,
        translatedText: text,
        isLoading: false,
        error: null,
        confidence: 0
      }
      newMap.set(text, { ...existing, ...update })
      return newMap
    })
  }, [])

  const translate = useCallback(async (
    text: string, 
    options: DynamicTranslationOptions = {}
  ): Promise<string> => {
    if (!text || text.trim().length === 0) {
      return text
    }

    // Check length limit
    if (options.maxLength && text.length > options.maxLength) {
      logger.warn(`Text too long for translation: ${text.length} > ${options.maxLength}`)
      return text
    }

    // If target language is English or same as source, return original
    if (currentLanguage === 'en') {
      return text
    }

    const cacheKey = `${text}_${currentLanguage}_${options.context || 'default'}`
    
    // Check if we already have this translation
    const existingState = translationStates.get(cacheKey)
    if (existingState && !existingState.isLoading && !existingState.error) {
      return existingState.translatedText
    }

    // Handle debouncing
    if (options.debounceMs && options.debounceMs > 0) {
      const existingTimer = debounceTimers.current.get(cacheKey)
      if (existingTimer) {
        clearTimeout(existingTimer)
      }

      return new Promise((resolve) => {
        const timer = setTimeout(async () => {
          debounceTimers.current.delete(cacheKey)
          const result = await translate(text, { ...options, debounceMs: 0 })
          resolve(result)
        }, options.debounceMs)
        
        debounceTimers.current.set(cacheKey, timer)
      })
    }

    // Set loading state
    updateTranslationState(cacheKey, {
      originalText: text,
      isLoading: true,
      error: null
    })

    setIsLoading(true)
    setError(null)

    try {
      const request: SimpleTranslationRequest = {
        text,
        targetLanguage: currentLanguage as any,
        sourceLanguage: 'auto'
      }

      const response = await simpleTranslationService.translate(request)

      if (response.success) {
        updateTranslationState(cacheKey, {
          translatedText: response.translatedText,
          isLoading: false,
          confidence: 0.9, // Default confidence
          sourceLanguage: 'auto'
        })

        logger.debug('Dynamic translation successful', {
          original: text.substring(0, 50),
          translated: response.translatedText.substring(0, 50)
        })

        return response.translatedText
      } else {
        throw new Error(response.error || 'Translation failed')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Translation failed'
      
      updateTranslationState(cacheKey, {
        isLoading: false,
        error: errorMessage,
        translatedText: text // Fallback to original
      })

      setError(errorMessage)
      logger.error('Dynamic translation failed', err)
      
      return text // Return original text on error
    } finally {
      setIsLoading(false)
    }
  }, [currentLanguage, translationStates, updateTranslationState])

  const translateBatch = useCallback(async (
    texts: string[], 
    options: DynamicTranslationOptions = {}
  ): Promise<string[]> => {
    if (currentLanguage === 'en') {
      return texts
    }

    setIsLoading(true)
    setError(null)

    try {
      const requests: SimpleTranslationRequest[] = texts.map(text => ({
        text,
        targetLanguage: currentLanguage as any,
        sourceLanguage: 'auto'
      }))

      const responses = await simpleTranslationService.translateBatch(requests)
      
      const results = responses.map((response, index) => {
        const cacheKey = `${texts[index]}_${currentLanguage}_${options.context || 'default'}`
        
        if (response.success) {
          updateTranslationState(cacheKey, {
            originalText: texts[index],
            translatedText: response.translatedText,
            isLoading: false,
            confidence: 0.9,
            sourceLanguage: 'auto'
          })
          return response.translatedText
        } else {
          updateTranslationState(cacheKey, {
            originalText: texts[index],
            translatedText: texts[index],
            isLoading: false,
            error: 'Translation failed'
          })
          return texts[index]
        }
      })

      logger.info(`Batch translation completed: ${results.length} texts`)
      return results
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Batch translation failed'
      setError(errorMessage)
      logger.error('Batch translation failed', err)
      return texts // Return original texts on error
    } finally {
      setIsLoading(false)
    }
  }, [currentLanguage, updateTranslationState])

  const getTranslationState = useCallback((text: string): TranslationState | null => {
    const cacheKey = `${text}_${currentLanguage}_default`
    return translationStates.get(cacheKey) || null
  }, [translationStates, currentLanguage])

  const clearCache = useCallback(() => {
    setTranslationStates(new Map())
    debounceTimers.current.forEach(timer => clearTimeout(timer))
    debounceTimers.current.clear()
    simpleTranslationService.clearCache()
    logger.info('Dynamic translation cache cleared')
  }, [])

  // Clear cache when language changes
  useEffect(() => {
    clearCache()
  }, [currentLanguage, clearCache])

  return {
    translate,
    translateBatch,
    getTranslationState,
    clearCache,
    isLoading,
    error,
    supportedLanguages: ['en', 'es', 'fr', 'de', 'it', 'pt', 'ru', 'ja', 'zh', 'ar', 'hi', 'ko']
  }
}
