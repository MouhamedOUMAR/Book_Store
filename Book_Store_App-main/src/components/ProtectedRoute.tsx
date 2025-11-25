// ========================================
// 🛡️ PROTECTED ROUTE COMPONENT
// ========================================

import React, { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

// ========================================
// 🎯 TYPES & INTERFACES
// ========================================

interface ProtectedRouteProps {
  children: ReactNode
  requireAdmin?: boolean
  fallbackPath?: string
}

// ========================================
// 🚀 PROTECTED ROUTE COMPONENT
// ========================================

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requireAdmin = false,
  fallbackPath
}) => {
  const { user, loading, isAdmin } = useAuth()
  const location = useLocation()



  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">Checking authentication...</p>
        </div>
      </div>
    )
  }

  // If no user is logged in, redirect to login
  if (!user) {
    const redirectPath = requireAdmin ? '/admin/login' : '/login'
    return (
      <Navigate 
        to={fallbackPath || redirectPath} 
        state={{ from: location.pathname }} 
        replace 
      />
    )
  }

  // If admin access is required but user is not admin
  // TEMPORARY: Also check user.role directly as fallback
  const hasAdminAccess = isAdmin || user?.role === 'admin'

  if (requireAdmin && !hasAdminAccess) {

    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Access Denied</h1>
          <p className="text-slate-600 mb-6">
            You don't have permission to access this area. Admin privileges are required.
          </p>
          <button
            onClick={() => window.history.back()}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    )
  }

  // User is authenticated and has required permissions
  return <>{children}</>
}

// ========================================
// 🔐 ADMIN ROUTE COMPONENT
// ========================================

export const AdminRoute: React.FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <ProtectedRoute requireAdmin={true} fallbackPath="/admin/login">
      {children}
    </ProtectedRoute>
  )
}

// ========================================
// 👤 USER ROUTE COMPONENT
// ========================================

export const UserRoute: React.FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <ProtectedRoute requireAdmin={false} fallbackPath="/login">
      {children}
    </ProtectedRoute>
  )
}

export default ProtectedRoute
