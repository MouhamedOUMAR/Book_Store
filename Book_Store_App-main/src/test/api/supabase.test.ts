import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { supabase } from '../../lib/supabase'

// Mock Supabase client
vi.mock('../../lib/supabase', () => ({
  supabase: {
    auth: {
      signUp: vi.fn(),
      signInWithPassword: vi.fn(),
      signOut: vi.fn(),
      getSession: vi.fn(),
      onAuthStateChange: vi.fn(),
    },
    from: vi.fn(),
    storage: {
      from: vi.fn(),
    },
  },
}))

describe('Supabase API Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('Authentication', () => {
    it('should sign up a new user', async () => {
      const mockResponse = {
        data: {
          user: { id: '123', email: 'test@example.com' },
          session: { access_token: 'token123' },
        },
        error: null,
      }

      vi.mocked(supabase.auth.signUp).mockResolvedValue(mockResponse)

      const result = await supabase.auth.signUp({
        email: 'test@example.com',
        password: 'password123',
      })

      expect(supabase.auth.signUp).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      })
      expect(result.data.user?.email).toBe('test@example.com')
      expect(result.error).toBeNull()
    })

    it('should sign in an existing user', async () => {
      const mockResponse = {
        data: {
          user: { id: '123', email: 'test@example.com' },
          session: { access_token: 'token123' },
        },
        error: null,
      }

      vi.mocked(supabase.auth.signInWithPassword).mockResolvedValue(mockResponse)

      const result = await supabase.auth.signInWithPassword({
        email: 'test@example.com',
        password: 'password123',
      })

      expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      })
      expect(result.data.user?.email).toBe('test@example.com')
      expect(result.error).toBeNull()
    })

    it('should handle sign in errors', async () => {
      const mockResponse = {
        data: { user: null, session: null },
        error: { message: 'Invalid credentials' },
      }

      vi.mocked(supabase.auth.signInWithPassword).mockResolvedValue(mockResponse)

      const result = await supabase.auth.signInWithPassword({
        email: 'test@example.com',
        password: 'wrongpassword',
      })

      expect(result.error?.message).toBe('Invalid credentials')
      expect(result.data.user).toBeNull()
    })

    it('should sign out user', async () => {
      const mockResponse = { error: null }

      vi.mocked(supabase.auth.signOut).mockResolvedValue(mockResponse)

      const result = await supabase.auth.signOut()

      expect(supabase.auth.signOut).toHaveBeenCalled()
      expect(result.error).toBeNull()
    })

    it('should get current session', async () => {
      const mockResponse = {
        data: {
          session: {
            access_token: 'token123',
            user: { id: '123', email: 'test@example.com' },
          },
        },
        error: null,
      }

      vi.mocked(supabase.auth.getSession).mockResolvedValue(mockResponse)

      const result = await supabase.auth.getSession()

      expect(supabase.auth.getSession).toHaveBeenCalled()
      expect(result.data.session?.access_token).toBe('token123')
      expect(result.error).toBeNull()
    })
  })

  describe('Database Operations', () => {
    it('should fetch books from database', async () => {
      const mockBooks = [
        { id: '1', title: 'Test Book 1', author: 'Author 1', price: 19.99 },
        { id: '2', title: 'Test Book 2', author: 'Author 2', price: 29.99 },
      ]

      const mockQuery = {
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        order: vi.fn().mockResolvedValue({ data: mockBooks, error: null }),
      }

      vi.mocked(supabase.from).mockReturnValue(mockQuery as any)

      const result = await supabase
        .from('books')
        .select('*')
        .order('created_at', { ascending: false })

      expect(supabase.from).toHaveBeenCalledWith('books')
      expect(mockQuery.select).toHaveBeenCalledWith('*')
      expect(mockQuery.order).toHaveBeenCalledWith('created_at', { ascending: false })
      expect(result.data).toEqual(mockBooks)
      expect(result.error).toBeNull()
    })

    it('should insert a new book', async () => {
      const newBook = {
        title: 'New Book',
        author: 'New Author',
        price: 24.99,
        category_id: '1',
      }

      const mockResponse = {
        data: [{ id: '3', ...newBook }],
        error: null,
      }

      const mockQuery = {
        insert: vi.fn().mockReturnThis(),
        select: vi.fn().mockResolvedValue(mockResponse),
      }

      vi.mocked(supabase.from).mockReturnValue(mockQuery as any)

      const result = await supabase
        .from('books')
        .insert(newBook)
        .select()

      expect(supabase.from).toHaveBeenCalledWith('books')
      expect(mockQuery.insert).toHaveBeenCalledWith(newBook)
      expect(mockQuery.select).toHaveBeenCalled()
      expect(result.data?.[0]).toMatchObject(newBook)
      expect(result.error).toBeNull()
    })

    it('should update an existing book', async () => {
      const updates = { price: 19.99, title: 'Updated Title' }
      const bookId = '1'

      const mockResponse = {
        data: [{ id: bookId, ...updates }],
        error: null,
      }

      const mockQuery = {
        update: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        select: vi.fn().mockResolvedValue(mockResponse),
      }

      vi.mocked(supabase.from).mockReturnValue(mockQuery as any)

      const result = await supabase
        .from('books')
        .update(updates)
        .eq('id', bookId)
        .select()

      expect(supabase.from).toHaveBeenCalledWith('books')
      expect(mockQuery.update).toHaveBeenCalledWith(updates)
      expect(mockQuery.eq).toHaveBeenCalledWith('id', bookId)
      expect(result.data?.[0]).toMatchObject(updates)
      expect(result.error).toBeNull()
    })

    it('should delete a book', async () => {
      const bookId = '1'

      const mockResponse = {
        data: null,
        error: null,
      }

      const mockQuery = {
        delete: vi.fn().mockReturnThis(),
        eq: vi.fn().mockResolvedValue(mockResponse),
      }

      vi.mocked(supabase.from).mockReturnValue(mockQuery as any)

      const result = await supabase
        .from('books')
        .delete()
        .eq('id', bookId)

      expect(supabase.from).toHaveBeenCalledWith('books')
      expect(mockQuery.delete).toHaveBeenCalled()
      expect(mockQuery.eq).toHaveBeenCalledWith('id', bookId)
      expect(result.error).toBeNull()
    })

    it('should handle database errors', async () => {
      const mockError = { message: 'Database connection failed' }

      const mockQuery = {
        select: vi.fn().mockResolvedValue({ data: null, error: mockError }),
      }

      vi.mocked(supabase.from).mockReturnValue(mockQuery as any)

      const result = await supabase.from('books').select('*')

      expect(result.error?.message).toBe('Database connection failed')
      expect(result.data).toBeNull()
    })
  })

  describe('Storage Operations', () => {
    it('should upload a file', async () => {
      const mockFile = new File(['test content'], 'test.jpg', { type: 'image/jpeg' })
      const mockResponse = {
        data: { path: 'books/test.jpg' },
        error: null,
      }

      const mockStorage = {
        upload: vi.fn().mockResolvedValue(mockResponse),
      }

      vi.mocked(supabase.storage.from).mockReturnValue(mockStorage as any)

      const result = await supabase.storage
        .from('book-images')
        .upload('books/test.jpg', mockFile)

      expect(supabase.storage.from).toHaveBeenCalledWith('book-images')
      expect(mockStorage.upload).toHaveBeenCalledWith('books/test.jpg', mockFile)
      expect(result.data?.path).toBe('books/test.jpg')
      expect(result.error).toBeNull()
    })

    it('should delete a file', async () => {
      const mockResponse = {
        data: null,
        error: null,
      }

      const mockStorage = {
        remove: vi.fn().mockResolvedValue(mockResponse),
      }

      vi.mocked(supabase.storage.from).mockReturnValue(mockStorage as any)

      const result = await supabase.storage
        .from('book-images')
        .remove(['books/test.jpg'])

      expect(supabase.storage.from).toHaveBeenCalledWith('book-images')
      expect(mockStorage.remove).toHaveBeenCalledWith(['books/test.jpg'])
      expect(result.error).toBeNull()
    })
  })
})
