// ========================================
// 🌍 TRANSLATION API INTEGRATION SYSTEM
// ========================================

import React, { useState, useCallback } from 'react';
import { logger } from './logger';

// ========================================
// 🎯 SUPPORTED LANGUAGES
// ========================================

export type Language = 'ar' | 'en' | 'fr';

export interface LanguageConfig {
  code: Language;
  name: string;
  nativeName: string;
  rtl: boolean;
  flag: string;
  direction: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: Record<Language, LanguageConfig> = {
  ar: {
    code: 'ar',
    name: 'Arabic',
    nativeName: 'العربية',
    rtl: true,
    flag: '🇸🇦',
    direction: 'rtl'
  },
  en: {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    rtl: false,
    flag: '🇺🇸',
    direction: 'ltr'
  },
  fr: {
    code: 'fr',
    name: 'French',
    nativeName: 'Français',
    rtl: false,
    flag: '🇫🇷',
    direction: 'ltr'
  }
};

// ========================================
// 🔧 TRANSLATION CONFIGURATION
// ========================================

export interface TranslationConfig {
  apiKey: string;
  apiUrl: string;
  defaultLanguage: Language;
  fallbackLanguage: Language;
  cacheEnabled: boolean;
  cacheExpiry: number; // milliseconds
  retryAttempts: number;
  retryDelay: number; // milliseconds
  provider: 'google' | 'libre' | 'azure' | 'aws' | 'deepl';
  fallbackProvider?: 'google' | 'libre' | 'azure' | 'aws' | 'deepl';
  googleApiKey?: string;
  azureApiKey?: string;
  azureRegion?: string;
  awsAccessKey?: string;
  awsSecretKey?: string;
  awsRegion?: string;
  deeplApiKey?: string;
}

export const DEFAULT_TRANSLATION_CONFIG: TranslationConfig = {
  apiKey: import.meta.env.VITE_TRANSLATION_API_KEY || '',
  apiUrl: import.meta.env.VITE_TRANSLATION_API_URL || 'https://api.translate.com/v1',
  defaultLanguage: 'en',
  fallbackLanguage: 'en',
  cacheEnabled: true,
  cacheExpiry: 24 * 60 * 60 * 1000, // 24 hours
  retryAttempts: 3,
  retryDelay: 1000,
  provider: 'google',
  fallbackProvider: 'libre',
  googleApiKey: import.meta.env.VITE_GOOGLE_TRANSLATE_API_KEY || '',
  azureApiKey: import.meta.env.VITE_AZURE_TRANSLATE_API_KEY || '',
  azureRegion: import.meta.env.VITE_AZURE_TRANSLATE_REGION || 'global',
  awsAccessKey: import.meta.env.VITE_AWS_ACCESS_KEY || '',
  awsSecretKey: import.meta.env.VITE_AWS_SECRET_KEY || '',
  awsRegion: import.meta.env.VITE_AWS_REGION || 'us-east-1',
  deeplApiKey: import.meta.env.VITE_DEEPL_API_KEY || ''
};

// ========================================
// 📝 TRANSLATION INTERFACES
// ========================================

export interface TranslationRequest {
  text: string;
  sourceLanguage?: Language;
  targetLanguage: Language;
  context?: string;
  preserveFormatting?: boolean;
}

export interface TranslationResponse {
  success: boolean;
  translatedText: string;
  sourceLanguage: Language;
  targetLanguage: Language;
  confidence: number;
  alternatives?: string[];
  metadata?: {
    characterCount: number;
    translationTime: number;
    apiProvider: string;
  };
}

export interface TranslationCache {
  [key: string]: {
    translatedText: string;
    timestamp: number;
    confidence: number;
  };
}

export interface TranslationError {
  code: string;
  message: string;
  details?: any;
  retryable: boolean;
}

// ========================================
// 🗄️ TRANSLATION CACHE SYSTEM
// ========================================

class TranslationCacheManager {
  private cache: TranslationCache = {};
  private config: TranslationConfig;

  constructor(config: TranslationConfig) {
    this.config = config;
    this.loadCache();
  }

