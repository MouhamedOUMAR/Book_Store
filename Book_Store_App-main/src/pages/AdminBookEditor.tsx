/**
 * 📚 Admin Book Editor Page
 * Comprehensive book editing with all management features
 */

import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useTranslationContent } from '../hooks/useTranslationContent'
import { supabase } from '../lib/supabase'
import { Book } from '../types'
import BookImageManager from '../components/BookImageManager'
import BookPricingManager from '../components/BookPricingManager'
import InventoryTracker from '../components/InventoryTracker'

export default function AdminBookEditor() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { t } = useTranslationContent()
  const [book, setBook] = useState<Book | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [activeTab, setActiveTab] = useState('basic')
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    description: '',
    category: '',
    format: 'physical',
    isbn: '',
    publisher: '',
    publishDate: '',
    pages: 0,
    language: 'en',
    tags: [] as string[],
    featured: false,
    bestseller: false,
    newRelease: false
  })

  // ========================================
  // 📖 LOAD BOOK DATA
  // ========================================

  useEffect(() => {
    const loadBook = async () => {
      if (!id || id === 'new') {
        setLoading(false)
        return
      }

      try {
        const { data, error } = await supabase
          .from('books')
          .select('*')
          .eq('id', id)
          .single()

        if (error) throw error

        if (data) {
          setBook(data)
          setFormData({
            title: data.title || '',
            author: data.author || '',
            description: data.description || '',
            category: data.category || '',
            format: data.format || 'physical',
            isbn: data.isbn || '',
            publisher: data.publisher || '',
            publishDate: data.publish_date || '',
            pages: data.pages || 0,
            language: data.language || 'en',
            tags: data.tags || [],
            featured: data.featured || false,
            bestseller: data.bestseller || false,
            newRelease: data.new_release || false
          })
        }
      } catch (error) {
        console.error('Error loading book:', error)
        setMessage({ type: 'error', text: 'Failed to load book data' })
      } finally {
        setLoading(false)
      }
    }

    loadBook()
  }, [id])

  // ========================================
  // 💾 SAVE BOOK DATA
  // ========================================

  const saveBook = async () => {
    setSaving(true)
    setMessage(null)

    try {
      const bookData = {
        ...formData,
        publish_date: formData.publishDate,
        new_release: formData.newRelease,
        updated_at: new Date().toISOString()
      }

      if (id && id !== 'new') {
        // Update existing book
        const { error } = await supabase
          .from('books')
          .update(bookData)
          .eq('id', id)

        if (error) throw error
        setMessage({ type: 'success', text: 'Book updated successfully!' })
      } else {
        // Create new book
        const { data, error } = await supabase
          .from('books')
          .insert({
            ...bookData,
            created_at: new Date().toISOString()
          })
          .select()
          .single()

        if (error) throw error
        if (data) {
          setMessage({ type: 'success', text: 'Book created successfully!' })
          navigate(`/admin/books/${data.id}`)
        }
      }
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error instanceof Error ? error.message : 'Failed to save book' 
      })
    } finally {
      setSaving(false)
      setTimeout(() => setMessage(null), 3000)
    }
  }

  // ========================================
  // 🎨 RENDER TABS
  // ========================================

  const tabs = [
    { id: 'basic', name: 'Basic Info', icon: '📝' },
    { id: 'media', name: 'Media Files', icon: '📸' },
    { id: 'pricing', name: 'Pricing', icon: '💰' },
    { id: 'inventory', name: 'Inventory', icon: '📦' }
  ]

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {id === 'new' ? 'Add New Book' : 'Edit Book'}
            </h1>
            <p className="text-gray-600 mt-1">
              {id === 'new' ? 'Create a new book entry' : `Editing: ${formData.title}`}
            </p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={() => navigate('/admin/books')}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={saveBook}
              disabled={saving || !formData.title || !formData.author}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {saving ? 'Saving...' : 'Save Book'}
            </button>
          </div>
        </div>
      </div>

      {/* Messages */}
      {message && (
        <div className={`mb-6 p-4 rounded-lg ${
          message.type === 'success' 
            ? 'bg-green-50 text-green-800 border border-green-200' 
            : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {message.text}
        </div>
      )}

      {/* Tabs */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.name}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        
        {/* Basic Info Tab */}
        {activeTab === 'basic' && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter book title"
                  required
                />
              </div>

              {/* Author */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Author *
                </label>
                <input
                  type="text"
                  value={formData.author}
                  onChange={(e) => setFormData(prev => ({ ...prev, author: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter author name"
                  required
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select category</option>
                  <option value="fiction">Fiction</option>
                  <option value="non-fiction">Non-Fiction</option>
                  <option value="technology">Technology</option>
                  <option value="business">Business</option>
                  <option value="science">Science</option>
                  <option value="history">History</option>
                  <option value="biography">Biography</option>
                  <option value="self-help">Self Help</option>
                </select>
              </div>

              {/* Format */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Format
                </label>
                <select
                  value={formData.format}
                  onChange={(e) => setFormData(prev => ({ ...prev, format: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="physical">Physical Only</option>
                  <option value="pdf">PDF Only</option>
                  <option value="both">Both Physical & PDF</option>
                </select>
              </div>

              {/* ISBN */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ISBN
                </label>
                <input
                  type="text"
                  value={formData.isbn}
                  onChange={(e) => setFormData(prev => ({ ...prev, isbn: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="978-0-123456-78-9"
                />
              </div>

              {/* Publisher */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Publisher
                </label>
                <input
                  type="text"
                  value={formData.publisher}
                  onChange={(e) => setFormData(prev => ({ ...prev, publisher: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Publisher name"
                />
              </div>

              {/* Publish Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Publish Date
                </label>
                <input
                  type="date"
                  value={formData.publishDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, publishDate: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              {/* Pages */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Pages
                </label>
                <input
                  type="number"
                  value={formData.pages}
                  onChange={(e) => setFormData(prev => ({ ...prev, pages: parseInt(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="0"
                  min="0"
                />
              </div>
            </div>

            {/* Description */}
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter book description..."
              />
            </div>

            {/* Tags */}
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={formData.tags.join(', ')}
                onChange={(e) => setFormData(prev => ({ 
                  ...prev, 
                  tags: e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag) 
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="fiction, adventure, bestseller"
              />
            </div>

            {/* Flags */}
            <div className="mt-6 grid grid-cols-3 gap-4">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="featured"
                  checked={formData.featured}
                  onChange={(e) => setFormData(prev => ({ ...prev, featured: e.target.checked }))}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="featured" className="ml-2 text-sm font-medium text-gray-700">
                  Featured
                </label>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="bestseller"
                  checked={formData.bestseller}
                  onChange={(e) => setFormData(prev => ({ ...prev, bestseller: e.target.checked }))}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="bestseller" className="ml-2 text-sm font-medium text-gray-700">
                  Bestseller
                </label>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="newRelease"
                  checked={formData.newRelease}
                  onChange={(e) => setFormData(prev => ({ ...prev, newRelease: e.target.checked }))}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="newRelease" className="ml-2 text-sm font-medium text-gray-700">
                  New Release
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Media Files Tab */}
        {activeTab === 'media' && (
          <BookImageManager
            bookId={id !== 'new' ? id : undefined}
            currentImage={book?.cover_image}
            currentPdfUrl={book?.pdf_url}
            onImageUpdate={(imageUrl) => {
              if (book) setBook({ ...book, cover_image: imageUrl })
            }}
            onPdfUpdate={(pdfUrl) => {
              if (book) setBook({ ...book, pdf_url: pdfUrl })
            }}
          />
        )}

        {/* Pricing Tab */}
        {activeTab === 'pricing' && (
          <BookPricingManager
            bookId={id !== 'new' ? id : undefined}
            currentPricing={book?.price}
            onPricingUpdate={(pricing) => {
              if (book) setBook({ ...book, price: pricing })
            }}
          />
        )}

        {/* Inventory Tab */}
        {activeTab === 'inventory' && (
          <InventoryTracker
            bookId={id !== 'new' ? id : undefined}
            currentInventory={book?.inventory}
            onInventoryUpdate={(inventory) => {
              if (book) setBook({ ...book, inventory })
            }}
          />
        )}
      </div>
    </div>
  )
}
