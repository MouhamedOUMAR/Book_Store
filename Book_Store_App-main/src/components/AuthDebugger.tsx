/**
 * 🔍 Authentication Debugger Component
 * Shows current auth state for debugging purposes
 */

import React from 'react'
import { useAuth } from '../contexts/AuthContext'

interface AuthDebuggerProps {
  show?: boolean
}

export const AuthDebugger: React.FC<AuthDebuggerProps> = ({ show = false }) => {
  const { user, loading, isAdmin } = useAuth()

  if (!show) return null

  return (
    <div className="fixed bottom-4 right-4 bg-black/90 text-white p-4 rounded-lg text-xs font-mono z-50 max-w-sm">
      <div className="font-bold mb-2">🔍 Auth Debug Info</div>
      <div className="space-y-1">
        <div>Loading: <span className={loading ? 'text-yellow-400' : 'text-green-400'}>{loading ? 'true' : 'false'}</span></div>
        <div>User: <span className={user ? 'text-green-400' : 'text-red-400'}>{user ? 'logged in' : 'not logged in'}</span></div>
        <div>Is Admin: <span className={isAdmin ? 'text-green-400' : 'text-red-400'}>{isAdmin ? 'true' : 'false'}</span></div>
        {user && (
          <>
            <div>Email: <span className="text-blue-400">{user.email}</span></div>
            <div>Role: <span className="text-purple-400">{user.role}</span></div>
            <div>Name: <span className="text-cyan-400">{user.profile?.name || 'N/A'}</span></div>
          </>
        )}
      </div>
    </div>
  )
}

export default AuthDebugger