  private generateCacheKey(request: TranslationRequest): string {
    const { text, sourceLanguage, targetLanguage, context } = request;
    return `${sourceLanguage || 'auto'}_${targetLanguage}_${context || 'default'}_${this.hashText(text)}`;
  }

  private hashText(text: string): string {
    // Simple hash function for cache keys
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      const char = text.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(36);
  }

  private loadCache(): void {
    try {
      const cached = localStorage.getItem('translation_cache');
      if (cached) {
        this.cache = JSON.parse(cached);
        this.cleanupExpiredEntries();
      }
    } catch (error) {
      logger.warn('Failed to load translation cache', error);
    }
  }

  private saveCache(): void {
    try {
      localStorage.setItem('translation_cache', JSON.stringify(this.cache));
    } catch (error) {
      logger.warn('Failed to save translation cache', error);
    }
  }

  private cleanupExpiredEntries(): void {
    const now = Date.now();
    const expiredKeys = Object.keys(this.cache).filter(
      key => now - this.cache[key].timestamp > this.config.cacheExpiry
    );
    
    expiredKeys.forEach(key => delete this.cache[key]);
    
    if (expiredKeys.length > 0) {
      logger.info(`Cleaned up ${expiredKeys.length} expired translation cache entries`);
    }
  }

  get(request: TranslationRequest): string | null {
    if (!this.config.cacheEnabled) return null;

    const key = this.generateCacheKey(request);
    const cached = this.cache[key];

    if (cached && Date.now() - cached.timestamp < this.config.cacheExpiry) {
      logger.debug('Translation cache hit', { key, confidence: cached.confidence });
      return cached.translatedText;
    }

    return null;
  }

  set(request: TranslationRequest, response: TranslationResponse): void {
    if (!this.config.cacheEnabled) return;

    const key = this.generateCacheKey(request);
    this.cache[key] = {
      translatedText: response.translatedText,
      timestamp: Date.now(),
      confidence: response.confidence
    };

    this.saveCache();
    logger.debug('Translation cached', { key, confidence: response.confidence });
  }

  clear(): void {
    this.cache = {};
    localStorage.removeItem('translation_cache');
    logger.info('Translation cache cleared');
  }

  getStats(): { totalEntries: number; totalSize: number } {
    const totalEntries = Object.keys(this.cache).length;
    const totalSize = new Blob([JSON.stringify(this.cache)]).size;
    
    return { totalEntries, totalSize };
  }
}

// ========================================
// 🔌 TRANSLATION PROVIDERS
// ========================================

interface TranslationProvider {
  name: string;
  translate(request: TranslationRequest): Promise<TranslationResponse>;
  isAvailable(): boolean;
  getSupportedLanguages(): Language[];
}

class GoogleTranslateProvider implements TranslationProvider {
  name = 'google';
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  isAvailable(): boolean {
    return !!this.apiKey;
  }

  getSupportedLanguages(): Language[] {
    return Object.keys(SUPPORTED_LANGUAGES) as Language[];
  }

