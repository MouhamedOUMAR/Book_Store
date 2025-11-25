import React from 'react'

interface ComingSoonProps {
  title: string
  description?: string
  icon?: React.ReactNode
}

const ComingSoon: React.FC<ComingSoonProps> = ({ 
  title, 
  description = "This feature is under active development and will be available soon.",
  icon 
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      {icon ? (
        <div className="w-16 h-16 mb-6 text-gray-400">
          {icon}
        </div>
      ) : (
        <div className="w-16 h-16 mb-6 bg-gradient-to-br from-blue-100 to-purple-100 rounded-2xl flex items-center justify-center">
          <svg 
            className="w-8 h-8 text-gray-400" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" 
            />
          </svg>
        </div>
      )}
      
      <h2 className="text-2xl font-bold text-gray-900 mb-3">
        {title}
      </h2>
      
      <p className="text-gray-600 max-w-md mb-8">
        {description}
      </p>
      
      <div className="flex items-center space-x-2 text-sm text-gray-500">
        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
        <span>In Development</span>
      </div>
    </div>
  )
}

export default ComingSoon
