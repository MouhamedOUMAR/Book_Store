import React, { useState, useEffect } from 'react'
import { useTranslation } from '../contexts/TranslationContext'
import { useDynamicTranslation } from '../hooks/useDynamicTranslation'
import { useTranslationContent } from '../hooks/useTranslationContent'

interface TranslationSettings {
  autoTranslate: boolean
  showOriginal: boolean
  showConfidence: boolean
  preserveFormatting: boolean
  translationProvider: string
  enableOfflineMode: boolean
  cacheTranslations: boolean
}

export function TranslationSettings() {
  const { currentLanguage, changeLanguage, supportedLanguages } = useTranslation()
  const { clearCache, supportedLanguages: apiSupportedLanguages } = useDynamicTranslation()
  const { t } = useTranslationContent()
  
  const [settings, setSettings] = useState<TranslationSettings>({
    autoTranslate: true,
    showOriginal: false,
    showConfidence: false,
    preserveFormatting: true,
    translationProvider: 'google',
    enableOfflineMode: false,
    cacheTranslations: true
  })

  const [isOpen, setIsOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  // Load settings from localStorage
  useEffect(() => {
    const savedSettings = localStorage.getItem('translation_settings')
    if (savedSettings) {
      try {
        setSettings(JSON.parse(savedSettings))
      } catch (error) {
        console.error('Failed to load translation settings:', error)
      }
    }
  }, [])

  // Save settings to localStorage
  const saveSettings = async (newSettings: TranslationSettings) => {
    setIsSaving(true)
    try {
      localStorage.setItem('translation_settings', JSON.stringify(newSettings))
      setSettings(newSettings)
      
      // Apply settings immediately
      if (!newSettings.cacheTranslations) {
        clearCache()
      }
      
      console.log('Translation settings saved successfully')
    } catch (error) {
      console.error('Failed to save translation settings:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleSettingChange = (key: keyof TranslationSettings, value: boolean | string) => {
    const newSettings = { ...settings, [key]: value }
    saveSettings(newSettings)
  }

  const handleLanguageChange = (language: string) => {
    changeLanguage(language as any)
    setIsOpen(false)
  }

  const handleClearCache = () => {
    clearCache()
    alert(t('settings.translation.cacheCleared', 'Translation cache cleared successfully'))
  }

  const providers = [
    { value: 'google', label: 'Google Translate', description: 'High quality, fast' },
    { value: 'deepl', label: 'DeepL', description: 'Premium quality, limited languages' },
    { value: 'libre', label: 'LibreTranslate', description: 'Free, open source' },
    { value: 'azure', label: 'Azure Translator', description: 'Microsoft Azure' },
    { value: 'aws', label: 'AWS Translate', description: 'Amazon Web Services' }
  ]

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
        aria-label={t('settings.translation.toggle', 'Translation settings')}
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
        </svg>
        <span className="hidden sm:block text-sm font-medium">
          {t('settings.translation.title', 'Translation')}
        </span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 py-4 z-50 animate-scale-in">
          <div className="px-4 pb-3 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {t('settings.translation.title', 'Translation Settings')}
            </h3>
          </div>

          <div className="p-4 space-y-4">
            {/* Language Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t('settings.translation.language', 'Language')}
              </label>
              <select
                value={currentLanguage}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {supportedLanguages.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.flag} {lang.name} ({lang.nativeName})
                  </option>
                ))}
              </select>
            </div>

            {/* Auto Translate */}
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {t('settings.translation.autoTranslate', 'Auto Translate')}
              </label>
              <button
                onClick={() => handleSettingChange('autoTranslate', !settings.autoTranslate)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings.autoTranslate ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-600'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.autoTranslate ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Show Original */}
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {t('settings.translation.showOriginal', 'Show Original Text')}
              </label>
              <button
                onClick={() => handleSettingChange('showOriginal', !settings.showOriginal)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings.showOriginal ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-600'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.showOriginal ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Show Confidence */}
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {t('settings.translation.showConfidence', 'Show Confidence Score')}
              </label>
              <button
                onClick={() => handleSettingChange('showConfidence', !settings.showConfidence)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings.showConfidence ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-600'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.showConfidence ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Translation Provider */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t('settings.translation.provider', 'Translation Provider')}
              </label>
              <select
                value={settings.translationProvider}
                onChange={(e) => handleSettingChange('translationProvider', e.target.value)}
                className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {providers.map((provider) => (
                  <option key={provider.value} value={provider.value}>
                    {provider.label} - {provider.description}
                  </option>
                ))}
              </select>
            </div>

            {/* Cache Translations */}
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {t('settings.translation.cacheTranslations', 'Cache Translations')}
              </label>
              <button
                onClick={() => handleSettingChange('cacheTranslations', !settings.cacheTranslations)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings.cacheTranslations ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-600'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.cacheTranslations ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Actions */}
            <div className="pt-3 border-t border-gray-200 dark:border-gray-700 space-y-2">
              <button
                onClick={handleClearCache}
                className="w-full px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                {t('settings.translation.clearCache', 'Clear Translation Cache')}
              </button>
              
              <div className="text-xs text-gray-500 dark:text-gray-400">
                {t('settings.translation.supportedLanguages', 'Supported languages')}: {apiSupportedLanguages.length}
              </div>
            </div>
          </div>

          {isSaving && (
            <div className="absolute inset-0 bg-white/50 dark:bg-gray-800/50 flex items-center justify-center rounded-xl">
              <div className="flex items-center space-x-2 text-blue-600 dark:text-blue-400">
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span className="text-sm">{t('settings.translation.saving', 'Saving...')}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
