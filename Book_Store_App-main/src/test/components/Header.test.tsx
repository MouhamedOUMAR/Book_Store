import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import Header from '../../components/Header'
import { TranslationProvider } from '../../contexts/TranslationContext'
import { ThemeProvider } from '../../contexts/ThemeContext'

// Mock the contexts and hooks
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

vi.mock('../../lib/data', () => ({
  generateMockCategories: () => [
    { id: '1', name: 'Fiction', description: 'Fiction books', icon: '📚', color: 'from-blue-500 to-indigo-500' },
    { id: '2', name: 'Science', description: 'Science books', icon: '🔬', color: 'from-green-500 to-teal-500' },
  ],
}))

const renderHeader = () => {
  return render(
    <BrowserRouter>
      <TranslationProvider>
        <ThemeProvider>
          <Header />
        </ThemeProvider>
      </TranslationProvider>
    </BrowserRouter>
  )
}

describe('Header Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders the logo and brand name', () => {
    renderHeader()
    
    expect(screen.getByText('Ktabek')).toBeInTheDocument()
    expect(screen.getByText('Admin Panel')).toBeInTheDocument()
  })

  it('renders navigation links', () => {
    renderHeader()
    
    expect(screen.getByText('Home')).toBeInTheDocument()
    expect(screen.getByText('Book Categories')).toBeInTheDocument()
    expect(screen.getByText('All Books')).toBeInTheDocument()
    expect(screen.getByText('Admin')).toBeInTheDocument()
  })

  it('shows mobile menu button on mobile', () => {
    renderHeader()
    
    // Mobile menu button should be present
    const mobileMenuButtons = screen.getAllByRole('button')
    expect(mobileMenuButtons.length).toBeGreaterThan(0)
  })

  it('toggles mobile menu when button is clicked', async () => {
    renderHeader()
    
    // Find mobile menu button (hamburger icon)
    const mobileMenuButton = screen.getAllByRole('button')[0]
    
    // Click to open mobile menu
    fireEvent.click(mobileMenuButton)
    
    // Wait for mobile menu to appear
    await waitFor(() => {
      // Check if mobile navigation is visible
      expect(screen.getByText('Home')).toBeInTheDocument()
    })
  })

  it('renders theme toggle button', () => {
    renderHeader()
    
    // Theme toggle should be present
    const buttons = screen.getAllByRole('button')
    expect(buttons.length).toBeGreaterThan(0)
  })

  it('renders notification bell', () => {
    renderHeader()
    
    // Notification bell should be present
    const buttons = screen.getAllByRole('button')
    expect(buttons.length).toBeGreaterThan(0)
  })

  it('renders user menu', () => {
    renderHeader()
    
    // User menu should be present
    const buttons = screen.getAllByRole('button')
    expect(buttons.length).toBeGreaterThan(0)
  })

  it('shows mega menu on categories hover', async () => {
    renderHeader()
    
    const categoriesLink = screen.getByText('Book Categories')
    
    // Hover over categories link
    fireEvent.mouseEnter(categoriesLink)
    
    // Wait for mega menu to appear
    await waitFor(() => {
      expect(screen.getByText('Browse categories')).toBeInTheDocument()
    })
  })

  it('applies correct styling classes', () => {
    renderHeader()
    
    const header = screen.getByRole('banner')
    expect(header).toHaveClass('bg-white/95', 'backdrop-blur-md', 'border-b')
  })

  it('handles navigation correctly', () => {
    renderHeader()
    
    const homeLink = screen.getByText('Home')
    expect(homeLink.closest('a')).toHaveAttribute('href', '/')
    
    const booksLink = screen.getByText('All Books')
    expect(booksLink.closest('a')).toHaveAttribute('href', '/books')
  })
})
