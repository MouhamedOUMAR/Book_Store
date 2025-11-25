import React from 'react'
import { cn } from '../lib/utils'

interface PageLayoutProps {
  children: React.ReactNode
  className?: string
  variant?: 'default' | 'hero' | 'admin'
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '7xl' | 'full'
  padding?: 'none' | 'sm' | 'md' | 'lg'
  background?: 'default' | 'gradient' | 'white' | 'gray'
}

const PageLayout: React.FC<PageLayoutProps> = ({
  children,
  className,
  variant = 'default',
  maxWidth = '7xl',
  padding = 'md',
  background = 'default'
}) => {
  const maxWidthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    '7xl': 'max-w-7xl',
    full: 'max-w-full'
  }

  const paddingClasses = {
    none: '',
    sm: 'px-4 py-6',
    md: 'px-4 sm:px-6 lg:px-8 py-8',
    lg: 'px-4 sm:px-6 lg:px-8 py-12'
  }

  const backgroundClasses = {
    default: 'bg-background',
    gradient: 'bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900',
    white: 'bg-white dark:bg-gray-900',
    gray: 'bg-gray-50 dark:bg-gray-900'
  }

  const variantClasses = {
    default: 'min-h-screen pt-16',
    hero: 'min-h-screen',
    admin: 'min-h-full'
  }

  return (
    <div className={cn(
      variantClasses[variant],
      backgroundClasses[background],
      className
    )}>
      <div className={cn(
        'mx-auto',
        maxWidthClasses[maxWidth],
        paddingClasses[padding]
      )}>
        {children}
      </div>
    </div>
  )
}

export default PageLayout

// Specialized layout components for common patterns
export const HeroPageLayout: React.FC<Omit<PageLayoutProps, 'variant'>> = (props) => (
  <PageLayout {...props} variant="hero" />
)

export const ContentPageLayout: React.FC<Omit<PageLayoutProps, 'variant' | 'background'>> = (props) => (
  <PageLayout {...props} variant="default" background="gradient" />
)

export const SimplePageLayout: React.FC<Omit<PageLayoutProps, 'variant' | 'background'>> = (props) => (
  <PageLayout {...props} variant="default" background="white" />
)
