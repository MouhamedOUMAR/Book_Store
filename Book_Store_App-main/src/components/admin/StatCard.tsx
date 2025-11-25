import React from 'react'

interface StatCardProps {
  label: React.ReactNode
  value: React.ReactNode
  trend?: { value: number; label?: string }
  icon?: React.ReactNode
  color?: 'blue' | 'green' | 'yellow' | 'purple'
  footer?: React.ReactNode
}

const colorMap = {
  blue: {
    bg: 'bg-blue-50 dark:bg-blue-900/20',
    text: 'text-blue-700 dark:text-blue-400',
    ring: 'ring-blue-600/20'
  },
  green: {
    bg: 'bg-green-50 dark:bg-green-900/20',
    text: 'text-green-700 dark:text-green-400',
    ring: 'ring-green-600/20'
  },
  yellow: {
    bg: 'bg-yellow-50 dark:bg-yellow-900/20',
    text: 'text-yellow-700 dark:text-yellow-400',
    ring: 'ring-yellow-600/20'
  },
  purple: {
    bg: 'bg-purple-50 dark:bg-purple-900/20',
    text: 'text-purple-700 dark:text-purple-400',
    ring: 'ring-purple-600/20'
  }
}

export function StatCard({ label, value, trend, icon, color = 'blue', footer }: StatCardProps) {
  const c = colorMap[color]
  const trendPositive = trend && trend.value >= 0
  const trendColor = trendPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
  const trendBg = trendPositive ? 'bg-emerald-50 dark:bg-emerald-900/20' : 'bg-rose-50 dark:bg-rose-900/20'

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200/70 dark:border-gray-700/70 p-4 sm:p-6">
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400 truncate">{label}</p>
          <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">{value}</p>
        </div>
        {icon && (
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${c.bg} ${c.text} ring-4 ${c.ring}`}>
            <span className="text-xl">{icon}</span>
          </div>
        )}
      </div>
      {trend && (
        <div className="mt-4 flex items-center text-sm">
          <span className={`inline-flex items-center px-2 py-1 rounded-full font-medium ${trendBg} ${trendColor}`}>
            {trendPositive ? '▲' : '▼'}
            <span className="ml-1">{Math.abs(trend.value)}%</span>
          </span>
          {trend.label && (
            <span className="ml-2 text-gray-600 dark:text-gray-400">{trend.label}</span>
          )}
        </div>
      )}
      {footer && (
        <div className="mt-4 text-sm text-gray-600 dark:text-gray-400">{footer}</div>
      )}
    </div>
  )
}

