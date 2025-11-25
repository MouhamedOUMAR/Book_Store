import React from 'react'
import { cn } from '../lib/utils'

interface SectionProps {
  children: React.ReactNode
  className?: string
  variant?: 'default' | 'hero' | 'feature' | 'content'
  background?: 'default' | 'white' | 'gray' | 'gradient' | 'dark'
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl'
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '7xl' | 'full'
  as?: keyof JSX.IntrinsicElements
}

const Section: React.FC<SectionProps> = ({
  children,
  className,
  variant = 'default',
  background = 'default',
  padding = 'md',
  maxWidth = '7xl',
  as: Component = 'section'
}) => {
  const backgroundClasses = {
    default: '',
    white: 'bg-white dark:bg-gray-900',
    gray: 'bg-gray-50 dark:bg-gray-800',
    gradient: 'bg-gradient-to-r from-slate-900 to-blue-900',
    dark: 'bg-slate-900 dark:bg-black'
  }

  const paddingClasses = {
    none: '',
    sm: 'py-8',
    md: 'py-12',
    lg: 'py-16',
    xl: 'py-20'
  }

  const maxWidthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    '7xl': 'max-w-7xl',
    full: 'max-w-full'
  }

  const variantClasses = {
    default: '',
    hero: 'text-white',
    feature: 'relative overflow-hidden',
    content: 'relative'
  }

  return (
    <Component className={cn(
      backgroundClasses[background],
      paddingClasses[padding],
      variantClasses[variant],
      className
    )}>
      <div className={cn(
        'mx-auto px-4 sm:px-6 lg:px-8',
        maxWidthClasses[maxWidth]
      )}>
        {children}
      </div>
    </Component>
  )
}

export default Section

// Specialized section components
export const HeroSection: React.FC<Omit<SectionProps, 'variant' | 'background'>> = (props) => (
  <Section {...props} variant="hero" background="gradient" />
)

export const ContentSection: React.FC<Omit<SectionProps, 'variant'>> = (props) => (
  <Section {...props} variant="content" />
)

export const FeatureSection: React.FC<Omit<SectionProps, 'variant' | 'background'>> = (props) => (
  <Section {...props} variant="feature" background="white" />
)
