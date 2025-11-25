import React, { useState } from 'react'

export interface NotificationItem {
  id: string
  title: string
  description?: string
  time?: string
  unread?: boolean
}

interface NotificationBellProps {
  items?: NotificationItem[]
  className?: string
}

export const NotificationBell: React.FC<NotificationBellProps> = ({ items = [], className = '' }) => {
  const [open, setOpen] = useState(false)
  const unreadCount = items.filter(i => i.unread).length

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-lg text-gray-600 hover:text-blue-600 hover:bg-gray-50 transition-colors"
        aria-label="Notifications"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] leading-4 rounded-full text-center">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-2xl overflow-hidden z-50">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-700">Notifications</span>
            <span className="text-xs text-slate-400">{items.length}</span>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {items.length === 0 ? (
              <div className="px-4 py-6 text-center text-sm text-slate-500">No notifications</div>
            ) : (
              items.map(item => (
                <div key={item.id} className="px-4 py-3 border-b border-slate-100 hover:bg-slate-50">
                  <div className="flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full mt-2 ${item.unread ? 'bg-blue-500' : 'bg-slate-300'}`} />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 truncate">{item.title}</div>
                      {item.description && (
                        <div className="text-xs text-slate-500 truncate">{item.description}</div>
                      )}
                      {item.time && (
                        <div className="text-[11px] text-slate-400 mt-1">{item.time}</div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="px-4 py-2 bg-slate-50 text-right">
            <button onClick={() => setOpen(false)} className="text-sm font-medium text-blue-600 hover:text-blue-700">Close</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default NotificationBell 