import React, { useState, useEffect, useCallback } from 'react'
import { useOfflineTranslation } from '../hooks/useOfflineTranslation'
import { useTranslation } from '../contexts/TranslationContext'

interface DynamicTranslationProps {
  children: string
  context?: string
  preserveFormatting?: boolean
  debounceMs?: number
  maxLength?: number
  fallback?: string
  className?: string
  as?: keyof JSX.IntrinsicElements
  showOriginal?: boolean
  showConfidence?: boolean
}

export function DynamicTranslation({
  children,
  context = 'general',
  preserveFormatting = false,
  debounceMs = 300,
  maxLength = 5000,
  fallback,
  className,
  as: Component = 'span',
  showOriginal = false,
  showConfidence = false
}: DynamicTranslationProps) {
  const { translate } = useOfflineTranslation()

  // Safety check for children prop
  if (!children || typeof children !== 'string') {
    return <Component className={className}>{children || ''}</Component>
  }

  const translatedText = translate(children)

  return (
    <Component className={className}>
      {translatedText}
      {showOriginal && children !== translatedText && (
        <span className="text-xs text-gray-500 ml-2" title="Original text">
          ({children})
        </span>
      )}
    </Component>
  )
}

// Specialized components for common use cases
export function TranslatedHeading({ level = 1, children, ...props }: DynamicTranslationProps & { level?: 1 | 2 | 3 | 4 | 5 | 6 }) {
  const HeadingComponent = `h${level}` as keyof JSX.IntrinsicElements
  return (
    <DynamicTranslation as={HeadingComponent} {...props}>
      {children}
    </DynamicTranslation>
  )
}

export function TranslatedParagraph({ children, ...props }: DynamicTranslationProps) {
  return (
    <DynamicTranslation as="p" {...props}>
      {children}
    </DynamicTranslation>
  )
}

export function TranslatedButton({ children, ...props }: DynamicTranslationProps) {
  return (
    <DynamicTranslation {...props}>
      {children}
    </DynamicTranslation>
  )
}

export function TranslatedLabel({ children, ...props }: DynamicTranslationProps) {
  return (
    <DynamicTranslation as="label" {...props}>
      {children}
    </DynamicTranslation>
  )
}

// Batch translation component for lists
interface BatchTranslationProps {
  items: string[]
  context?: string
  preserveFormatting?: boolean
  className?: string
  as?: keyof JSX.IntrinsicElements
  separator?: string
  renderItem?: (item: string, index: number, translatedItem: string) => React.ReactNode
}

export function BatchTranslation({
  items,
  context = 'general',
  preserveFormatting = false,
  className,
  as: Component = 'div',
  separator = ', ',
  renderItem
}: BatchTranslationProps) {
  const { translateBatch } = useOfflineTranslation()
  const translatedItems = translateBatch(items)

  return (
    <Component className={className}>
      {translatedItems.map((translatedItem, index) => (
        <React.Fragment key={index}>
          {renderItem ? renderItem(items[index], index, translatedItem) : translatedItem}
          {index < translatedItems.length - 1 && separator}
        </React.Fragment>
      ))}
    </Component>
  )
}

// Translation status indicator
export function TranslationStatus() {
  const { currentLanguage, isOfflineMode } = useOfflineTranslation()

  if (currentLanguage === 'en') {
    return null
  }

  if (isOfflineMode) {
    return (
      <div className="fixed bottom-4 right-4 bg-green-100 dark:bg-green-900 border border-green-300 dark:border-green-700 text-green-700 dark:text-green-300 px-3 py-2 rounded-lg text-sm flex items-center">
        <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
        </svg>
        Offline Translation Active
      </div>
    )
  }

  return null
}
