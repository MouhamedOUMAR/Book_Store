import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import BookCard from '../../components/BookCard'
import { TranslationProvider } from '../../contexts/TranslationContext'

// Mock the contexts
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

const mockBook = {
  id: '1',
  title: 'Test Book',
  author: 'Test Author',
  price: 29.99,
  originalPrice: 39.99,
  rating: 4.5,
  reviewCount: 123,
  image: '/test-image.jpg',
  category: 'Fiction',
  description: 'A test book description',
  isbn: '1234567890',
  publishedDate: '2023-01-01',
  language: 'English',
  pages: 300,
  publisher: 'Test Publisher',
  inStock: true,
  stockCount: 10,
  tags: ['fiction', 'bestseller'],
  discount: 25,
}

const renderBookCard = (props = {}) => {
  return render(
    <BrowserRouter>
      <TranslationProvider>
        <BookCard book={mockBook} {...props} />
      </TranslationProvider>
    </BrowserRouter>
  )
}

describe('BookCard Component', () => {
  it('renders book information correctly', () => {
    renderBookCard()
    
    expect(screen.getByText('Test Book')).toBeInTheDocument()
    expect(screen.getByText('Test Author')).toBeInTheDocument()
    expect(screen.getByText('$29.99')).toBeInTheDocument()
    expect(screen.getByText('$39.99')).toBeInTheDocument()
  })

  it('displays book image with correct alt text', () => {
    renderBookCard()
    
    const image = screen.getByAltText('Test Book')
    expect(image).toBeInTheDocument()
    expect(image).toHaveAttribute('src', '/test-image.jpg')
  })

  it('shows rating and review count', () => {
    renderBookCard()
    
    expect(screen.getByText('4.5')).toBeInTheDocument()
    expect(screen.getByText('(123 reviews)')).toBeInTheDocument()
  })

  it('displays discount percentage', () => {
    renderBookCard()
    
    expect(screen.getByText('25% OFF')).toBeInTheDocument()
  })

  it('shows category information', () => {
    renderBookCard()
    
    expect(screen.getByText('Fiction')).toBeInTheDocument()
  })

  it('handles click events correctly', () => {
    const onClickMock = vi.fn()
    renderBookCard({ onClick: onClickMock })
    
    const bookCard = screen.getByRole('article')
    fireEvent.click(bookCard)
    
    expect(onClickMock).toHaveBeenCalledWith(mockBook)
  })

  it('navigates to book detail page when clicked', () => {
    renderBookCard()
    
    const bookLink = screen.getByRole('link')
    expect(bookLink).toHaveAttribute('href', '/books/1')
  })

  it('shows "Add to Cart" button', () => {
    renderBookCard()
    
    expect(screen.getByText('Add to Cart')).toBeInTheDocument()
  })

  it('shows "Add to Wishlist" button', () => {
    renderBookCard()
    
    expect(screen.getByLabelText('Add to wishlist')).toBeInTheDocument()
  })

  it('displays stock status correctly', () => {
    renderBookCard()
    
    expect(screen.getByText('In Stock')).toBeInTheDocument()
  })

  it('shows out of stock when stock is 0', () => {
    const outOfStockBook = { ...mockBook, inStock: false, stockCount: 0 }
    renderBookCard({ book: outOfStockBook })
    
    expect(screen.getByText('Out of Stock')).toBeInTheDocument()
  })

  it('applies correct styling classes', () => {
    renderBookCard()
    
    const bookCard = screen.getByRole('article')
    expect(bookCard).toHaveClass('group', 'bg-white', 'rounded-xl', 'shadow-sm')
  })

  it('shows loading state when image is loading', () => {
    renderBookCard()
    
    const image = screen.getByAltText('Test Book')
    
    // Simulate image loading
    fireEvent.load(image)
    
    expect(image).toBeInTheDocument()
  })

  it('handles missing image gracefully', () => {
    const bookWithoutImage = { ...mockBook, image: '' }
    renderBookCard({ book: bookWithoutImage })
    
    // Should still render the card
    expect(screen.getByText('Test Book')).toBeInTheDocument()
  })

  it('formats price correctly', () => {
    renderBookCard()
    
    // Check that prices are formatted with currency symbol
    expect(screen.getByText('$29.99')).toBeInTheDocument()
    expect(screen.getByText('$39.99')).toBeInTheDocument()
  })

  it('shows bestseller badge when applicable', () => {
    renderBookCard()
    
    // Check if bestseller tag is displayed
    expect(screen.getByText('bestseller')).toBeInTheDocument()
  })
})
