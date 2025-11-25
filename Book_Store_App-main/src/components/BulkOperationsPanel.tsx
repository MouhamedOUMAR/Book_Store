/**
 * 🔄 Bulk Operations Panel Component
 * Provides import/export and bulk actions for admin management
 */

import React, { useState, useRef } from 'react'
import { useTranslationContent } from '../hooks/useTranslationContent'
import {
  importBooksFromCSV,
  importBooksFromJSON,
  exportBooksToCSV,
  exportBooksToJSON,
  bulkDeleteBooks,
  bulkFeatureBooks,
  bulkChangeAvailability,
  bulkChangeCategory,
  downloadCSV,
  downloadJSON,
  BulkOperationResult,
  ImportResult,
  ExportResult
} from '../utils/bulkOperations'

interface BulkOperationsPanelProps {
  selectedBooks: string[]
  onClearSelection: () => void
  onRefresh: () => void
  className?: string
}

export const BulkOperationsPanel: React.FC<BulkOperationsPanelProps> = ({
  selectedBooks,
  onClearSelection,
  onRefresh,
  className = ''
}) => {
  const [loading, setLoading] = useState(false)
  const [showImportModal, setShowImportModal] = useState(false)
  const [showBulkModal, setShowBulkModal] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [resultType, setResultType] = useState<'success' | 'error'>('success')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { t } = useTranslationContent()

  // ========================================
  // 📥 IMPORT OPERATIONS
  // ========================================

  const downloadTemplate = () => {
    const csvTemplate = `title,author,description,category,format,price,isbn,publisher,publish_date,pages,language,availability,tags,featured,bestseller,new_release
"The Art of Programming","Dr. Sarah Johnson","A comprehensive guide to modern programming","technology","both","29.99","978-0-123456-78-9","TechBooks Publishing","2024-01-15","450","en","in-stock","programming;technology;software","true","false","false"
"Business Strategy Mastery","Michael Chen","Essential strategies for modern business","business","physical","24.99","978-0-987654-32-1","Business Press","2024-02-01","320","en","in-stock","business;strategy;management","false","true","true"`

    downloadCSV(csvTemplate, 'book_import_template.csv')
  }

  const handleImport = async (file: File) => {
    setLoading(true)
    setResult(null)

    try {
      let result: ImportResult

      if (file.name.endsWith('.csv')) {
        result = await importBooksFromCSV(file)
      } else if (file.name.endsWith('.json')) {
        result = await importBooksFromJSON(file)
      } else {
        setResult('Please select a CSV or JSON file')
        setResultType('error')
        setLoading(false)
        return
      }

      setResult(result.message)
      setResultType(result.success ? 'success' : 'error')
      
      if (result.success) {
        onRefresh()
        setShowImportModal(false)
      }

    } catch (error) {
      setResult('Failed to import file')
      setResultType('error')
    } finally {
      setLoading(false)
    }
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      handleImport(file)
    }
  }

  // ========================================
  // 📤 EXPORT OPERATIONS
  // ========================================

  const handleExport = async (format: 'csv' | 'json') => {
    setLoading(true)
    setResult(null)

    try {
      let result: ExportResult

      if (format === 'csv') {
        result = await exportBooksToCSV(selectedBooks.length > 0 ? selectedBooks : undefined)
        if (result.success && result.data && result.filename) {
          downloadCSV(result.data[0], result.filename)
        }
      } else {
        result = await exportBooksToJSON(selectedBooks.length > 0 ? selectedBooks : undefined)
        if (result.success && result.data && result.filename) {
          downloadJSON(result.data, result.filename)
        }
      }

      setResult(result.message)
      setResultType(result.success ? 'success' : 'error')

    } catch (error) {
      setResult('Failed to export books')
      setResultType('error')
    } finally {
      setLoading(false)
    }
  }

  // ========================================
  // 🔄 BULK OPERATIONS
  // ========================================

  const handleBulkOperation = async (operation: string, value?: any) => {
    if (selectedBooks.length === 0) {
      setResult('No books selected')
      setResultType('error')
      return
    }

    setLoading(true)
    setResult(null)

    try {
      let result: BulkOperationResult

      switch (operation) {
        case 'delete':
          result = await bulkDeleteBooks(selectedBooks)
          break
        case 'feature':
          result = await bulkFeatureBooks(selectedBooks, true)
          break
        case 'unfeature':
          result = await bulkFeatureBooks(selectedBooks, false)
          break
        case 'availability':
          result = await bulkChangeAvailability(selectedBooks, value)
          break
        case 'category':
          result = await bulkChangeCategory(selectedBooks, value)
          break
        default:
          setResult('Unknown operation')
          setResultType('error')
          setLoading(false)
          return
      }

      setResult(result.message)
      setResultType(result.success ? 'success' : 'error')
      
      if (result.success) {
        onClearSelection()
        onRefresh()
        setShowBulkModal(false)
      }

    } catch (error) {
      setResult('Operation failed')
      setResultType('error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 ${className}`}>
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">
          {t('admin.books.bulkOperations', 'Bulk Operations')}
        </h3>
        <p className="text-sm text-gray-600 mt-1">
          {selectedBooks.length > 0 
            ? `${selectedBooks.length} books selected`
            : 'Import, export, and manage books in bulk'
          }
        </p>
      </div>

      {/* Actions */}
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Import */}
          <div className="space-y-2">
            <h4 className="font-medium text-gray-900">Import</h4>
            <div className="space-y-1">
              <button
                onClick={() => setShowImportModal(true)}
                disabled={loading}
                className="w-full px-3 py-1.5 bg-green-600 text-white text-sm rounded hover:bg-green-700 disabled:opacity-50 transition-colors"
              >
                📥 Import Books
              </button>
              <button
                onClick={downloadTemplate}
                disabled={loading}
                className="w-full px-3 py-1.5 bg-gray-600 text-white text-sm rounded hover:bg-gray-700 disabled:opacity-50 transition-colors"
              >
                📋 Download Template
              </button>
            </div>
          </div>

          {/* Export */}
          <div className="space-y-2">
            <h4 className="font-medium text-gray-900">Export</h4>
            <div className="space-y-1">
              <button
                onClick={() => handleExport('csv')}
                disabled={loading}
                className="w-full px-3 py-1.5 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                📊 Export CSV
              </button>
              <button
                onClick={() => handleExport('json')}
                disabled={loading}
                className="w-full px-3 py-1.5 bg-indigo-600 text-white text-sm rounded hover:bg-indigo-700 disabled:opacity-50 transition-colors"
              >
                📄 Export JSON
              </button>
            </div>
          </div>

          {/* Bulk Actions */}
          <div className="space-y-2">
            <h4 className="font-medium text-gray-900">Bulk Actions</h4>
            <button
              onClick={() => setShowBulkModal(true)}
              disabled={loading || selectedBooks.length === 0}
              className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors"
            >
              ⚡ Bulk Edit
            </button>
          </div>

          {/* Quick Actions */}
          <div className="space-y-2">
            <h4 className="font-medium text-gray-900">Quick Actions</h4>
            <div className="space-y-1">
              <button
                onClick={() => handleBulkOperation('feature')}
                disabled={loading || selectedBooks.length === 0}
                className="w-full px-3 py-1.5 bg-yellow-600 text-white text-sm rounded hover:bg-yellow-700 disabled:opacity-50 transition-colors"
              >
                ⭐ Feature
              </button>
              <button
                onClick={() => handleBulkOperation('delete')}
                disabled={loading || selectedBooks.length === 0}
                className="w-full px-3 py-1.5 bg-red-600 text-white text-sm rounded hover:bg-red-700 disabled:opacity-50 transition-colors"
              >
                🗑️ Delete
              </button>
            </div>
          </div>
        </div>

        {/* Result Message */}
        {result && (
          <div className={`mt-4 p-3 rounded-lg ${
            resultType === 'success' 
              ? 'bg-green-50 text-green-800 border border-green-200' 
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}>
            {result}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="mt-4 flex items-center justify-center py-4">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span className="ml-2 text-gray-600">Processing...</span>
          </div>
        )}
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,.json"
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Import Books</h3>
            <p className="text-gray-600 mb-4">
              Select a CSV or JSON file to import books. Make sure your file includes the required fields: title, author, category, and price.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Select File
              </button>
              <button
                onClick={() => setShowImportModal(false)}
                className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Operations Modal */}
      {showBulkModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Bulk Operations</h3>
            <p className="text-gray-600 mb-4">
              {selectedBooks.length} books selected. Choose an operation:
            </p>
            <div className="space-y-2">
              <button
                onClick={() => handleBulkOperation('feature')}
                className="w-full px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors text-left"
              >
                ⭐ Mark as Featured
              </button>
              <button
                onClick={() => handleBulkOperation('unfeature')}
                className="w-full px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-left"
              >
                ⭐ Remove Featured
              </button>
              <button
                onClick={() => handleBulkOperation('availability', 'out-of-stock')}
                className="w-full px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors text-left"
              >
                📦 Mark Out of Stock
              </button>
              <button
                onClick={() => handleBulkOperation('availability', 'in-stock')}
                className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-left"
              >
                ✅ Mark In Stock
              </button>
              <button
                onClick={() => handleBulkOperation('delete')}
                className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-left"
              >
                🗑️ Delete Books
              </button>
            </div>
            <div className="flex space-x-3 mt-4">
              <button
                onClick={() => setShowBulkModal(false)}
                className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default BulkOperationsPanel