  async translate(request: TranslationRequest): Promise<TranslationResponse> {
    if (!this.isAvailable()) {
      throw new Error('Google Translate API key not configured');
    }

    const url = `https://translation.googleapis.com/language/translate/v2?key=${this.apiKey}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          q: request.text,
          source: request.sourceLanguage || 'auto',
          target: request.targetLanguage,
          format: 'text'
        })
      });

      if (!response.ok) {
        throw new Error(`Google Translate API error: ${response.status}`);
      }

      const data = await response.json();
      const translation = data.data.translations[0];

      return {
        success: true,
        translatedText: translation.translatedText,
        sourceLanguage: translation.detectedSourceLanguage || request.sourceLanguage || 'auto',
        targetLanguage: request.targetLanguage,
        confidence: 0.95 // Google doesn't provide confidence scores
      };
    } catch (error) {
      logger.error('Google Translate error:', error);
      throw error;
    }
  }
}

class LibreTranslateProvider implements TranslationProvider {
  name = 'libre';
  private apiUrl: string;
  private apiKey?: string;

  constructor(apiUrl: string = 'https://libretranslate.de', apiKey?: string) {
    this.apiUrl = apiUrl;
    this.apiKey = apiKey;
  }

  isAvailable(): boolean {
    return !!this.apiUrl;
  }

  getSupportedLanguages(): Language[] {
    return Object.keys(SUPPORTED_LANGUAGES) as Language[];
  }

  async translate(request: TranslationRequest): Promise<TranslationResponse> {
    const url = `${this.apiUrl}/translate`;

    try {
      const body: any = {
        q: request.text,
        source: request.sourceLanguage || 'auto',
        target: request.targetLanguage,
        format: 'text'
      };

      if (this.apiKey) {
        body.api_key = this.apiKey;
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        throw new Error(`LibreTranslate API error: ${response.status}`);
      }

      const data = await response.json();

      return {
        success: true,
        translatedText: data.translatedText,
        sourceLanguage: request.sourceLanguage || 'auto',
        targetLanguage: request.targetLanguage,
        confidence: 0.85
      };
    } catch (error) {
      logger.error('LibreTranslate error:', error);
      throw error;
    }
  }
}

class DeepLProvider implements TranslationProvider {
  name = 'deepl';
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  isAvailable(): boolean {
    return !!this.apiKey;
  }

  getSupportedLanguages(): Language[] {
    // DeepL supports fewer languages
    return ['en', 'de', 'fr', 'es', 'it', 'pt', 'ru', 'ja', 'zh'] as Language[];
  }

  async translate(request: TranslationRequest): Promise<TranslationResponse> {
    if (!this.isAvailable()) {
      throw new Error('DeepL API key not configured');
    }

    const url = 'https://api-free.deepl.com/v2/translate';

    try {
      const formData = new FormData();
      formData.append('text', request.text);
      formData.append('target_lang', request.targetLanguage.toUpperCase());
      if (request.sourceLanguage && request.sourceLanguage !== 'auto') {
        formData.append('source_lang', request.sourceLanguage.toUpperCase());
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `DeepL-Auth-Key ${this.apiKey}`,
        },
        body: formData
      });

      if (!response.ok) {
        throw new Error(`DeepL API error: ${response.status}`);
      }

      const data = await response.json();
      const translation = data.translations[0];

      return {
        success: true,
        translatedText: translation.text,
        sourceLanguage: translation.detected_source_language?.toLowerCase() || request.sourceLanguage || 'auto',
        targetLanguage: request.targetLanguage,
        confidence: 0.98 // DeepL is very accurate
      };
    } catch (error) {
      logger.error('DeepL error:', error);
      throw error;
    }
  }
}

// ========================================
// 🌐 TRANSLATION API SERVICE
// ========================================

class TranslationService {
  private config: TranslationConfig;
  private cache: TranslationCacheManager;
  private isInitialized: boolean = false;
  private providers: Map<string, TranslationProvider> = new Map();
  private primaryProvider?: TranslationProvider;
  private fallbackProvider?: TranslationProvider;

  constructor(config: TranslationConfig = DEFAULT_TRANSLATION_CONFIG) {
    this.config = { ...DEFAULT_TRANSLATION_CONFIG, ...config };
    this.cache = new TranslationCacheManager(this.config);
    this.initializeProviders();
    this.validateConfiguration();
  }

  private initializeProviders(): void {
    // Initialize Google Translate
    if (this.config.googleApiKey) {
      const googleProvider = new GoogleTranslateProvider(this.config.googleApiKey);
      this.providers.set('google', googleProvider);
    }

    // Initialize LibreTranslate
    const libreProvider = new LibreTranslateProvider(
      this.config.apiUrl || 'https://libretranslate.de',
      this.config.apiKey
    );
    this.providers.set('libre', libreProvider);

    // Initialize DeepL
    if (this.config.deeplApiKey) {
      const deeplProvider = new DeepLProvider(this.config.deeplApiKey);
      this.providers.set('deepl', deeplProvider);
    }

    // Set primary and fallback providers
    this.primaryProvider = this.providers.get(this.config.provider);
    if (this.config.fallbackProvider) {
      this.fallbackProvider = this.providers.get(this.config.fallbackProvider);
    }

    logger.info(`Initialized translation providers: ${Array.from(this.providers.keys()).join(', ')}`);
    logger.info(`Primary provider: ${this.config.provider}, Fallback: ${this.config.fallbackProvider || 'none'}`);
  }

  private validateConfiguration(): void {
    if (!this.config.apiKey) {
      logger.warn('Translation API key not configured. Some features may not work.');
    }
    
    if (!this.config.apiUrl) {
      logger.warn('Translation API URL not configured. Some features may not work.');
    }

    this.isInitialized = !!(this.config.apiKey && this.config.apiUrl);
    
    if (this.isInitialized) {
      logger.info('Translation service initialized successfully');
    } else {
      logger.warn('Translation service initialized with limited functionality');
    }
  }

  private async makeApiRequest(request: TranslationRequest): Promise<TranslationResponse> {
    if (!this.isInitialized) {
      throw new Error('Translation service not properly initialized');
    }

    const startTime = performance.now();
    
    try {
      const response = await fetch(`${this.config.apiUrl}/translate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.config.apiKey}`,
          'X-Client-Info': 'ktabek-bookstore-app'
        },
        body: JSON.stringify({
          text: request.text,
          source_lang: request.sourceLanguage || 'auto',
          target_lang: request.targetLanguage,
          context: request.context || 'general',
          preserve_formatting: request.preserveFormatting || false
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`Translation API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      const endTime = performance.now();
      
