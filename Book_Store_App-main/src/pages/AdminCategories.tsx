/**
 * 📂 Admin Categories Management Page
 * Comprehensive category management with CRUD operations
 */

import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useTranslationContent } from '../hooks/useTranslationContent'
import { supabase } from '../lib/supabase'

interface Category {
  id: string
  name: string
  description: string
  icon: string
  color: string
  book_count: number
  featured: boolean
  sort_order: number
  created_at: string
  updated_at: string
}

export default function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState('sort_order')
  const { t } = useTranslationContent()

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    icon: '📚',
    color: '#3B82F6',
    featured: false,
    sort_order: 0
  })

  // ========================================
  // 📊 DATA LOADING
  // ========================================

  const loadCategories = async () => {
    try {
      setLoading(true)
      
      // Load categories with book counts
      const { data: categoriesData, error } = await supabase
        .from('categories')
        .select(`
          *,
          books!inner(count)
        `)
        .order(sortBy, { ascending: true })

      if (error) {
        console.error('Error loading categories:', error)
        // Fallback to mock data
        const mockCategories: Category[] = [
          {
            id: '1',
            name: 'Fiction',
            description: 'Novels, short stories, and fictional works',
            icon: '📖',
            color: '#3B82F6',
            book_count: 45,
            featured: true,
            sort_order: 1,
            created_at: '2024-01-01',
            updated_at: '2024-01-01'
          },
          {
            id: '2',
            name: 'Technology',
            description: 'Programming, software development, and tech guides',
            icon: '💻',
            color: '#10B981',
            book_count: 32,
            featured: true,
            sort_order: 2,
            created_at: '2024-01-01',
            updated_at: '2024-01-01'
          },
          {
            id: '3',
            name: 'Business',
            description: 'Business strategy, entrepreneurship, and management',
            icon: '💼',
            color: '#F59E0B',
            book_count: 28,
            featured: false,
            sort_order: 3,
            created_at: '2024-01-01',
            updated_at: '2024-01-01'
          },
          {
            id: '4',
            name: 'Science',
            description: 'Scientific research, discoveries, and theories',
            icon: '🔬',
            color: '#8B5CF6',
            book_count: 19,
            featured: false,
            sort_order: 4,
            created_at: '2024-01-01',
            updated_at: '2024-01-01'
          }
        ]
        setCategories(mockCategories)
      } else {
        setCategories(categoriesData || [])
      }
    } catch (error) {
      console.error('Failed to load categories:', error)
      setCategories([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCategories()
  }, [sortBy])

  // ========================================
  // 🔄 CRUD OPERATIONS
  // ========================================

  const saveCategory = async () => {
    try {
      const categoryData = {
        ...formData,
        updated_at: new Date().toISOString()
      }

      if (editingCategory) {
        // Update existing category
        const { error } = await supabase
          .from('categories')
          .update(categoryData)
          .eq('id', editingCategory.id)

        if (error) throw error
      } else {
        // Create new category
        const { error } = await supabase
          .from('categories')
          .insert({
            ...categoryData,
            created_at: new Date().toISOString()
          })

        if (error) throw error
      }

      setShowModal(false)
      setEditingCategory(null)
      resetForm()
      loadCategories()
    } catch (error) {
      console.error('Failed to save category:', error)
    }
  }

  const deleteCategory = async (categoryId: string) => {
    if (!confirm('Are you sure you want to delete this category?')) return

    try {
      const { error } = await supabase
        .from('categories')
        .delete()
        .eq('id', categoryId)

      if (error) throw error
      loadCategories()
    } catch (error) {
      console.error('Failed to delete category:', error)
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      icon: '📚',
      color: '#3B82F6',
      featured: false,
      sort_order: categories.length + 1
    })
  }

  const openEditModal = (category: Category) => {
    setEditingCategory(category)
    setFormData({
      name: category.name,
      description: category.description,
      icon: category.icon,
      color: category.color,
      featured: category.featured,
      sort_order: category.sort_order
    })
    setShowModal(true)
  }

  const openAddModal = () => {
    setEditingCategory(null)
    resetForm()
    setShowModal(true)
  }

  // ========================================
  // 🔍 FILTERING & SORTING
  // ========================================

  const filteredCategories = categories
    .filter(category => {
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase()
        return (
          category.name.toLowerCase().includes(searchLower) ||
          category.description.toLowerCase().includes(searchLower)
        )
      }
      return true
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name)
        case 'book_count':
          return b.book_count - a.book_count
        case 'sort_order':
        default:
          return a.sort_order - b.sort_order
      }
    })

  // ========================================
  // 🎨 RENDER COMPONENT
  // ========================================

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {t('admin.categories.title', 'Category Management')}
          </h1>
          <p className="text-gray-600">
            {t('admin.categories.subtitle', 'Organize your books into categories')}
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
        >
          {t('admin.categories.addCategory', 'Add Category')}
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="grid md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="md:col-span-2">
            <input
              type="text"
              placeholder={t('admin.categories.searchPlaceholder', 'Search categories...')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Sort */}
          <div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="sort_order">{t('admin.categories.sortOrder', 'Sort Order')}</option>
              <option value="name">{t('admin.categories.sortName', 'Name')}</option>
              <option value="book_count">{t('admin.categories.sortBookCount', 'Book Count')}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredCategories.map((category) => (
          <div
            key={category.id}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            {/* Category Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl"
                  style={{ backgroundColor: `${category.color}20`, color: category.color }}
                >
                  {category.icon}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{category.name}</h3>
                  <p className="text-sm text-gray-500">{category.book_count} books</p>
                </div>
              </div>
              {category.featured && (
                <span className="inline-flex px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">
                  Featured
                </span>
              )}
            </div>

            {/* Description */}
            <p className="text-gray-600 text-sm mb-4 line-clamp-2">
              {category.description}
            </p>

            {/* Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => openEditModal(category)}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  Edit
                </button>
                <button
                  onClick={() => deleteCategory(category.id)}
                  className="text-red-600 hover:text-red-800 text-sm font-medium"
                >
                  Delete
                </button>
              </div>
              <Link
                to={`/admin/books?category=${category.id}`}
                className="text-gray-600 hover:text-gray-800 text-sm font-medium"
              >
                View Books →
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredCategories.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">📂</span>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {searchTerm ? 'No categories found' : 'No categories yet'}
          </h3>
          <p className="text-gray-600 mb-4">
            {searchTerm 
              ? 'Try adjusting your search terms'
              : 'Create your first category to organize your books'
            }
          </p>
          {!searchTerm && (
            <button
              onClick={openAddModal}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Add Your First Category
            </button>
          )}
        </div>
      )}

      {/* Category Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">
              {editingCategory ? 'Edit Category' : 'Add New Category'}
            </h3>
            
            <div className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Category name"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Category description"
                />
              </div>

              {/* Icon & Color */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Icon
                  </label>
                  <select
                    value={formData.icon}
                    onChange={(e) => setFormData(prev => ({ ...prev, icon: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="📚">📚 Books</option>
                    <option value="📖">📖 Fiction</option>
                    <option value="💻">💻 Technology</option>
                    <option value="💼">💼 Business</option>
                    <option value="🔬">🔬 Science</option>
                    <option value="🎨">🎨 Arts</option>
                    <option value="🏛️">🏛️ History</option>
                    <option value="🧠">🧠 Psychology</option>
                    <option value="🌍">🌍 Geography</option>
                    <option value="⚖️">⚖️ Law</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Color
                  </label>
                  <input
                    type="color"
                    value={formData.color}
                    onChange={(e) => setFormData(prev => ({ ...prev, color: e.target.value }))}
                    className="w-full h-10 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              {/* Sort Order */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Sort Order
                </label>
                <input
                  type="number"
                  value={formData.sort_order}
                  onChange={(e) => setFormData(prev => ({ ...prev, sort_order: parseInt(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  min="0"
                />
              </div>

              {/* Featured */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="featured"
                  checked={formData.featured}
                  onChange={(e) => setFormData(prev => ({ ...prev, featured: e.target.checked }))}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="featured" className="ml-2 text-sm font-medium text-gray-700">
                  Featured category
                </label>
              </div>
            </div>

            {/* Actions */}
            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={saveCategory}
                disabled={!formData.name}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {editingCategory ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
