// ========================================
// 🌍 LANGUAGE SWITCHER COMPONENT
// ========================================

import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from '../contexts/TranslationContext';
import { logger } from '../lib/logger';

// ========================================
// 🎯 COMPONENT INTERFACE
// ========================================

interface LanguageSwitcherProps {
  variant?: 'dropdown' | 'buttons' | 'minimal';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  showFlags?: boolean;
  showNativeNames?: boolean;
}

// ========================================
// 🚀 LANGUAGE SWITCHER
// ========================================

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  variant = 'dropdown',
  size = 'md',
  className = '',
  showFlags = true,
  showNativeNames = false
}) => {
  const {
    currentLanguage,
    languageConfig,
    changeLanguage,
    supportedLanguages,
    isLoading,
    error
  } = useTranslation();

  const [isOpen, setIsOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [highlightIndex, setHighlightIndex] = useState(0);

  // ========================================
  // 🎨 SIZE CONFIGURATIONS
  // ========================================

  const sizeClasses = {
    sm: 'text-sm px-2 py-1',
    md: 'text-base px-3 py-2',
    lg: 'text-lg px-4 py-3'
  };

  const flagSizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  // ========================================
  // 🎭 ANIMATION HANDLERS
  // ========================================

  const handleLanguageChange = async (language: string) => {
    if (isLoading || language === currentLanguage) return;

    setIsAnimating(true);
    
    try {
      await changeLanguage(language as any);
      setIsOpen(false);
      
      // Add success animation
      document.body.classList.add('language-changed');
      setTimeout(() => {
        document.body.classList.remove('language-changed');
      }, 1000);
      
      logger.info(`Language changed to ${language}`);
    } catch (err) {
      logger.error('Failed to change language', err);
    } finally {
      setIsAnimating(false);
    }
  };

  // ========================================
  // 🖱️ CLICK OUTSIDE HANDLER
  // ========================================

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Initialize highlight to current language when opening
  useEffect(() => {
    if (isOpen) {
      const idx = supportedLanguages.findIndex(l => l.code === currentLanguage);
      setHighlightIndex(Math.max(0, idx));
    }
  }, [isOpen, supportedLanguages, currentLanguage]);

  // ========================================
  // 🎨 DROPDOWN VARIANT
  // ========================================

  if (variant === 'dropdown') {
    return (
      <div className={`relative ${className} group`} ref={dropdownRef}>
        {/* Current Language Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          disabled={isLoading}
          data-testid="language-switcher"
          aria-label={`Current language: ${languageConfig.name}. Click to change language`}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setIsOpen(true);
              setHighlightIndex(i => Math.min(i + 1, supportedLanguages.length - 1));
            }
            if (e.key === 'ArrowUp') {
              e.preventDefault();
              setIsOpen(true);
              setHighlightIndex(i => Math.max(i - 1, 0));
            }
            if (e.key === 'Enter' && isOpen) {
              e.preventDefault();
              const lang = supportedLanguages[highlightIndex];
              if (lang) handleLanguageChange(lang.code);
            }
            if (e.key === 'Escape') {
              setIsOpen(false);
            }
          }}
          className={`
            relative flex items-center gap-2 ${sizeClasses[size]}
            rounded-xl transition-all duration-200
            bg-white/90 dark:bg-gray-800/80 backdrop-blur-md
            border border-slate-200 dark:border-gray-700 shadow-sm hover:shadow-md
            hover:bg-white dark:hover:bg-gray-700
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
            disabled:opacity-50 disabled:cursor-not-allowed
            ${isOpen ? 'ring-2 ring-blue-500' : ''}
            pl-2 pr-2
          `}
        >
          {showFlags && (
            <span className={`${flagSizeClasses[size]} text-lg`}>
              {languageConfig.flag}
            </span>
          )}
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-medium truncate">
              {showNativeNames ? languageConfig.nativeName : languageConfig.name}
            </span>
          </div>
          <svg
            className={`w-4 h-4 transition-transform duration-200 ${
              isOpen ? 'rotate-180' : ''
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>

        {/* Dropdown Menu */}
        {isOpen && (
          <div className="absolute top-full right-0 mt-2 w-72 z-50">
            <div className="relative rounded-2xl p-[1px] bg-gradient-to-br from-blue-500/60 via-purple-500/40 to-cyan-500/50 shadow-[0_20px_40px_rgba(2,6,23,0.25)]">
              <div className="absolute -inset-6 -z-10 bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-cyan-500/10 blur-2xl rounded-3xl"></div>
              <div className="rounded-2xl bg-white/95 dark:bg-gray-800/95 backdrop-blur-md border border-white/30 dark:border-gray-700/60">
                {/* Header */}
                <div className="px-4 pt-3 pb-2 border-b border-slate-200/70 dark:border-gray-700/60 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 2a10 10 0 100 20 10 10 0 000-20zm0 0c2.5 2.5 4 6 4 10s-1.5 7.5-4 10m0-20c-2.5 2.5-4 6-4 10s1.5 7.5 4 10M2 12h20"></path></svg>
                    <span className="text-xs font-semibold">Select language</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100">{languageConfig.isRTL ? 'RTL' : 'LTR'}</span>
                </div>
                {/* Quick chips */}
                <div className="px-3 pt-2 pb-1 flex items-center gap-2 flex-wrap">
                  {supportedLanguages.map((lang) => (
                    <button
                      key={`chip-${lang.code}`}
                      onClick={() => handleLanguageChange(lang.code)}
                      className={`px-2 py-1 rounded-lg text-xs border ${lang.code === currentLanguage ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'} leading-none`}
                    >
                      {showFlags && <span className="mr-1">{lang.flag}</span>}{lang.code.toUpperCase()}
                    </button>
                  ))}
                </div>
                {/* Options */}
                <div className="py-1">
                  {supportedLanguages.map((lang, idx) => (
                    <button
                      key={lang.code}
                      onClick={() => handleLanguageChange(lang.code)}
                      disabled={isLoading || isAnimating}
                      className={`
                        w-full flex items-center gap-3 px-4 py-3 text-left
                        hover:bg-blue-50/60 dark:hover:bg-gray-700/70
                        transition-colors duration-150
                        ${idx === highlightIndex ? 'bg-blue-50/80' : ''}
                        ${lang.code === currentLanguage ? 'text-blue-700' : 'text-slate-700'}
                        ${isLoading || isAnimating ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                      `}
                      onMouseEnter={() => setHighlightIndex(idx)}
                    >
                      {showFlags && (
                        <span className={`${flagSizeClasses[size]} text-lg`}>
                          {lang.flag}
                        </span>
                      )}
                      
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">
                          {showNativeNames ? lang.nativeName : lang.name}
                        </div>
                        {showNativeNames && lang.nativeName !== lang.name && (
                          <div className="text-sm text-gray-500 dark:text-gray-400 truncate">
                            {lang.name}
                          </div>
                        )}
                      </div>
                      
                      {lang.code === currentLanguage && (
                        <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ========================================
  // 🔘 BUTTONS VARIANT
  // ========================================

  if (variant === 'buttons') {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        {supportedLanguages.map((lang) => (
          <button
            key={lang.code}
            onClick={() => handleLanguageChange(lang.code)}
            disabled={isLoading || isAnimating || lang.code === currentLanguage}
            className={`
              flex items-center gap-2 ${sizeClasses[size]}
              rounded-lg transition-all duration-200 font-medium
              ${lang.code === currentLanguage
                ? 'bg-blue-500 text-white shadow-lg scale-105'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 hover:shadow-md'
              }
              ${isLoading || isAnimating ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
            `}
          >
            {showFlags && (
              <span className={`${flagSizeClasses[size]} text-lg`}>
                {lang.flag}
              </span>
            )}
            
            <span>
              {showNativeNames ? lang.nativeName : lang.name}
            </span>
          </button>
        ))}
      </div>
    );
  }

  // ========================================
  // 🎯 MINIMAL VARIANT
  // ========================================

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      {supportedLanguages.map((lang, index) => (
        <React.Fragment key={lang.code}>
          <button
            onClick={() => handleLanguageChange(lang.code)}
            disabled={isLoading || isAnimating || lang.code === currentLanguage}
            className={`
              ${flagSizeClasses[size]} text-lg transition-all duration-200
              ${lang.code === currentLanguage
                ? 'scale-125 opacity-100'
                : 'opacity-60 hover:opacity-80 hover:scale-110'
              }
              ${isLoading || isAnimating ? 'cursor-not-allowed' : 'cursor-pointer'}
            `}
            title={`${lang.name} (${lang.nativeName})`}
          >
            {lang.flag}
          </button>
          
          {index < supportedLanguages.length - 1 && (
            <span className="text-gray-300 dark:text-gray-600">•</span>
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

// ========================================
// 📱 MOBILE LANGUAGE SWITCHER
// ========================================

export const MobileLanguageSwitcher: React.FC<LanguageSwitcherProps> = (props) => {
  return (
    <LanguageSwitcher
      {...props}
      variant="dropdown"
      size="md"
      className="w-full"
    />
  );
};

// ========================================
// 🎨 FLOATING LANGUAGE SWITCHER
// ========================================

export const FloatingLanguageSwitcher: React.FC<LanguageSwitcherProps> = (props) => {
  return (
    <div className="fixed bottom-6 right-6 z-50">
      <LanguageSwitcher
        {...props}
        variant="dropdown"
        size="md"
        className="shadow-2xl"
      />
    </div>
  );
};

// ========================================
// 📦 EXPORTS
// ========================================

export default LanguageSwitcher; 