      return {
        success: true,
        translatedText: data.translated_text || data.text || request.text,
        sourceLanguage: data.source_lang || request.sourceLanguage || 'auto',
        targetLanguage: request.targetLanguage,
        confidence: data.confidence || 0.8,
        alternatives: data.alternatives || [],
        metadata: {
          characterCount: request.text.length,
          translationTime: endTime - startTime,
          apiProvider: 'translation-api'
        }
      };
    } catch (error) {
      logger.error('Translation API request failed', error);
      throw error;
    }
  }

  private async retryWithBackoff<T>(
    operation: () => Promise<T>,
    attempt: number = 1
  ): Promise<T> {
    try {
      return await operation();
    } catch (error) {
      if (attempt >= this.config.retryAttempts) {
        throw error;
      }

      const delay = this.config.retryDelay * Math.pow(2, attempt - 1);
      logger.warn(`Translation attempt ${attempt} failed, retrying in ${delay}ms...`);
      
      await new Promise(resolve => setTimeout(resolve, delay));
      return this.retryWithBackoff(operation, attempt + 1);
    }
  }

  async translate(request: TranslationRequest): Promise<TranslationResponse> {
    logger.debug('Translation request', request);

    // Check cache first
    const cached = this.cache.get(request);
    if (cached) {
      return {
        success: true,
        translatedText: cached,
        sourceLanguage: request.sourceLanguage || 'auto',
        targetLanguage: request.targetLanguage,
        confidence: 1.0
      };
    }

    // Skip translation if source and target are the same
    if (request.sourceLanguage === request.targetLanguage) {
      return {
        success: true,
        translatedText: request.text,
        sourceLanguage: request.sourceLanguage,
        targetLanguage: request.targetLanguage,
        confidence: 1.0
      };
    }

    // Try primary provider first
    if (this.primaryProvider?.isAvailable()) {
      try {
        const response = await this.retryWithBackoff(() =>
          this.primaryProvider!.translate(request)
        );

        // Cache successful translation
        this.cache.set(request, response);

        logger.info('Translation successful with primary provider', {
          provider: this.primaryProvider.name,
          source: request.sourceLanguage || 'auto',
          target: request.targetLanguage,
          confidence: response.confidence
        });

        return response;
      } catch (error) {
        logger.warn(`Primary provider ${this.primaryProvider.name} failed:`, error);
      }
    }

    // Try fallback provider
    if (this.fallbackProvider?.isAvailable()) {
      try {
        const response = await this.retryWithBackoff(() =>
          this.fallbackProvider!.translate(request)
        );

        // Cache successful translation
        this.cache.set(request, response);

        logger.info('Translation successful with fallback provider', {
          provider: this.fallbackProvider.name,
          source: request.sourceLanguage || 'auto',
          target: request.targetLanguage,
          confidence: response.confidence
        });

        return response;
      } catch (error) {
        logger.warn(`Fallback provider ${this.fallbackProvider.name} failed:`, error);
      }
    }

    // All providers failed, return fallback response
    logger.error('All translation providers failed');
    return {
      success: false,
      translatedText: request.text,
      sourceLanguage: request.sourceLanguage || 'auto',
      targetLanguage: request.targetLanguage,
      confidence: 0.0
    };
  }

  async translateBatch(requests: TranslationRequest[]): Promise<TranslationResponse[]> {
    logger.info(`Processing batch translation of ${requests.length} texts`);
    
    const results = await Promise.allSettled(
      requests.map(request => this.translate(request))
    );

    return results.map((result, index) => {
      if (result.status === 'fulfilled') {
        return result.value;
      } else {
        logger.error(`Batch translation failed for request ${index}`, result.reason);
        return {
          success: false,
          translatedText: requests[index].text,
          sourceLanguage: requests[index].sourceLanguage || 'auto',
          targetLanguage: requests[index].index,
          confidence: 0.0
        };
      }
    });
  }

  // Utility methods
  getSupportedLanguages(): LanguageConfig[] {
    return Object.values(SUPPORTED_LANGUAGES);
  }

  getLanguageConfig(language: Language): LanguageConfig | null {
    return SUPPORTED_LANGUAGES[language] || null;
  }

  isRTL(language: Language): boolean {
    return SUPPORTED_LANGUAGES[language]?.rtl || false;
  }

  getCacheStats() {
    return this.cache.getStats();
  }

  clearCache() {
    this.cache.clear();
  }

  updateConfig(newConfig: Partial<TranslationConfig>) {
    this.config = { ...this.config, ...newConfig };
    this.validateConfiguration();
    logger.info('Translation service configuration updated');
  }
}

