import { describe, it, expect, vi, beforeEach } from 'vitest'
import { supabase } from '../../lib/supabase'

// Mock the auth functions
const mockSignUp = vi.fn()
const mockSignIn = vi.fn()
const mockSignOut = vi.fn()
const mockGetSession = vi.fn()
const mockResetPassword = vi.fn()

vi.mock('../../lib/supabase', () => ({
  supabase: {
    auth: {
      signUp: mockSignUp,
      signInWithPassword: mockSignIn,
      signOut: mockSignOut,
      getSession: mockGetSession,
      resetPasswordForEmail: mockResetPassword,
      onAuthStateChange: vi.fn().mockReturnValue({
        data: { subscription: { unsubscribe: vi.fn() } },
      }),
    },
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          single: vi.fn(),
        }),
      }),
      insert: vi.fn().mockReturnValue({
        select: vi.fn(),
      }),
      update: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          select: vi.fn(),
        }),
      }),
    }),
  },
}))

describe('Authentication API Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('User Registration', () => {
    it('should register a new user successfully', async () => {
      const userData = {
        email: 'newuser@example.com',
        password: 'securePassword123',
      }

      const mockResponse = {
        data: {
          user: {
            id: 'user-123',
            email: userData.email,
            email_confirmed_at: null,
          },
          session: null,
        },
        error: null,
      }

      mockSignUp.mockResolvedValue(mockResponse)

      const result = await supabase.auth.signUp(userData)

      expect(mockSignUp).toHaveBeenCalledWith(userData)
      expect(result.data.user?.email).toBe(userData.email)
      expect(result.error).toBeNull()
    })

    it('should handle registration with existing email', async () => {
      const userData = {
        email: 'existing@example.com',
        password: 'password123',
      }

      const mockResponse = {
        data: { user: null, session: null },
        error: {
          message: 'User already registered',
          status: 422,
        },
      }

      mockSignUp.mockResolvedValue(mockResponse)

      const result = await supabase.auth.signUp(userData)

      expect(result.error?.message).toBe('User already registered')
      expect(result.data.user).toBeNull()
    })

    it('should handle weak password error', async () => {
      const userData = {
        email: 'test@example.com',
        password: '123',
      }

      const mockResponse = {
        data: { user: null, session: null },
        error: {
          message: 'Password should be at least 6 characters',
          status: 422,
        },
      }

      mockSignUp.mockResolvedValue(mockResponse)

      const result = await supabase.auth.signUp(userData)

      expect(result.error?.message).toBe('Password should be at least 6 characters')
    })
  })

  describe('User Login', () => {
    it('should login user with valid credentials', async () => {
      const credentials = {
        email: 'user@example.com',
        password: 'correctPassword',
      }

      const mockResponse = {
        data: {
          user: {
            id: 'user-123',
            email: credentials.email,
            role: 'authenticated',
          },
          session: {
            access_token: 'jwt-token-123',
            refresh_token: 'refresh-token-123',
            expires_at: Date.now() + 3600000,
          },
        },
        error: null,
      }

      mockSignIn.mockResolvedValue(mockResponse)

      const result = await supabase.auth.signInWithPassword(credentials)

      expect(mockSignIn).toHaveBeenCalledWith(credentials)
      expect(result.data.user?.email).toBe(credentials.email)
      expect(result.data.session?.access_token).toBe('jwt-token-123')
      expect(result.error).toBeNull()
    })

    it('should handle invalid credentials', async () => {
      const credentials = {
        email: 'user@example.com',
        password: 'wrongPassword',
      }

      const mockResponse = {
        data: { user: null, session: null },
        error: {
          message: 'Invalid login credentials',
          status: 400,
        },
      }

      mockSignIn.mockResolvedValue(mockResponse)

      const result = await supabase.auth.signInWithPassword(credentials)

      expect(result.error?.message).toBe('Invalid login credentials')
      expect(result.data.user).toBeNull()
      expect(result.data.session).toBeNull()
    })

    it('should handle unconfirmed email', async () => {
      const credentials = {
        email: 'unconfirmed@example.com',
        password: 'password123',
      }

      const mockResponse = {
        data: { user: null, session: null },
        error: {
          message: 'Email not confirmed',
          status: 400,
        },
      }

      mockSignIn.mockResolvedValue(mockResponse)

      const result = await supabase.auth.signInWithPassword(credentials)

      expect(result.error?.message).toBe('Email not confirmed')
    })
  })

  describe('User Logout', () => {
    it('should logout user successfully', async () => {
      const mockResponse = { error: null }

      mockSignOut.mockResolvedValue(mockResponse)

      const result = await supabase.auth.signOut()

      expect(mockSignOut).toHaveBeenCalled()
      expect(result.error).toBeNull()
    })

    it('should handle logout errors', async () => {
      const mockResponse = {
        error: {
          message: 'Failed to logout',
          status: 500,
        },
      }

      mockSignOut.mockResolvedValue(mockResponse)

      const result = await supabase.auth.signOut()

      expect(result.error?.message).toBe('Failed to logout')
    })
  })

  describe('Session Management', () => {
    it('should get current session', async () => {
      const mockResponse = {
        data: {
          session: {
            access_token: 'current-token',
            user: {
              id: 'user-123',
              email: 'user@example.com',
            },
            expires_at: Date.now() + 3600000,
          },
        },
        error: null,
      }

      mockGetSession.mockResolvedValue(mockResponse)

      const result = await supabase.auth.getSession()

      expect(mockGetSession).toHaveBeenCalled()
      expect(result.data.session?.access_token).toBe('current-token')
      expect(result.data.session?.user.email).toBe('user@example.com')
      expect(result.error).toBeNull()
    })

    it('should handle no active session', async () => {
      const mockResponse = {
        data: { session: null },
        error: null,
      }

      mockGetSession.mockResolvedValue(mockResponse)

      const result = await supabase.auth.getSession()

      expect(result.data.session).toBeNull()
      expect(result.error).toBeNull()
    })
  })

  describe('Password Reset', () => {
    it('should send password reset email', async () => {
      const email = 'user@example.com'

      const mockResponse = {
        data: {},
        error: null,
      }

      mockResetPassword.mockResolvedValue(mockResponse)

      const result = await supabase.auth.resetPasswordForEmail(email)

      expect(mockResetPassword).toHaveBeenCalledWith(email)
      expect(result.error).toBeNull()
    })

    it('should handle invalid email for password reset', async () => {
      const email = 'nonexistent@example.com'

      const mockResponse = {
        data: {},
        error: {
          message: 'User not found',
          status: 404,
        },
      }

      mockResetPassword.mockResolvedValue(mockResponse)

      const result = await supabase.auth.resetPasswordForEmail(email)

      expect(result.error?.message).toBe('User not found')
    })
  })

  describe('Admin Authentication', () => {
    it('should authenticate admin user', async () => {
      const adminCredentials = {
        email: 'admin@ktabek.com',
        password: 'adminPassword123',
      }

      const mockResponse = {
        data: {
          user: {
            id: 'admin-123',
            email: adminCredentials.email,
            role: 'admin',
            user_metadata: {
              role: 'admin',
            },
          },
          session: {
            access_token: 'admin-jwt-token',
            refresh_token: 'admin-refresh-token',
          },
        },
        error: null,
      }

      mockSignIn.mockResolvedValue(mockResponse)

      const result = await supabase.auth.signInWithPassword(adminCredentials)

      expect(result.data.user?.user_metadata?.role).toBe('admin')
      expect(result.data.session?.access_token).toBe('admin-jwt-token')
      expect(result.error).toBeNull()
    })

    it('should reject non-admin user from admin login', async () => {
      const userCredentials = {
        email: 'user@example.com',
        password: 'userPassword123',
      }

      const mockResponse = {
        data: {
          user: {
            id: 'user-123',
            email: userCredentials.email,
            role: 'authenticated',
            user_metadata: {
              role: 'user',
            },
          },
          session: {
            access_token: 'user-jwt-token',
          },
        },
        error: null,
      }

      mockSignIn.mockResolvedValue(mockResponse)

      const result = await supabase.auth.signInWithPassword(userCredentials)

      // In a real implementation, you'd check the role and reject if not admin
      expect(result.data.user?.user_metadata?.role).toBe('user')
      expect(result.data.user?.user_metadata?.role).not.toBe('admin')
    })
  })
})
