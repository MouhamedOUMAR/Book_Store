import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Book } from '../types'
import { useTranslationContent } from '../hooks/useTranslationContent'
import { currencyManager } from '../lib/currency'
import BulkOperationsPanel from '../components/BulkOperationsPanel'
import { supabase } from '../lib/supabase'
import { BooksService } from '../lib/database'
import { initializeDatabase } from '../lib/initializeDatabase'
import { PageHeader } from '../components/admin/PageHeader'
import { Card } from '../components/admin/Card'

export default function AdminBooks() {
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedFormat, setSelectedFormat] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [sortBy, setSortBy] = useState('title')
  const [selectedBooks, setSelectedBooks] = useState<string[]>([])
  const [showBookModal, setShowBookModal] = useState(false)
  const [editingBook, setEditingBook] = useState<Book | null>(null)
  const [categories, setCategories] = useState<any[]>([])
  const [bookForm, setBookForm] = useState({
    title: '',
    author: '',
    description: '',
    category_id: '',
    price: '',
    pdf_price: '',
    isbn: '',
    publisher: '',
    publish_date: '',
    pages: '',
    language: 'en',
    cover_image: '',
    availability: 'in-stock',
    tags: '',
    featured: false,
    bestseller: false,
    new_release: false
  })
  const { t } = useTranslationContent()

  // Delete book function
  const handleDeleteBook = async (bookId: string) => {
    if (!window.confirm('Are you sure you want to delete this book? This action cannot be undone.')) {
      return
    }

    try {
      const { error } = await supabase
        .from('books')
        .delete()
        .eq('id', bookId)

      if (error) {
        console.error('Error deleting book:', error)
        alert('Failed to delete book. Please try again.')
        return
      }

      // Remove book from local state
      setBooks(books.filter(book => book.id !== bookId))
      alert('Book deleted successfully!')
    } catch (error) {
      console.error('Error deleting book:', error)
      alert('Failed to delete book. Please try again.')
    }
  }

  // Bulk delete function
  const handleBulkDelete = async () => {
    if (selectedBooks.length === 0) {
      alert('Please select books to delete.')
      return
    }

    if (!window.confirm(`Are you sure you want to delete ${selectedBooks.length} book(s)? This action cannot be undone.`)) {
      return
    }

    try {
      const { error } = await supabase
        .from('books')
        .delete()
        .in('id', selectedBooks)

      if (error) {
        console.error('Error deleting books:', error)
        alert('Failed to delete books. Please try again.')
        return
      }

      // Remove books from local state
      setBooks(books.filter(book => !selectedBooks.includes(book.id)))
      setSelectedBooks([])
      alert(`${selectedBooks.length} book(s) deleted successfully!`)
    } catch (error) {
      console.error('Error deleting books:', error)
      alert('Failed to delete books. Please try again.')
    }
  }

  // Open modal for creating new book
  const handleCreateBook = () => {
    setEditingBook(null)
    setBookForm({
      title: '',
      author: '',
      description: '',
      category_id: '',
      price: '',
      pdf_price: '',
      isbn: '',
      publisher: '',
      publish_date: '',
      pages: '',
      language: 'en',
      cover_image: '',
      availability: 'in-stock',
      tags: '',
      featured: false,
      bestseller: false,
      new_release: false
    })
    setShowBookModal(true)
  }

  // Open modal for editing existing book
  const handleEditBook = (book: Book) => {
    setEditingBook(book)
    setBookForm({
      title: book.title || '',
      author: book.author || '',
      description: book.description || '',
      category_id: book.category || '',
      price: book.price?.physical?.toString() || book.price?.toString() || '',
      pdf_price: book.price?.pdf?.toString() || '',
      isbn: book.isbn || '',
      publisher: book.publisher || '',
      publish_date: book.publishDate || '',
      pages: book.pages?.toString() || '',
      language: book.language || 'en',
      cover_image: book.coverImage || '',
      availability: book.availability || 'in-stock',
      tags: book.tags?.join(', ') || '',
      featured: book.featured || false,
      bestseller: book.bestseller || false,
      new_release: book.newRelease || false
    })
    setShowBookModal(true)
  }

  // Save book (create or update)
  const handleSaveBook = async () => {
    try {
      const bookData = {
        title: bookForm.title,
        author: bookForm.author,
        description: bookForm.description,
        category_id: bookForm.category_id,
        price: parseFloat(bookForm.price) || 0,
        pdf_price: bookForm.pdf_price ? parseFloat(bookForm.pdf_price) : null,
        isbn: bookForm.isbn,
        publisher: bookForm.publisher,
        publish_date: bookForm.publish_date || null,
        pages: bookForm.pages ? parseInt(bookForm.pages) : null,
        language: bookForm.language,
        cover_image: bookForm.cover_image,
        availability: bookForm.availability,
        tags: bookForm.tags ? bookForm.tags.split(',').map(tag => tag.trim()) : [],
        featured: bookForm.featured,
        bestseller: bookForm.bestseller,
        new_release: bookForm.new_release
      }

      if (editingBook) {
        // Update existing book
        const { data, error } = await supabase
          .from('books')
          .update(bookData)
          .eq('id', editingBook.id)
          .select()
          .single()

        if (error) {
          console.error('Error updating book:', error)
          alert('Failed to update book. Please try again.')
          return
        }

        // Update book in local state
        setBooks(books.map(book => book.id === editingBook.id ? { ...book, ...data } : book))
        alert('Book updated successfully!')
      } else {
        // Create new book
        const { data, error } = await supabase
          .from('books')
          .insert([bookData])
          .select()
          .single()

        if (error) {
          console.error('Error creating book:', error)
          alert('Failed to create book. Please try again.')
          return
        }

        // Add book to local state
        setBooks([data, ...books])
        alert('Book created successfully!')
      }

      setShowBookModal(false)
    } catch (error) {
      console.error('Error saving book:', error)
      alert('Failed to save book. Please try again.')
    }
  }

  const loadBooks = async () => {
    try {
      setLoading(true)

      // Try to use BooksService first
      try {
        const booksFromService = await BooksService.getBooks()
        if (booksFromService && booksFromService.length > 0) {
          setBooks(booksFromService)
          setLoading(false)
          return
        }
      } catch (serviceError) {
        console.log('BooksService failed, trying direct Supabase query:', serviceError)
      }

      // Fallback to direct Supabase query
      const { data: booksData, error } = await supabase
        .from('books')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error loading books:', error)

        // Try to initialize database with sample data
        console.log('Attempting to initialize database with sample data...')
        try {
          const initialized = await initializeDatabase()

          if (initialized) {
            // Retry loading books after initialization
            const { data: retryData, error: retryError } = await supabase
              .from('books')
              .select('*')
              .order('created_at', { ascending: false })

            if (!retryError && retryData) {
              setBooks(retryData)
              setLoading(false)
              return
            }
          }
        } catch (initError) {
          console.error('Database initialization failed:', initError)
        }

        // Fallback to mock data if database still fails
        const mockBooks: Book[] = [
          {
            id: '1',
            title: 'The Art of Programming',
            author: 'Dr. Sarah Johnson',
            description: 'A comprehensive guide to modern programming techniques and best practices.',
            category: 'technology',
            format: 'both',
            price: { physical: 29.99, pdf: 19.99, currency: 'USD' },
            rating: 4.8,
            reviewCount: 156,
            isbn: '978-0-123456-78-9',
            publisher: 'TechBooks Publishing',
            publishDate: '2024-01-15',
            pages: 450,
            language: 'en',
            coverImage: '/images/books/programming.jpg',
            availability: 'in-stock',
            tags: ['programming', 'technology', 'software'],
            featured: true,
            bestseller: true,
            newRelease: false
          },
          {
            id: '2',
            title: 'Business Strategy Mastery',
            author: 'Ahmed Al-Rashid',
            description: 'Strategic thinking and business development strategies for the modern entrepreneur.',
            category: 'business',
            format: 'both',
            price: { physical: 34.99, pdf: 24.99, currency: 'USD' },
            rating: 4.9,
            reviewCount: 89,
            isbn: '978-0-987654-32-1',
            publisher: 'Business Insights Press',
            publishDate: '2024-02-20',
            pages: 380,
            language: 'en',
            coverImage: '/images/books/business.jpg',
            availability: 'in-stock',
            tags: ['business', 'strategy', 'entrepreneurship'],
            featured: true,
            bestseller: false,
            newRelease: true
          },
          {
            id: '3',
            title: 'L\'Histoire de la Littérature Française',
            author: 'Marie Dubois',
            description: 'Une exploration complète de la littérature française du Moyen Âge à nos jours.',
            category: 'literature',
            format: 'physical',
            price: { physical: 39.99, currency: 'EUR' },
            rating: 4.7,
            reviewCount: 67,
            isbn: '978-2-345678-90-1',
            publisher: 'Éditions Littéraires',
            publishDate: '2024-01-10',
            pages: 520,
            language: 'fr',
            coverImage: '/images/books/french-literature.jpg',
            availability: 'low-stock',
            tags: ['literature', 'french', 'history'],
            featured: false,
            bestseller: false,
            newRelease: false
          }
        ]
        setBooks(mockBooks)
      } else {
        // Use real data from Supabase
        setBooks(booksData || [])
      }

    } catch (error) {
      console.error('Failed to load books:', error)
      setBooks([]) // Set empty array on error
    } finally {
      setLoading(false)
    }
  }

  const loadCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('id, name')
        .order('name')

      if (error) {
        console.error('Error loading categories:', error)
        return
      }

      setCategories(data || [])
    } catch (error) {
      console.error('Error loading categories:', error)
    }
  }

  useEffect(() => {
    loadBooks()
    loadCategories()
  }, [])

  const filteredBooks = books
    .filter(book => {
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase()
        return (
          book.title.toLowerCase().includes(searchLower) ||
          book.author.toLowerCase().includes(searchLower) ||
          book.description.toLowerCase().includes(searchLower)
        )
      }
      return true
    })
    .filter(book => selectedCategory === 'all' || book.category === selectedCategory)
    .filter(book => selectedFormat === 'all' || book.format === selectedFormat)
    .filter(book => selectedStatus === 'all' || book.availability === selectedStatus)
    .sort((a, b) => {
      switch (sortBy) {
        case 'title':
          return a.title.localeCompare(b.title)
        case 'author':
          return a.author.localeCompare(b.author)
        case 'rating':
          return b.rating - a.rating
        case 'price':
          return (a.price.physical || 0) - (b.price.physical || 0)
        case 'date':
          return new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime()
        default:
          return 0
      }
    })

  const handleSelectBook = (bookId: string) => {
    setSelectedBooks(prev => 
      prev.includes(bookId) 
        ? prev.filter(id => id !== bookId)
        : [...prev, bookId]
    )
  }

  const handleSelectAll = () => {
    if (selectedBooks.length === filteredBooks.length) {
      setSelectedBooks([])
    } else {
      setSelectedBooks(filteredBooks.map(book => book.id))
    }
  }



  const getAvailabilityColor = (availability: string) => {
    switch (availability) {
      case 'in-stock': return 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400'
      case 'low-stock': return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400'
      case 'out-of-stock': return 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400'
      default: return 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-300'
    }
  }

  const getFormatColor = (format: string) => {
    switch (format) {
      case 'physical': return 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400'
      case 'pdf': return 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400'
      case 'both': return 'bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-400'
      default: return 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-300'
    }
  }

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="bg-white rounded-lg shadow p-6">
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
              <div className="space-y-2">
                <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <PageHeader
        title={t('admin.books.title', 'Book Management')}
        subtitle={t('admin.books.subtitle', 'Manage your book catalog and inventory')}
        actions={
          <button
            onClick={handleCreateBook}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            {t('admin.books.addBook', 'Add New Book')}
          </button>
        }
      />

      {/* Filters and Search */}
      <Card>
        <div className="grid md:grid-cols-5 gap-4">
          {/* Search */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {t('admin.books.search', 'Search Books')}
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t('admin.books.searchPlaceholder', 'Search by title, author, or description...')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Category Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {t('admin.books.category', 'Category')}
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">{t('admin.books.allCategories', 'All Categories')}</option>
              <option value="technology">{t('admin.books.technology', 'Technology')}</option>
              <option value="business">{t('admin.books.business', 'Business')}</option>
              <option value="literature">{t('admin.books.literature', 'Literature')}</option>
            </select>
          </div>

          {/* Format Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {t('admin.books.format', 'Format')}
            </label>
            <select
              value={selectedFormat}
              onChange={(e) => setSelectedFormat(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">{t('admin.books.allFormats', 'All Formats')}</option>
              <option value="physical">{t('admin.books.physical', 'Physical')}</option>
              <option value="pdf">{t('admin.books.pdf', 'PDF')}</option>
              <option value="both">{t('admin.books.both', 'Both')}</option>
            </select>
          </div>

          {/* Sort By */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {t('admin.books.sortBy', 'Sort By')}
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="title">{t('admin.books.sortTitle', 'Title')}</option>
              <option value="author">{t('admin.books.sortAuthor', 'Author')}</option>
              <option value="rating">{t('admin.books.sortRating', 'Rating')}</option>
              <option value="price">{t('admin.books.sortPrice', 'Price')}</option>
              <option value="date">{t('admin.books.sortDate', 'Date')}</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Bulk Operations Panel */}
      {selectedBooks.length > 0 && (
        <div className="mb-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <span className="text-sm font-medium text-blue-900 dark:text-blue-100">
                {selectedBooks.length} book(s) selected
              </span>
              <button
                onClick={() => setSelectedBooks([])}
                className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-200"
              >
                Clear selection
              </button>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={handleBulkDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 focus:ring-2 focus:ring-red-500 focus:ring-offset-2 text-sm font-medium"
              >
                Delete Selected
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Books Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={selectedBooks.length === filteredBooks.length && filteredBooks.length > 0}
                    onChange={handleSelectAll}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('admin.books.book', 'Book')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('admin.books.category', 'Category')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('admin.books.format', 'Format')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('admin.books.price', 'Price')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('admin.books.rating', 'Rating')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('admin.books.status', 'Status')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('admin.books.actions', 'Actions')}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredBooks.map((book) => (
                <tr key={book.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={selectedBooks.includes(book.id)}
                      onChange={() => handleSelectBook(book.id)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gray-200 rounded flex items-center justify-center mr-3">
                        <span className="text-gray-500 text-sm">📚</span>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900 dark:text-gray-100">{book.title}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-300">by {book.author}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200">
                      {book.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getFormatColor(book.format)}`}>
                      {book.format}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                    {currencyManager.formatPrice({ amount: book.price.physical || book.price.pdf || 0, currency: book.price.currency as any }, 'MRU').formatted}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <span className="text-sm text-gray-900 dark:text-gray-100">{book.rating}</span>
                      <span className="text-yellow-400 ml-1">⭐</span>
                      <span className="text-sm text-gray-600 dark:text-gray-300 ml-1">({book.reviewCount})</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getAvailabilityColor(book.availability)}`}>
                      {book.availability}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleEditBook(book)}
                        className="text-blue-600 hover:text-blue-900 hover:bg-blue-50 dark:hover:bg-blue-900/20 px-2 py-1 rounded transition-colors"
                      >
                        {t('admin.books.edit', 'Edit')}
                      </button>
                      <button
                        onClick={() => console.log('View book:', book.id)}
                        className="text-green-600 hover:text-green-900"
                      >
                        {t('admin.books.view', 'View')}
                      </button>
                      <button
                        onClick={() => handleDeleteBook(book.id)}
                        className="text-red-600 hover:text-red-900 hover:bg-red-50 dark:hover:bg-red-900/20 px-2 py-1 rounded transition-colors"
                      >
                        {t('admin.books.delete', 'Delete')}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Empty State */}
      {filteredBooks.length === 0 && (
        <Card>
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-gray-400 text-2xl">📚</span>
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              {t('admin.books.noBooks', 'No books found')}
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              {searchTerm || selectedCategory !== 'all' || selectedFormat !== 'all'
                ? t('admin.books.noBooksFiltered', 'No books match your current filters')
                : t('admin.books.noBooksYet', 'Get started by adding your first book')
              }
            </p>
            <Link
              to="/admin/books/new"
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              {t('admin.books.addFirstBook', 'Add Your First Book')}
            </Link>
          </div>
        </Card>
      )}

      {/* Pagination */}
      {filteredBooks.length > 0 && (
        <div className="mt-6 flex items-center justify-between">
          <div className="text-sm text-gray-700 dark:text-gray-300">
            {t('admin.books.showing', 'Showing')} 1-{filteredBooks.length} {t('admin.books.of', 'of')} {books.length} {t('admin.books.books', 'books')}
          </div>
          <div className="flex items-center space-x-2">
            <button className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
              {t('admin.books.previous', 'Previous')}
            </button>
            <button className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
              {t('admin.books.next', 'Next')}
            </button>
          </div>
        </div>
      )}

      {/* Book Creation/Editing Modal */}
      {showBookModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  {editingBook ? 'Edit Book' : 'Add New Book'}
                </h2>
                <button
                  onClick={() => setShowBookModal(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={(e) => { e.preventDefault(); handleSaveBook(); }} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Title *
                    </label>
                    <input
                      type="text"
                      value={bookForm.title}
                      onChange={(e) => setBookForm({...bookForm, title: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Author *
                    </label>
                    <input
                      type="text"
                      value={bookForm.author}
                      onChange={(e) => setBookForm({...bookForm, author: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      required
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Description
                    </label>
                    <textarea
                      value={bookForm.description}
                      onChange={(e) => setBookForm({...bookForm, description: e.target.value})}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Category
                    </label>
                    <select
                      value={bookForm.category_id}
                      onChange={(e) => setBookForm({...bookForm, category_id: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    >
                      <option value="">Select Category</option>
                      {categories.map(category => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Price ($) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={bookForm.price}
                      onChange={(e) => setBookForm({...bookForm, price: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <button
                    type="button"
                    onClick={() => setShowBookModal(false)}
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  >
                    {editingBook ? 'Update Book' : 'Create Book'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}