// ========================================
// 🚀 TRANSLATION HOOKS & UTILITIES
// ========================================

// React hook for translations (to be used in components)
export const useTranslation = (defaultLanguage: Language = 'en') => {
  const [currentLanguage, setCurrentLanguage] = useState<Language>(defaultLanguage);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const translate = useCallback(async (
    text: string,
    targetLanguage?: Language,
    context?: string
  ) => {
    if (!text) return text;
    
    const target = targetLanguage || currentLanguage;
    if (target === 'en') return text; // No translation needed for English

    setIsLoading(true);
    setError(null);

    try {
      const response = await translationService.translate({
        text,
        targetLanguage: target,
        context
      });

      return response.translatedText;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Translation failed';
      setError(errorMessage);
      logger.error('Translation hook error', err);
      return text; // Fallback to original text
    } finally {
      setIsLoading(false);
    }
  }, [currentLanguage]);

  const changeLanguage = useCallback((language: Language) => {
    setCurrentLanguage(language);
    // Update document direction for RTL languages
    document.documentElement.dir = SUPPORTED_LANGUAGES[language].direction;
    document.documentElement.lang = language;
    
    logger.info(`Language changed to ${language}`);
  }, []);

  return {
    currentLanguage,
    changeLanguage,
    translate,
    isLoading,
    error,
    isRTL: SUPPORTED_LANGUAGES[currentLanguage]?.rtl || false,
    supportedLanguages: SUPPORTED_LANGUAGES
  };
};

// ========================================
// 📦 EXPORTS & INSTANCE
// ========================================

// Create global translation service instance
export const translationService = new TranslationService();

// Export types and utilities
export type {
  Language,
  LanguageConfig,
  TranslationConfig,
  TranslationRequest,
  TranslationResponse,
  TranslationCache,
  TranslationError
};

export {
  TranslationService,
  TranslationCacheManager
};

// Default export for convenience
export default translationService; 