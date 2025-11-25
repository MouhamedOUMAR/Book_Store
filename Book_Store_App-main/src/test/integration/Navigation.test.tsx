import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter, MemoryRouter } from 'react-router-dom'
import App from '../../App'
import { TranslationProvider } from '../../contexts/TranslationContext'
import { ThemeProvider } from '../../contexts/ThemeContext'
import { AuthProvider } from '../../contexts/AuthContext'

// Mock external dependencies
vi.mock('../../lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
      onAuthStateChange: vi.fn().mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } }),
    },
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({ data: null, error: null }),
        }),
      }),
    }),
  },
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
  useTheme: () => ({
    theme: 'light',
    toggleTheme: vi.fn(),
  }),
}))

vi.mock('../../contexts/AuthContext', () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  useAuth: () => ({
    user: null,
    signIn: vi.fn(),
    signOut: vi.fn(),
    signUp: vi.fn(),
    loading: false,
  }),
}))

vi.mock('../../lib/data', () => ({
  generateMockCategories: () => [
    { id: '1', name: 'Fiction', description: 'Fiction books', icon: '📚', color: 'from-blue-500 to-indigo-500' },
    { id: '2', name: 'Science', description: 'Science books', icon: '🔬', color: 'from-green-500 to-teal-500' },
  ],
  generateMockBooks: () => [
    {
      id: '1',
      title: 'Test Book 1',
      author: 'Test Author 1',
      price: 29.99,
      category: 'Fiction',
      image: '/test1.jpg',
      rating: 4.5,
      reviewCount: 100,
    },
    {
      id: '2',
      title: 'Test Book 2',
      author: 'Test Author 2',
      price: 39.99,
      category: 'Science',
      image: '/test2.jpg',
      rating: 4.2,
      reviewCount: 85,
    },
  ],
}))

const renderApp = (initialRoute = '/') => {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <AuthProvider>
        <TranslationProvider>
          <ThemeProvider>
            <App />
          </ThemeProvider>
        </TranslationProvider>
      </AuthProvider>
    </MemoryRouter>
  )
}

describe('Navigation Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('navigates from home to books page', async () => {
    renderApp('/')
    
    // Should be on home page
    expect(screen.getByText('Welcome to Ktabek')).toBeInTheDocument()
    
    // Click on "All Books" navigation link
    const booksLink = screen.getByText('All Books')
    fireEvent.click(booksLink)
    
    // Should navigate to books page
    await waitFor(() => {
      expect(screen.getByText('All Books')).toBeInTheDocument()
      expect(screen.getByText('Discover Your Next Great Read')).toBeInTheDocument()
    })
  })

  it('navigates from home to categories page', async () => {
    renderApp('/')
    
    // Click on "Book Categories" navigation link
    const categoriesLink = screen.getByText('Book Categories')
    fireEvent.click(categoriesLink)
    
    // Should navigate to categories page
    await waitFor(() => {
      expect(screen.getByText('Browse by Category')).toBeInTheDocument()
    })
  })

  it('shows mega menu on categories hover', async () => {
    renderApp('/')
    
    const categoriesLink = screen.getByText('Book Categories')
    
    // Hover over categories link
    fireEvent.mouseEnter(categoriesLink)
    
    // Mega menu should appear
    await waitFor(() => {
      expect(screen.getByText('Browse categories')).toBeInTheDocument()
      expect(screen.getByText('Fiction')).toBeInTheDocument()
      expect(screen.getByText('Science')).toBeInTheDocument()
    })
  })

  it('navigates to book detail from book card', async () => {
    renderApp('/books')
    
    // Wait for books to load
    await waitFor(() => {
      expect(screen.getByText('Test Book 1')).toBeInTheDocument()
    })
    
    // Click on a book card
    const bookCard = screen.getByText('Test Book 1').closest('a')
    expect(bookCard).toHaveAttribute('href', '/books/1')
  })

  it('filters books by category', async () => {
    renderApp('/books')
    
    // Wait for books to load
    await waitFor(() => {
      expect(screen.getByText('Test Book 1')).toBeInTheDocument()
      expect(screen.getByText('Test Book 2')).toBeInTheDocument()
    })
    
    // Click on Fiction category filter
    const fictionFilter = screen.getByText('Fiction')
    fireEvent.click(fictionFilter)
    
    // Should show only fiction books
    await waitFor(() => {
      expect(screen.getByText('Test Book 1')).toBeInTheDocument()
      // Science book should be filtered out
      expect(screen.queryByText('Test Book 2')).not.toBeInTheDocument()
    })
  })

  it('searches for books', async () => {
    renderApp('/books')
    
    // Find search input
    const searchInput = screen.getByPlaceholderText('Search books...')
    
    // Type search query
    fireEvent.change(searchInput, { target: { value: 'Test Book 1' } })
    
    // Should show filtered results
    await waitFor(() => {
      expect(screen.getByText('Test Book 1')).toBeInTheDocument()
      expect(screen.queryByText('Test Book 2')).not.toBeInTheDocument()
    })
  })

  it('toggles theme', async () => {
    const mockToggleTheme = vi.fn()
    vi.mocked(require('../../contexts/ThemeContext').useTheme).mockReturnValue({
      theme: 'light',
      toggleTheme: mockToggleTheme,
    })
    
    renderApp('/')
    
    // Find theme toggle button
    const themeToggle = screen.getByLabelText('Toggle theme')
    
    // Click theme toggle
    fireEvent.click(themeToggle)
    
    expect(mockToggleTheme).toHaveBeenCalled()
  })

  it('handles mobile navigation', async () => {
    renderApp('/')
    
    // Find mobile menu button
    const mobileMenuButton = screen.getAllByRole('button')[0]
    
    // Click to open mobile menu
    fireEvent.click(mobileMenuButton)
    
    // Mobile navigation should be visible
    await waitFor(() => {
      expect(screen.getByText('Home')).toBeInTheDocument()
      expect(screen.getByText('All Books')).toBeInTheDocument()
    })
  })

  it('navigates to admin login', async () => {
    renderApp('/')
    
    // Click on Admin link
    const adminLink = screen.getByText('Admin')
    fireEvent.click(adminLink)
    
    // Should navigate to admin login
    await waitFor(() => {
      expect(screen.getByText('Admin Login')).toBeInTheDocument()
    })
  })

  it('handles 404 page', async () => {
    renderApp('/non-existent-page')
    
    // Should show 404 page
    await waitFor(() => {
      expect(screen.getByText('Page Not Found')).toBeInTheDocument()
    })
  })

  it('maintains navigation state across page changes', async () => {
    renderApp('/')
    
    // Navigate to books page
    const booksLink = screen.getByText('All Books')
    fireEvent.click(booksLink)
    
    await waitFor(() => {
      expect(screen.getByText('Discover Your Next Great Read')).toBeInTheDocument()
    })
    
    // Navigate back to home
    const homeLink = screen.getByText('Home')
    fireEvent.click(homeLink)
    
    await waitFor(() => {
      expect(screen.getByText('Welcome to Ktabek')).toBeInTheDocument()
    })
  })
})
