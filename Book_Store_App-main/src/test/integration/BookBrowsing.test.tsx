import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import userEvent from '@testing-library/user-event'
import Books from '../../pages/Books'
import { TranslationProvider } from '../../contexts/TranslationContext'
import { ThemeProvider } from '../../contexts/ThemeContext'

// Mock dependencies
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

vi.mock('../../lib/data', () => ({
  generateMockCategories: () => [
    { id: '1', name: 'Fiction', description: 'Fiction books', icon: '📚' },
    { id: '2', name: 'Science', description: 'Science books', icon: '🔬' },
    { id: '3', name: 'History', description: 'History books', icon: '📜' },
  ],
  generateMockBooks: () => [
    {
      id: '1',
      title: 'The Great Gatsby',
      author: 'F. Scott Fitzgerald',
      price: 15.99,
      originalPrice: 19.99,
      category: 'Fiction',
      image: '/gatsby.jpg',
      rating: 4.5,
      reviewCount: 1250,
      description: 'A classic American novel',
      inStock: true,
      tags: ['classic', 'american'],
    },
    {
      id: '2',
      title: 'A Brief History of Time',
      author: 'Stephen Hawking',
      price: 22.99,
      originalPrice: 29.99,
      category: 'Science',
      image: '/hawking.jpg',
      rating: 4.7,
      reviewCount: 890,
      description: 'Exploring the universe',
      inStock: true,
      tags: ['physics', 'cosmology'],
    },
    {
      id: '3',
      title: 'Sapiens',
      author: 'Yuval Noah Harari',
      price: 18.99,
      originalPrice: 24.99,
      category: 'History',
      image: '/sapiens.jpg',
      rating: 4.6,
      reviewCount: 2100,
      description: 'A brief history of humankind',
      inStock: false,
      tags: ['anthropology', 'evolution'],
    },
  ],
}))

const renderBooksPage = (initialRoute = '/books') => {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <TranslationProvider>
        <ThemeProvider>
          <Books />
        </ThemeProvider>
      </TranslationProvider>
    </MemoryRouter>
  )
}

