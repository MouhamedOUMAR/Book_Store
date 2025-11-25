import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

interface UserMenuProps {
  className?: string
}

export const UserMenu: React.FC<UserMenuProps> = ({ className = '' }) => {
  const [open, setOpen] = useState(false)
  const { user, signOut, loading } = useAuth()

  const handleSignOut = async () => {
    try {

      await signOut()
      setOpen(false)

      // Force redirect to home page after logout
      setTimeout(() => {
        window.location.href = '/'
      }, 500)
    } catch (error) {

      setOpen(false)
      // Force redirect even on error
      window.location.href = '/'
    }
  }

  // If no user is logged in, show login button
  if (!user) {
    return (
      <div className={`${className}`}>
        <button
          onClick={() => window.location.href = '/login'}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
        >
          Login
        </button>
      </div>
    )
  }

  const userInitial = user.profile?.name?.charAt(0) || user.email?.charAt(0) || 'U'
  const userName = user.profile?.name || user.email?.split('@')[0] || 'User'
  const userEmail = user.email || ''

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 text-gray-700"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 text-white text-sm font-semibold">
          {userInitial.toUpperCase()}
        </span>
        <span className="hidden xl:inline text-sm font-medium">{userName}</span>
        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl shadow-2xl overflow-hidden z-[100]" role="menu">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-gray-700">
            <div className="text-sm font-semibold text-slate-900 dark:text-white">{userName}</div>
            <div className="text-xs text-slate-500 dark:text-gray-400">{userEmail}</div>
            {user.role === 'admin' && (
              <div className="text-xs text-blue-600 dark:text-blue-400 font-medium mt-1">Admin</div>
            )}
          </div>
          <ul className="py-1">
            <li>
              <Link
                to="/profile"
                className="block w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-gray-700"
                role="menuitem"
                onClick={() => setOpen(false)}
              >
                Profile
              </Link>
            </li>
            <li>
              <Link
                to="/orders"
                className="block w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-gray-700"
                role="menuitem"
                onClick={() => setOpen(false)}
              >
                Orders
              </Link>
            </li>
            <li>
              <Link
                to="/settings"
                className="block w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-gray-700"
                role="menuitem"
                onClick={() => setOpen(false)}
              >
                Settings
              </Link>
            </li>
            {user.role === 'admin' && (
              <li>
                <Link
                  to="/admin/dashboard"
                  className="block w-full text-left px-4 py-2 text-sm text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 font-medium"
                  role="menuitem"
                  onClick={() => setOpen(false)}
                >
                  Admin Panel
                </Link>
              </li>
            )}
          </ul>
          <div className="px-4 py-2 bg-slate-50 dark:bg-gray-700">
            <button
              onClick={handleSignOut}
              disabled={loading}
              className="w-full text-left text-sm font-medium text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 disabled:opacity-50"
              role="menuitem"
            >
              {loading ? 'Signing out...' : 'Sign out'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default UserMenu 