import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import AdminLayout from '../../components/AdminLayout'
import { AuthProvider } from '../../contexts/AuthContext'
import { TranslationProvider } from '../../contexts/TranslationContext'
import { ThemeProvider } from '../../contexts/ThemeContext'

// Mock the contexts and hooks
vi.mock('../../contexts/AuthContext', () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  useAuth: () => ({
    user: {
      id: '1',
      email: 'admin@test.com',
      profile: { name: 'Admin User' },
    },
    signOut: vi.fn(),
  }),
}))

vi.mock('../../contexts/TranslationContext', () => ({
  TranslationProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  useTranslation: () => ({
    currentLanguage: 'en',
    isRTL: false,
  }),
}))

vi.mock('../../hooks/useTranslationContent', () => ({
  useTranslationContent: () => ({
    t: (key: string, fallback: string) => fallback,
  }),
}))

vi.mock('../../contexts/ThemeContext', () => ({
  ThemeProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}))

const renderAdminLayout = (children = <div>Test Content</div>) => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        <TranslationProvider>
          <ThemeProvider>
            <AdminLayout>{children}</AdminLayout>
          </ThemeProvider>
        </TranslationProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

describe('AdminLayout Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Mock body classList
    document.body.classList.add = vi.fn()
    document.body.classList.remove = vi.fn()
  })

  it('renders admin layout with sidebar', () => {
    renderAdminLayout()
    
    expect(screen.getByText('Ktabek')).toBeInTheDocument()
    expect(screen.getByText('Admin Panel')).toBeInTheDocument()
  })

  it('displays navigation menu items', () => {
    renderAdminLayout()
    
    expect(screen.getByText('Dashboard')).toBeInTheDocument()
    expect(screen.getByText('Books')).toBeInTheDocument()
    expect(screen.getByText('Orders')).toBeInTheDocument()
    expect(screen.getByText('Customers')).toBeInTheDocument()
    expect(screen.getByText('Categories')).toBeInTheDocument()
    expect(screen.getByText('Analytics')).toBeInTheDocument()
    expect(screen.getByText('Settings')).toBeInTheDocument()
  })

  it('shows user information in header', () => {
    renderAdminLayout()
    
    expect(screen.getByText('admin@test.com')).toBeInTheDocument()
    expect(screen.getByText('A')).toBeInTheDocument() // User initial
  })

  it('toggles mobile sidebar when menu button is clicked', async () => {
    renderAdminLayout()
    
    // Find mobile menu button
    const mobileMenuButton = screen.getAllByRole('button')[0]
    
    // Click to open mobile sidebar
    fireEvent.click(mobileMenuButton)
    
    // Mobile sidebar should be visible
    await waitFor(() => {
      expect(screen.getByText('Dashboard')).toBeInTheDocument()
    })
  })

  it('opens user dropdown when profile is clicked', async () => {
    renderAdminLayout()
    
    // Find user profile button
    const userButton = screen.getByText('admin@test.com').closest('button')
    expect(userButton).toBeInTheDocument()
    
    // Click to open dropdown
    fireEvent.click(userButton!)
    
    // Dropdown should be visible
    await waitFor(() => {
      expect(screen.getByText('Profile')).toBeInTheDocument()
      expect(screen.getByText('Settings')).toBeInTheDocument()
      expect(screen.getByText('Sign Out')).toBeInTheDocument()
    })
  })

  it('handles logout when sign out is clicked', async () => {
    const mockSignOut = vi.fn()
    vi.mocked(require('../../contexts/AuthContext').useAuth).mockReturnValue({
      user: {
        id: '1',
        email: 'admin@test.com',
        profile: { name: 'Admin User' },
      },
      signOut: mockSignOut,
    })
    
    renderAdminLayout()
    
    // Open user dropdown
    const userButton = screen.getByText('admin@test.com').closest('button')
    fireEvent.click(userButton!)
    
    // Click sign out
    await waitFor(() => {
      const signOutButton = screen.getByText('Sign Out')
      fireEvent.click(signOutButton)
    })
    
    expect(mockSignOut).toHaveBeenCalled()
  })

  it('closes dropdown when clicking outside', async () => {
    renderAdminLayout()
    
    // Open user dropdown
    const userButton = screen.getByText('admin@test.com').closest('button')
    fireEvent.click(userButton!)
    
    // Dropdown should be visible
    await waitFor(() => {
      expect(screen.getByText('Profile')).toBeInTheDocument()
    })
    
    // Click outside
    fireEvent.mouseDown(document.body)
    
    // Dropdown should be closed
    await waitFor(() => {
      expect(screen.queryByText('Profile')).not.toBeInTheDocument()
    })
  })

  it('renders children content', () => {
    renderAdminLayout(<div>Custom Admin Content</div>)
    
    expect(screen.getByText('Custom Admin Content')).toBeInTheDocument()
  })

  it('shows notification badge', () => {
    renderAdminLayout()
    
    // Notification badge should be present
    expect(screen.getByText('1')).toBeInTheDocument()
  })

  it('applies admin-mode class to body', () => {
    renderAdminLayout()
    
    expect(document.body.classList.add).toHaveBeenCalledWith('admin-mode')
  })

  it('removes admin-mode class on unmount', () => {
    const { unmount } = renderAdminLayout()
    
    unmount()
    
    expect(document.body.classList.remove).toHaveBeenCalledWith('admin-mode')
  })

  it('shows loading state when user is not available', () => {
    vi.mocked(require('../../contexts/AuthContext').useAuth).mockReturnValue({
      user: null,
      signOut: vi.fn(),
    })
    
    renderAdminLayout()
    
    // Should show loading spinner
    expect(screen.getByRole('status', { hidden: true })).toBeInTheDocument()
  })

  it('highlights current page in navigation', () => {
    // Mock location to be on dashboard
    vi.mock('react-router-dom', async () => {
      const actual = await vi.importActual('react-router-dom')
      return {
        ...actual,
        useLocation: () => ({ pathname: '/admin/dashboard' }),
      }
    })
    
    renderAdminLayout()
    
    const dashboardLink = screen.getByText('Dashboard').closest('a')
    expect(dashboardLink).toHaveClass('bg-blue-50', 'text-blue-700')
  })
})
