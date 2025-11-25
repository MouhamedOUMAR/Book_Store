// Simple Translation Service - Easy to configure with any API
import { logger } from './logger'

export interface SimpleTranslationRequest {
  text: string
  targetLanguage: string
  sourceLanguage?: string
}

export interface SimpleTranslationResponse {
  success: boolean
  translatedText: string
  error?: string
}

class SimpleTranslationService {
  private cache: Map<string, string> = new Map()
  private apiUrl: string
  private apiKey: string
  private isEnabled: boolean

  constructor() {
    this.apiUrl = import.meta.env.VITE_TRANSLATION_API_URL || ''
    this.apiKey = import.meta.env.VITE_TRANSLATION_API_KEY || ''
    this.isEnabled = import.meta.env.VITE_ENABLE_DYNAMIC_TRANSLATION !== 'false' // Default to true

    logger.info('Simple Translation Service initialized', {
      hasApiUrl: !!this.apiUrl,
      hasApiKey: !!this.apiKey,
      isEnabled: this.isEnabled
    })
  }

  private getCacheKey(text: string, targetLanguage: string): string {
    return `${text}_${targetLanguage}`
  }

  async translate(request: SimpleTranslationRequest): Promise<SimpleTranslationResponse> {
    // If translation is disabled, return original text
    if (!this.isEnabled) {
      return {
        success: true,
        translatedText: request.text
      }
    }

    // If target language is English, return original text
    if (request.targetLanguage === 'en') {
      return {
        success: true,
        translatedText: request.text
      }
    }

    // Check cache first
    const cacheKey = this.getCacheKey(request.text, request.targetLanguage)
    const cached = this.cache.get(cacheKey)
    if (cached) {
      return {
        success: true,
        translatedText: cached
      }
    }

    // If no API URL configured, use mock translation
    if (!this.apiUrl) {
      logger.info('No translation API URL configured, using mock translation')
      return {
        success: true,
        translatedText: createMockTranslation(request.text, request.targetLanguage)
      }
    }

    try {
      // Make API request - this is a generic format that works with most translation APIs
      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(this.apiKey && { 'Authorization': `Bearer ${this.apiKey}` }),
          ...(this.apiKey && { 'X-API-Key': this.apiKey }),
        },
        body: JSON.stringify({
          text: request.text,
          source: request.sourceLanguage || 'auto',
          target: request.targetLanguage,
          // Common API formats
          q: request.text,
          source_lang: request.sourceLanguage || 'auto',
          target_lang: request.targetLanguage,
          from: request.sourceLanguage || 'auto',
          to: request.targetLanguage,
        })
      })

      if (!response.ok) {
        throw new Error(`Translation API error: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      
      // Try to extract translated text from common API response formats
      let translatedText = request.text // fallback
      
      if (data.translatedText) {
        translatedText = data.translatedText
      } else if (data.translated_text) {
        translatedText = data.translated_text
      } else if (data.translation) {
        translatedText = data.translation
      } else if (data.result) {
        translatedText = data.result
      } else if (data.data && data.data.translation) {
        translatedText = data.data.translation
      } else if (data.data && data.data.translatedText) {
        translatedText = data.data.translatedText
      } else if (Array.isArray(data) && data.length > 0) {
        translatedText = data[0].translatedText || data[0].translation || data[0]
      }

      // Cache the result
      this.cache.set(cacheKey, translatedText)

      logger.debug('Translation successful', {
        original: request.text.substring(0, 50),
        translated: translatedText.substring(0, 50),
        targetLanguage: request.targetLanguage
      })

      return {
        success: true,
        translatedText
      }

    } catch (error) {
      logger.error('Translation failed:', error)
      
      // Return original text on error
      return {
        success: false,
        translatedText: request.text,
        error: error instanceof Error ? error.message : 'Translation failed'
      }
    }
  }

  async translateBatch(requests: SimpleTranslationRequest[]): Promise<SimpleTranslationResponse[]> {
    // For simplicity, translate one by one
    // You can optimize this for APIs that support batch translation
    const results: SimpleTranslationResponse[] = []
    
    for (const request of requests) {
      const result = await this.translate(request)
      results.push(result)
    }
    
    return results
  }

  clearCache(): void {
    this.cache.clear()
    logger.info('Translation cache cleared')
  }

  isConfigured(): boolean {
    return !!this.apiUrl && this.isEnabled
  }

  getStats() {
    return {
      cacheSize: this.cache.size,
      isEnabled: this.isEnabled,
      hasApiUrl: !!this.apiUrl,
      hasApiKey: !!this.apiKey
    }
  }
}

// Create singleton instance
export const simpleTranslationService = new SimpleTranslationService()

// Helper function for easy use
export async function translateText(text: string, targetLanguage: string, sourceLanguage?: string): Promise<string> {
  const response = await simpleTranslationService.translate({
    text,
    targetLanguage,
    sourceLanguage
  })
  return response.translatedText
}

// Mock translation for development/testing
export function createMockTranslation(text: string, targetLanguage: string): string {
  if (targetLanguage === 'en') return text
  
  // Simple mock translations for testing
  const mockTranslations: Record<string, Record<string, string>> = {
    es: {
      'Home': 'Inicio',
      'Books': 'Libros',
      'Categories': 'Categorías',
      'Search': 'Buscar',
      'Browse Categories': 'Explorar Categorías',
      'Get Book': 'Obtener Libro',
      'View Details': 'Ver Detalles',
      'Preview PDF': 'Vista Previa PDF',
      'Start Exploring': 'Comenzar a Explorar',
      'Your Gateway to': 'Tu Puerta de Entrada a',
      'Literary Excellence': 'Excelencia Literaria',
      'Discover Your Next': 'Descubre tu Próximo',
      'Great Read': 'Gran Lectura',
      'Browse by Category': 'Explorar por Categoría',
      'Trending Books': 'Libros Populares',
      'Around the Library': 'En la Biblioteca',
      'Quick Links': 'Enlaces Rápidos',
      'Support': 'Soporte',
      'Help Center': 'Centro de Ayuda',
      'Contact Us': 'Contáctanos',
      'All Books': 'Todos los Libros',
      'by': 'por',
      'books': 'libros',
      'Pages': 'Páginas',
      'Language': 'Idioma',
      'Format': 'Formato',
      'Year': 'Año',
      'Physical': 'Físico',
      'Both': 'Ambos'
    },
    fr: {
      'Home': 'Accueil',
      'Books': 'Livres',
      'Categories': 'Catégories',
      'Search': 'Rechercher',
      'Browse Categories': 'Parcourir les Catégories',
      'Get Book': 'Obtenir le Livre',
      'View Details': 'Voir les Détails',
      'Preview PDF': 'Aperçu PDF',
      'Start Exploring': 'Commencer à Explorer',
      'Your Gateway to': 'Votre Porte d\'Entrée vers',
      'Literary Excellence': 'Excellence Littéraire',
      'Discover Your Next': 'Découvrez votre Prochain',
      'Great Read': 'Grande Lecture',
      'Browse by Category': 'Parcourir par Catégorie',
      'Trending Books': 'Livres Tendance',
      'Around the Library': 'Autour de la Bibliothèque',
      'Quick Links': 'Liens Rapides',
      'Support': 'Support',
      'Help Center': 'Centre d\'Aide',
      'Contact Us': 'Nous Contacter',
      'All Books': 'Tous les Livres',
      'by': 'par',
      'books': 'livres',
      'Pages': 'Pages',
      'Language': 'Langue',
      'Format': 'Format',
      'Year': 'Année',
      'Physical': 'Physique',
      'Both': 'Les Deux'
    },
    de: {
      'Home': 'Startseite',
      'Books': 'Bücher',
      'Categories': 'Kategorien',
      'Search': 'Suchen',
      'Browse Categories': 'Kategorien Durchsuchen',
      'Get Book': 'Buch Holen',
      'View Details': 'Details Anzeigen',
      'Preview PDF': 'PDF Vorschau',
      'Start Exploring': 'Entdeckung Beginnen',
      'Your Gateway to': 'Ihr Tor zu',
      'Literary Excellence': 'Literarischer Exzellenz',
      'Discover Your Next': 'Entdecken Sie Ihr Nächstes',
      'Great Read': 'Großartige Lektüre'
    }
  }

  return mockTranslations[targetLanguage]?.[text] || `[${targetLanguage.toUpperCase()}] ${text}`
}

// Enable mock mode for development
export function enableMockTranslation() {
  const originalTranslate = simpleTranslationService.translate.bind(simpleTranslationService)
  
  simpleTranslationService.translate = async (request: SimpleTranslationRequest): Promise<SimpleTranslationResponse> => {
    return {
      success: true,
      translatedText: createMockTranslation(request.text, request.targetLanguage)
    }
  }
  
  logger.info('Mock translation enabled for development')
}