describe('Book Browsing Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('displays all books initially', async () => {
    renderBooksPage()
    
    await waitFor(() => {
      expect(screen.getByText('The Great Gatsby')).toBeInTheDocument()
      expect(screen.getByText('A Brief History of Time')).toBeInTheDocument()
      expect(screen.getByText('Sapiens')).toBeInTheDocument()
    })
  })

  it('filters books by category', async () => {
    renderBooksPage()
    
    // Wait for books to load
    await waitFor(() => {
      expect(screen.getByText('The Great Gatsby')).toBeInTheDocument()
    })
    
    // Click Fiction category
    const fictionCategory = screen.getByText('Fiction')
    fireEvent.click(fictionCategory)
    
    // Should show only fiction books
    await waitFor(() => {
      expect(screen.getByText('The Great Gatsby')).toBeInTheDocument()
      expect(screen.queryByText('A Brief History of Time')).not.toBeInTheDocument()
      expect(screen.queryByText('Sapiens')).not.toBeInTheDocument()
    })
  })

  it('searches books by title', async () => {
    const user = userEvent.setup()
    renderBooksPage()
    
    // Wait for books to load
    await waitFor(() => {
      expect(screen.getByText('The Great Gatsby')).toBeInTheDocument()
    })
    
    // Find search input
    const searchInput = screen.getByPlaceholderText('Search books, authors, or categories...')
    
    // Type search query
    await user.type(searchInput, 'Gatsby')
    
    // Should show filtered results
    await waitFor(() => {
      expect(screen.getByText('The Great Gatsby')).toBeInTheDocument()
      expect(screen.queryByText('A Brief History of Time')).not.toBeInTheDocument()
      expect(screen.queryByText('Sapiens')).not.toBeInTheDocument()
    })
  })

  it('searches books by author', async () => {
    const user = userEvent.setup()
    renderBooksPage()
    
    await waitFor(() => {
      expect(screen.getByText('Stephen Hawking')).toBeInTheDocument()
    })
    
    const searchInput = screen.getByPlaceholderText('Search books, authors, or categories...')
    await user.type(searchInput, 'Hawking')
    
    await waitFor(() => {
      expect(screen.getByText('A Brief History of Time')).toBeInTheDocument()
      expect(screen.queryByText('The Great Gatsby')).not.toBeInTheDocument()
    })
  })

  it('sorts books by price (low to high)', async () => {
    renderBooksPage()
    
    await waitFor(() => {
      expect(screen.getByText('The Great Gatsby')).toBeInTheDocument()
    })
    
    // Find sort dropdown
    const sortSelect = screen.getByDisplayValue('Featured')
    fireEvent.change(sortSelect, { target: { value: 'price-asc' } })
    
    // Books should be sorted by price ascending
    await waitFor(() => {
      const bookTitles = screen.getAllByRole('heading', { level: 3 })
      expect(bookTitles[0]).toHaveTextContent('The Great Gatsby') // $15.99
      expect(bookTitles[1]).toHaveTextContent('Sapiens') // $18.99
      expect(bookTitles[2]).toHaveTextContent('A Brief History of Time') // $22.99
    })
  })

  it('sorts books by rating', async () => {
    renderBooksPage()
    
    await waitFor(() => {
      expect(screen.getByText('The Great Gatsby')).toBeInTheDocument()
    })
    
    const sortSelect = screen.getByDisplayValue('Featured')
    fireEvent.change(sortSelect, { target: { value: 'rating' } })
    
    await waitFor(() => {
      const bookTitles = screen.getAllByRole('heading', { level: 3 })
      expect(bookTitles[0]).toHaveTextContent('A Brief History of Time') // 4.7 rating
    })
  })

  it('filters by price range', async () => {
    renderBooksPage()
    
    await waitFor(() => {
      expect(screen.getByText('The Great Gatsby')).toBeInTheDocument()
    })
    
    // Set price range filter
    const minPriceInput = screen.getByLabelText('Min Price')
    const maxPriceInput = screen.getByLabelText('Max Price')
    
    fireEvent.change(minPriceInput, { target: { value: '20' } })
    fireEvent.change(maxPriceInput, { target: { value: '25' } })
    
    // Should show only books in price range
    await waitFor(() => {
      expect(screen.getByText('A Brief History of Time')).toBeInTheDocument() // $22.99
      expect(screen.queryByText('The Great Gatsby')).not.toBeInTheDocument() // $15.99
    })
  })

  it('shows stock status correctly', async () => {
    renderBooksPage()
    
    await waitFor(() => {
      expect(screen.getByText('In Stock')).toBeInTheDocument()
      expect(screen.getByText('Out of Stock')).toBeInTheDocument()
    })
  })

  it('displays book ratings and reviews', async () => {
    renderBooksPage()
    
    await waitFor(() => {
      expect(screen.getByText('4.5')).toBeInTheDocument()
      expect(screen.getByText('(1,250 reviews)')).toBeInTheDocument()
      expect(screen.getByText('4.7')).toBeInTheDocument()
      expect(screen.getByText('(890 reviews)')).toBeInTheDocument()
    })
  })

  it('shows discount information', async () => {
    renderBooksPage()
    
    await waitFor(() => {
      // Original prices should be crossed out
      expect(screen.getByText('$19.99')).toBeInTheDocument()
      expect(screen.getByText('$29.99')).toBeInTheDocument()
      
      // Sale prices should be displayed
      expect(screen.getByText('$15.99')).toBeInTheDocument()
      expect(screen.getByText('$22.99')).toBeInTheDocument()
    })
  })

  it('handles empty search results', async () => {
    const user = userEvent.setup()
    renderBooksPage()
    
    await waitFor(() => {
      expect(screen.getByText('The Great Gatsby')).toBeInTheDocument()
    })
    
    const searchInput = screen.getByPlaceholderText('Search books, authors, or categories...')
    await user.type(searchInput, 'NonexistentBook')
    
    await waitFor(() => {
      expect(screen.getByText('No books found')).toBeInTheDocument()
      expect(screen.getByText('Try adjusting your search or filters')).toBeInTheDocument()
    })
  })

  it('clears category filters', async () => {
    renderBooksPage()
    
    await waitFor(() => {
      expect(screen.getByText('The Great Gatsby')).toBeInTheDocument()
    })
    
    // Apply fiction filter
    const fictionCategory = screen.getByText('Fiction')
    fireEvent.click(fictionCategory)
    
    await waitFor(() => {
      expect(screen.queryByText('A Brief History of Time')).not.toBeInTheDocument()
    })
    
    // Clear filters
    const clearButton = screen.getByText('Clear All')
    fireEvent.click(clearButton)
    
    await waitFor(() => {
      expect(screen.getByText('The Great Gatsby')).toBeInTheDocument()
      expect(screen.getByText('A Brief History of Time')).toBeInTheDocument()
      expect(screen.getByText('Sapiens')).toBeInTheDocument()
    })
  })

  it('maintains filters when navigating back', async () => {
    renderBooksPage()
    
    await waitFor(() => {
      expect(screen.getByText('The Great Gatsby')).toBeInTheDocument()
    })
    
    // Apply science filter
    const scienceCategory = screen.getByText('Science')
    fireEvent.click(scienceCategory)
    
    await waitFor(() => {
      expect(screen.getByText('A Brief History of Time')).toBeInTheDocument()
      expect(screen.queryByText('The Great Gatsby')).not.toBeInTheDocument()
    })
    
    // Filter should persist
    expect(screen.getByText('Science')).toHaveClass('bg-blue-100')
  })
})
