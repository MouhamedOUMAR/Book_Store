import React, { useState } from 'react'
import { createSecureAdminUser, promoteUserToAdmin } from '../utils/adminSetup'
import { useTranslationContent } from '../hooks/useTranslationContent'

/**
 * 🔐 SECURE ADMIN SETUP PAGE
 * 
 * This page allows creating admin users with a secret key.
 * Access: /admin/setup
 * 
 * ⚠️ SECURITY NOTE: This page should be removed in production
 * or protected behind additional authentication layers.
 */

export default function AdminSetup() {
  const { t } = useTranslationContent()
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
    secret: '',
    role: 'admin' as 'admin' | 'moderator' | 'editor'
  })
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null)
  const [showPasswords, setShowPasswords] = useState(false)
  const [method, setMethod] = useState<'create' | 'promote'>('create')

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setResult(null) // Clear previous results
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setResult(null)

    try {
      let result

      if (method === 'create') {
        // Validate passwords match for new user creation
        if (formData.password !== formData.confirmPassword) {
          setResult({
            success: false,
            message: 'Passwords do not match'
          })
          setLoading(false)
          return
        }

        result = await createSecureAdminUser({
          email: formData.email,
          password: formData.password,
          name: formData.name,
          secret: formData.secret,
          role: formData.role
        })
      } else {
        // Promote existing user
        result = await promoteUserToAdmin(
          formData.email,
          formData.secret,
          formData.role
        )
      }

      setResult(result)

      // Clear form on success
      if (result.success) {
        setFormData({
          email: '',
          password: '',
          confirmPassword: '',
          name: '',
          secret: '',
          role: 'admin'
        })
      }
    } catch (error) {
      setResult({
        success: false,
        message: 'Unexpected error occurred'
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-red-600 rounded-full mb-4">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            🔐 Admin Setup
          </h1>
          <p className="text-blue-200">
            Create secure admin users for Ktabek
          </p>
          <div className="mt-4 p-3 bg-red-900/50 border border-red-500/50 rounded-lg">
            <p className="text-red-200 text-sm">
              ⚠️ <strong>Security Warning:</strong> This page should be removed in production!
            </p>
          </div>
        </div>

        {/* Method Selection */}
        <div className="mb-6">
          <div className="flex space-x-1 bg-white/10 rounded-lg p-1">
            <button
              type="button"
              onClick={() => setMethod('create')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                method === 'create'
                  ? 'bg-red-600 text-white shadow-sm'
                  : 'text-blue-200 hover:text-white'
              }`}
            >
              🆕 Create New Admin
            </button>
            <button
              type="button"
              onClick={() => setMethod('promote')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                method === 'promote'
                  ? 'bg-red-600 text-white shadow-sm'
                  : 'text-blue-200 hover:text-white'
              }`}
            >
              ⬆️ Promote Existing User
            </button>
          </div>
          <p className="text-blue-300 text-sm mt-2">
            {method === 'create'
              ? 'Create a brand new admin user account'
              : 'Promote an existing registered user to admin'
            }
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Admin Secret */}
          <div>
            <label htmlFor="secret" className="block text-sm font-medium text-blue-200 mb-2">
              🔑 Admin Creation Secret *
            </label>
            <input
              id="secret"
              name="secret"
              type="password"
              value={formData.secret}
              onChange={handleInputChange}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
              placeholder="Enter admin creation secret"
              required
            />
          </div>

          {/* Name - Only for new user creation */}
          {method === 'create' && (
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-blue-200 mb-2">
                👤 Full Name *
              </label>
              <input
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                placeholder="Enter admin full name"
                required
              />
            </div>
          )}

          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-blue-200 mb-2">
              📧 Email Address *
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleInputChange}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
              placeholder="Enter admin email"
              required
            />
          </div>

          {/* Role */}
          <div>
            <label htmlFor="role" className="block text-sm font-medium text-blue-200 mb-2">
              🎭 Admin Role *
            </label>
            <select
              id="role"
              name="role"
              value={formData.role}
              onChange={handleInputChange}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
              required
            >
              <option value="admin" className="bg-slate-800">Admin (Full Access)</option>
              <option value="moderator" className="bg-slate-800">Moderator (Limited Access)</option>
              <option value="editor" className="bg-slate-800">Editor (Content Only)</option>
            </select>
          </div>

          {/* Password - Only for new user creation */}
          {method === 'create' && (
            <>
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-blue-200 mb-2">
                  🔐 Password *
                </label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPasswords ? 'text' : 'password'}
                    value={formData.password}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent pr-12"
                    placeholder="Enter secure password (min 8 chars)"
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswords(!showPasswords)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/50 hover:text-white"
                  >
                    {showPasswords ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-blue-200 mb-2">
                  🔐 Confirm Password *
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showPasswords ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="Confirm password"
                  required
                />
              </div>
            </>
          )}

          {/* Result Message */}
          {result && (
            <div className={`p-4 rounded-lg ${
              result.success 
                ? 'bg-green-900/50 border border-green-500/50 text-green-200' 
                : 'bg-red-900/50 border border-red-500/50 text-red-200'
            }`}>
              <p className="text-sm">
                {result.success ? '✅' : '❌'} {result.message}
              </p>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg font-bold hover:from-red-700 hover:to-red-800 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {method === 'create' ? 'Creating Admin...' : 'Promoting User...'}
              </span>
            ) : (
              method === 'create' ? '🔐 Create Admin User' : '⬆️ Promote to Admin'
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-8 text-center">
          <a
            href="/admin/login"
            className="text-blue-200 hover:text-white text-sm transition-colors"
          >
            ← Back to Admin Login
          </a>
        </div>

        {/* Instructions */}
        <div className="mt-6 p-4 bg-blue-900/30 border border-blue-500/30 rounded-lg">
          <h3 className="text-blue-200 font-medium mb-2">📋 Instructions:</h3>
          <ul className="text-blue-300 text-sm space-y-1">
            <li>• Use the secret key: <code className="bg-blue-800/50 px-1 rounded">ktabek-admin-secret-2025</code></li>
            {method === 'create' ? (
              <>
                <li>• Password must be at least 8 characters</li>
                <li>• New admin account will be created</li>
              </>
            ) : (
              <>
                <li>• User must already be registered at /login</li>
                <li>• Existing user will be promoted to admin</li>
              </>
            )}
            <li>• Admin users can access all admin features</li>
            <li>• Remove this page in production!</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
