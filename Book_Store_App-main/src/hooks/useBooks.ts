import { useState, useEffect } from 'react'
import { BooksService } from '../lib/database'
import { Book, SearchFilters } from '../types'

export function useBooks(filters?: SearchFilters) {
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await BooksService.getBooks(filters)
        setBooks(data)
      } catch (err) {
        console.error('Error fetching books:', err)
        setError(err instanceof Error ? err.message : 'Failed to fetch books')
        // Fallback to empty array on error
        setBooks([])
      } finally {
        setLoading(false)
      }
    }

    fetchBooks()
  }, [filters])

  return { books, loading, error, refetch: () => fetchBooks() }
}

export function useBook(id: string) {
  const [book, setBook] = useState<Book | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchBook = async () => {
      if (!id) return

      try {
        setLoading(true)
        setError(null)
        const data = await BooksService.getBookById(id)
        setBook(data)
      } catch (err) {
        console.error('Error fetching book:', err)
        setError(err instanceof Error ? err.message : 'Failed to fetch book')
        setBook(null)
      } finally {
        setLoading(false)
      }
    }

    fetchBook()
  }, [id])

  return { book, loading, error }
}

export function useFeaturedBooks(limit = 6) {
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchFeaturedBooks = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await BooksService.getFeaturedBooks(limit)
        setBooks(data)
      } catch (err) {
        console.error('Error fetching featured books:', err)
        setError(err instanceof Error ? err.message : 'Failed to fetch featured books')
        setBooks([])
      } finally {
        setLoading(false)
      }
    }

    fetchFeaturedBooks()
  }, [limit])

  return { books, loading, error }
}

export function useBestsellers(limit = 6) {
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchBestsellers = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await BooksService.getBestsellers(limit)
        setBooks(data)
      } catch (err) {
        console.error('Error fetching bestsellers:', err)
        setError(err instanceof Error ? err.message : 'Failed to fetch bestsellers')
        setBooks([])
      } finally {
        setLoading(false)
      }
    }

    fetchBestsellers()
  }, [limit])

  return { books, loading, error }
}

export function useNewReleases(limit = 6) {
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchNewReleases = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await BooksService.getNewReleases(limit)
        setBooks(data)
      } catch (err) {
        console.error('Error fetching new releases:', err)
        setError(err instanceof Error ? err.message : 'Failed to fetch new releases')
        setBooks([])
      } finally {
        setLoading(false)
      }
    }

    fetchNewReleases()
  }, [limit])

  return { books, loading, error }
}
