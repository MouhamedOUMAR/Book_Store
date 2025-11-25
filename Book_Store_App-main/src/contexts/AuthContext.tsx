// ========================================
// 🔐 AUTHENTICATION CONTEXT
// ========================================

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { User, Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { logger } from '../lib/logger'

// ========================================
// 🎯 TYPES & INTERFACES
// ========================================

interface AuthUser extends User {
  role?: 'user' | 'admin'
  profile?: {
    name?: string
    phone?: string
    avatar_url?: string
    preferences?: Record<string, any>
  }
}

interface AuthContextType {
  user: AuthUser | null
  session: Session | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  signUp: (email: string, password: string, metadata?: Record<string, any>) => Promise<{ success: boolean; error?: string }>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>
  updateProfile: (updates: Partial<AuthUser['profile']>) => Promise<{ success: boolean; error?: string }>
  isAdmin: boolean
}

interface AuthProviderProps {
  children: ReactNode
}

// ========================================
// 🚀 CONTEXT CREATION
// ========================================

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// ========================================
// 🔧 CONTEXT PROVIDER
// ========================================

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  // ========================================
  // 🎯 AUTHENTICATION METHODS
  // ========================================

  const signIn = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {

      setLoading(true)

      // Set a timeout to prevent infinite loading
      const timeoutId = setTimeout(() => {
        console.log('⏰ Sign in timeout, stopping loading')
        setLoading(false)
      }, 15000) // 15 second timeout

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password: password.trim()
      })

      // Clear timeout since we got a response
      clearTimeout(timeoutId)

      if (error) {

        logger.error('Sign in error:', error)
        return { success: false, error: error.message }
      }

      if (data.user) {

        await loadUserProfile(data.user)
      }


      return { success: true }
    } catch (error) {

      logger.error('Sign in exception:', error)
      return { success: false, error: 'An unexpected error occurred' }
    } finally {
      setLoading(false)
    }
  }

  const signUp = async (email: string, password: string, metadata?: Record<string, any>): Promise<{ success: boolean; error?: string }> => {
    try {
      setLoading(true)
      
      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password: password.trim(),
        options: {
          data: metadata || {}
        }
      })

      if (error) {
        logger.error('Sign up error:', error)
        return { success: false, error: error.message }
      }

      return { success: true }
    } catch (error) {
      logger.error('Sign up exception:', error)
      return { success: false, error: 'An unexpected error occurred' }
    } finally {
      setLoading(false)
    }
  }

  const signOut = async (): Promise<void> => {
    try {

      setLoading(true)

      // Set a timeout to prevent infinite loading
      const timeoutId = setTimeout(() => {

        setUser(null)
        setSession(null)
        setLoading(false)
        localStorage.removeItem('adminSession')
      }, 5000) // 5 second timeout

      const { error } = await supabase.auth.signOut()

      // Clear the timeout since we completed successfully
      clearTimeout(timeoutId)

      if (error) {

        logger.error('Sign out error:', error)
      }

      // Clear local state immediately
      setUser(null)
      setSession(null)

      // Clear any cached admin session
      localStorage.removeItem('adminSession')


      logger.info('User signed out successfully')
    } catch (error) {

      logger.error('Sign out exception:', error)

      // Force clear state even on error
      setUser(null)
      setSession(null)
      localStorage.removeItem('adminSession')
    } finally {
      setLoading(false)
    }
  }

  const resetPassword = async (email: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
        redirectTo: `${window.location.origin}/reset-password`
      })

      if (error) {
        logger.error('Reset password error:', error)
        return { success: false, error: error.message }
      }

      return { success: true }
    } catch (error) {
      logger.error('Reset password exception:', error)
      return { success: false, error: 'An unexpected error occurred' }
    }
  }

  const updateProfile = async (updates: Partial<AuthUser['profile']>): Promise<{ success: boolean; error?: string }> => {
    try {
      if (!user) {
        return { success: false, error: 'No user logged in' }
      }

      // Update user profile in your users table
      const { error: profileError } = await supabase
        .from('users')
        .update({
          name: updates.name,
          phone: updates.phone,
          avatar_url: updates.avatar_url,
          preferences: updates.preferences
        })
        .eq('auth_user_id', user.id)

      if (profileError) {
        logger.error('Update profile error:', profileError)
        return { success: false, error: profileError.message }
      }

      // Also update user metadata in Supabase Auth for consistency
      await supabase.auth.updateUser({
        data: updates
      })

      // Update local user state
      setUser(prev => prev ? {
        ...prev,
        profile: { ...prev.profile, ...updates }
      } : null)

      return { success: true }
    } catch (error) {
      logger.error('Update profile exception:', error)
      return { success: false, error: 'An unexpected error occurred' }
    }
  }

  // ========================================
  // 🔍 HELPER METHODS
  // ========================================

  const loadUserProfile = async (authUser: User) => {
    try {


      // Add timeout for profile loading
      const profilePromise = supabase
        .from('users')
        .select(`
          id,
          email,
          name,
          phone,
          avatar_url,
          role,
          preferences
        `)
        .eq('auth_user_id', authUser.id)
        .single()

      // Race between profile loading and timeout
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Profile loading timeout')), 10000)
      })

      const { data: userProfile, error: profileError } = await Promise.race([
        profilePromise,
        timeoutPromise
      ]) as any

      if (profileError) {

        logger.warn('User profile not found, creating basic profile:', profileError)

        // User might not have a profile yet, create basic one
        const enhancedUser: AuthUser = {
          ...authUser,
          role: 'user',
          profile: {
            name: authUser.user_metadata?.name || authUser.user_metadata?.full_name || authUser.email?.split('@')[0],
            phone: authUser.user_metadata?.phone,
            avatar_url: authUser.user_metadata?.avatar_url,
            preferences: authUser.user_metadata?.preferences || {}
          }
        }

        setUser(enhancedUser)
        return
      }



      // Check if user is admin - first check role field, then check admin_users table
      let isAdminUser = userProfile.role === 'admin'


      // If not admin by role, check admin_users table
      if (!isAdminUser) {

        try {
          const { data: adminData, error: adminError } = await supabase
            .from('admin_users')
            .select('is_active')
            .eq('user_id', userProfile.id)
            .eq('is_active', true)
            .single()

          if (adminError) {

            // If RLS blocks the query, fall back to role check only
            isAdminUser = userProfile.role === 'admin'
          } else {

            isAdminUser = !!adminData
          }
        } catch (error) {

          // Fall back to role-based check
          isAdminUser = userProfile.role === 'admin'
        }
      }



      const enhancedUser: AuthUser = {
        ...authUser,
        role: isAdminUser ? 'admin' : 'user',
        profile: {
          name: userProfile.name,
          phone: userProfile.phone,
          avatar_url: userProfile.avatar_url,
          preferences: userProfile.preferences || {}
        }
      }


      setUser(enhancedUser)
      logger.info(`User profile loaded: ${authUser.email} (${enhancedUser.role})`)
    } catch (error) {
      logger.error('Error loading user profile:', error)
      // Fallback to basic user
      const enhancedUser: AuthUser = {
        ...authUser,
        role: 'user',
        profile: {
          name: authUser.user_metadata?.name || authUser.user_metadata?.full_name || authUser.email?.split('@')[0],
          phone: authUser.user_metadata?.phone,
          avatar_url: authUser.user_metadata?.avatar_url,
          preferences: authUser.user_metadata?.preferences || {}
        }
      }
      setUser(enhancedUser)
    }
  }

  // ========================================
  // 🎣 EFFECTS
  // ========================================

  useEffect(() => {
    // Get initial session
    const getInitialSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession()
        
        if (error) {
          logger.error('Error getting initial session:', error)
        } else if (session) {
          setSession(session)
          await loadUserProfile(session.user)
        }
      } catch (error) {
        logger.error('Exception getting initial session:', error)
      } finally {
        setLoading(false)
      }
    }

    getInitialSession()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        logger.info(`Auth state changed: ${event}`)
        
        setSession(session)
        
        if (session?.user) {
          await loadUserProfile(session.user)
        } else {
          setUser(null)
        }
        
        setLoading(false)
      }
    )

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  // ========================================
  // 🎯 COMPUTED VALUES
  // ========================================

  const isAdmin = user?.role === 'admin'

  // ========================================
  // 🎯 CONTEXT VALUE
  // ========================================

  const contextValue: AuthContextType = {
    user,
    session,
    loading,
    signIn,
    signUp,
    signOut,
    resetPassword,
    updateProfile,
    isAdmin
  }

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  )
}

// ========================================
// 🎣 CONTEXT HOOK
// ========================================

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext)
  
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  
  return context
}

export default AuthContext
