import React, { useState, useRef, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslationContent } from '../hooks/useTranslationContent'
import { useAuth } from '../contexts/AuthContext'
import { ThemeToggle } from './ThemeToggle'



interface AdminLayoutProps {
  children: React.ReactNode
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const location = useLocation()
  const { t } = useTranslationContent()
  const { user, signOut } = useAuth()

  // Add body class when admin layout is mounted
  useEffect(() => {
    document.body.classList.add('admin-mode')
    return () => {
      document.body.classList.remove('admin-mode')
    }
  }, [])

  const navigation = [
    {
      name: t('admin.nav.dashboard', 'Dashboard'),
      href: '/admin/dashboard',
      icon: '📊',
      current: location.pathname === '/admin/dashboard'
    },
    {
      name: t('admin.nav.books', 'Books'),
      href: '/admin/books',
      icon: '📚',
      current: location.pathname.startsWith('/admin/books')
    },
    {
      name: t('admin.nav.orders', 'Orders'),
      href: '/admin/orders',
      icon: '📦',
      current: location.pathname === '/admin/orders'
    },
    {
      name: t('admin.nav.customers', 'Customers'),
      href: '/admin/customers',
      icon: '👥',
      current: location.pathname === '/admin/customers'
    },
    {
      name: t('admin.nav.categories', 'Categories'),
      href: '/admin/categories',
      icon: '🏷️',
      current: location.pathname === '/admin/categories'
    },
    {
      name: t('admin.nav.analytics', 'Analytics'),
      href: '/admin/analytics',
      icon: '📈',
      current: location.pathname === '/admin/analytics'
    },
    {
      name: t('admin.nav.settings', 'Settings'),
      href: '/admin/settings',
      icon: '⚙️',
      current: location.pathname === '/admin/settings'
    }
  ]

  const handleLogout = async () => {
    try {

      await signOut()

      // Force redirect to admin login after logout
      setTimeout(() => {
        window.location.href = '/admin/login'
      }, 500)
    } catch (error) {

      // Force redirect even on error
      window.location.href = '/admin/login'
    }
  }



  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false)
      }
    }

    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [dropdownOpen])

  // This component should only be rendered within AdminRoute which handles auth
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 dark:border-blue-400"></div>
      </div>
    )
  }

  const userName = user.profile?.name || user.email?.split('@')[0] || 'Admin'
  const userEmail = user.email || ''
  const userInitial = userName.charAt(0).toUpperCase()

  return (
    <div className="fixed inset-0 bg-gray-50 dark:bg-gray-900 flex admin-layout z-10">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-gray-600 dark:bg-gray-800 bg-opacity-75 dark:bg-opacity-75 lg:hidden admin-transition"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-20 w-64 bg-white dark:bg-gray-800 shadow-lg transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 admin-sidebar ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <div className="flex flex-col h-full">
          {/* Sidebar Header */}
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white text-sm font-bold">K</span>
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900 dark:text-white">Ktabek</h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">Admin Panel</p>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-2 rounded-md text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-6 overflow-y-auto admin-scroll">
            <div className="space-y-1">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`group relative flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-all duration-200 ${
                    item.current
                      ? 'bg-blue-50/70 dark:bg-blue-900/10 text-blue-700 dark:text-blue-400 shadow-sm'
                      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  {item.current && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-gradient-to-b from-blue-600 to-purple-600 rounded-r-md" />
                  )}
                  <span className="mr-3 text-lg">{item.icon}</span>
                  <span className="truncate">{item.name}</span>
                </Link>
              ))}
            </div>
          </nav>

          {/* Theme Toggle and Notifications */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex-shrink-0">
            <div className="flex items-center justify-center space-x-4 mb-4">
              {/* Theme Toggle */}
              <div className="flex-1">
                <ThemeToggle />
              </div>

              {/* Notifications */}
              <button className="p-2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg relative transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 dark:bg-red-600 text-white text-xs rounded-full flex items-center justify-center animate-pulse">
                  1
                </span>
              </button>
            </div>
          </div>

          {/* User Info */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex-shrink-0">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                <span className="text-blue-600 dark:text-blue-400 text-sm font-medium">
                  {userInitial}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {userEmail}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                  {user.role || 'admin'}
                </p>
              </div>
              <button
                onClick={handleLogout}
                className="p-1 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                title={t('admin.nav.logout', 'Logout')}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content - Full height without header */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 admin-scroll bg-gray-50 dark:bg-gray-900 admin-main">
        {/* Mobile menu button - floating */}
        <button
          onClick={() => setSidebarOpen(true)}
          className="lg:hidden fixed top-4 left-4 z-50 p-3 rounded-full bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white shadow-lg border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all duration-200"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        {children}
      </main>
    </div>
  )
}
