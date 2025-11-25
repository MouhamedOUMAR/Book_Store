// ========================================
// 🔐 USER LOGIN PAGE
// ========================================

import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useTranslationContent } from '../hooks/useTranslationContent'

export default function Login() {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  
  const navigate = useNavigate()
  const { signIn, signUp, user, loading } = useAuth()
  const { t } = useTranslationContent()

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate('/')
    }
  }, [user, navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    if (!email || !password) {
      setError(t('auth.validation.required', 'Please fill in all required fields'))
      return
    }

    if (!isLogin) {
      if (!name) {
        setError(t('auth.validation.nameRequired', 'Name is required'))
        return
      }
      if (password !== confirmPassword) {
        setError(t('auth.validation.passwordMismatch', 'Passwords do not match'))
        return
      }
      if (password.length < 6) {
        setError(t('auth.validation.passwordLength', 'Password must be at least 6 characters'))
        return
      }
    }

    try {
      if (isLogin) {
        const result = await signIn(email, password)
        if (result.success) {
          navigate('/')
        } else {
          setError(result.error || t('auth.error.loginFailed', 'Login failed'))
        }
      } else {
        const result = await signUp(email, password, { name })
        if (result.success) {
          setSuccess(t('auth.success.signupSuccess', 'Account created successfully! Please check your email to verify your account.'))
          setIsLogin(true)
          setEmail('')
          setPassword('')
          setConfirmPassword('')
          setName('')
        } else {
          setError(result.error || t('auth.error.signupFailed', 'Sign up failed'))
        }
      }
    } catch (err) {
      setError(t('auth.error.unexpected', 'An unexpected error occurred'))
    }
  }

  return (
    <div className="min-h-screen pt-16 flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <div className="w-full max-w-md mx-auto p-8 bg-white rounded-2xl shadow-xl">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold mb-2 text-slate-900">
            {isLogin ? t('auth.login.title', 'Welcome Back') : t('auth.signup.title', 'Create Account')}
          </h1>
          <p className="text-slate-600">
            {isLogin 
              ? t('auth.login.subtitle', 'Sign in to your account') 
              : t('auth.signup.subtitle', 'Join our book community')
            }
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {!isLogin && (
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-2">
                {t('auth.field.name', 'Full Name')}
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 bg-white"
                placeholder={t('auth.placeholder.name', 'Enter your full name')}
                disabled={loading}
              />
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
              {t('auth.field.email', 'Email Address')}
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 bg-white"
              placeholder={t('auth.placeholder.email', 'Enter your email')}
              disabled={loading}
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-2">
              {t('auth.field.password', 'Password')}
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-12 text-slate-900 bg-white"
                placeholder={t('auth.placeholder.password', 'Enter your password')}
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
              >
                {showPassword ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {!isLogin && (
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-700 mb-2">
                {t('auth.field.confirmPassword', 'Confirm Password')}
              </label>
              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 bg-white"
                placeholder={t('auth.placeholder.confirmPassword', 'Confirm your password')}
                disabled={loading}
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {isLogin ? t('auth.loading.signingIn', 'Signing In...') : t('auth.loading.signingUp', 'Creating Account...')}
              </span>
            ) : (
              isLogin ? t('auth.button.signIn', 'Sign In') : t('auth.button.signUp', 'Create Account')
            )}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => {
              setIsLogin(!isLogin)
              setError(null)
              setSuccess(null)
              // Clear all form fields when switching modes
              setEmail('')
              setPassword('')
              setConfirmPassword('')
              setName('')
            }}
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            {isLogin 
              ? t('auth.switch.toSignup', "Don't have an account? Sign up") 
              : t('auth.switch.toLogin', 'Already have an account? Sign in')
            }
          </button>
        </div>

        {isLogin && (
          <div className="mt-4 text-center">
            <Link
              to="/reset-password"
              className="text-sm text-slate-600 hover:text-slate-800"
            >
              {t('auth.link.forgotPassword', 'Forgot your password?')}
            </Link>
          </div>
        )}

        <div className="mt-6 text-center">
          <Link
            to="/admin/login"
            className="text-sm text-slate-600 hover:text-slate-800"
          >
            {t('auth.link.adminLogin', 'Admin Login')}
          </Link>
        </div>
      </div>
    </div>
  )
}
