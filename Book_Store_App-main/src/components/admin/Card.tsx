import React from 'react'

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: React.ReactNode
  subtitle?: React.ReactNode
  headerExtra?: React.ReactNode
  children: React.ReactNode
}

export function Card({ title, subtitle, headerExtra, children, className = '', ...rest }: CardProps) {
  return (
    <div className={`bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200/70 dark:border-gray-700/70 ${className}`} {...rest}>
      {(title || subtitle || headerExtra) && (
        <div className="px-4 sm:px-6 py-4 border-b border-gray-200/70 dark:border-gray-700/70 flex items-center justify-between">
          <div>
            {title && (
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h2>
            )}
            {subtitle && (
              <p className="text-sm text-gray-600 dark:text-gray-400">{subtitle}</p>
            )}
          </div>
          {headerExtra && <div className="flex items-center gap-2">{headerExtra}</div>}
        </div>
      )}
      <div className="p-4 sm:p-6">{children}</div>
    </div>
  )
}

