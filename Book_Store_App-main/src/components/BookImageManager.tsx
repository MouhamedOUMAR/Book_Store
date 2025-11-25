/**
 * 📸 Book Image Manager Component
 * Handles book cover images and PDF file uploads
 */

import React, { useState, useRef } from 'react'
import { useTranslationContent } from '../hooks/useTranslationContent'
import { supabase } from '../lib/supabase'
import { logger } from '../lib/logger'

interface BookImageManagerProps {
  bookId?: string
  currentImage?: string
  currentPdfUrl?: string
  onImageUpdate?: (imageUrl: string) => void
  onPdfUpdate?: (pdfUrl: string) => void
  className?: string
}

export const BookImageManager: React.FC<BookImageManagerProps> = ({
  bookId,
  currentImage,
  currentPdfUrl,
  onImageUpdate,
  onPdfUpdate,
  className = ''
}) => {
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const imageInputRef = useRef<HTMLInputElement>(null)
  const pdfInputRef = useRef<HTMLInputElement>(null)
  const { t } = useTranslationContent()

  // ========================================
  // 📸 IMAGE UPLOAD FUNCTIONS
  // ========================================

  const uploadImage = async (file: File): Promise<string | null> => {
    try {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        throw new Error('Please select a valid image file')
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        throw new Error('Image file must be less than 5MB')
      }

      // Generate unique filename
      const fileExt = file.name.split('.').pop()
      const fileName = `${bookId || 'temp'}_${Date.now()}.${fileExt}`
      const filePath = `book-covers/${fileName}`

      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from('book-images')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        })

      if (error) {
        throw error
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('book-images')
        .getPublicUrl(filePath)

      return publicUrl

    } catch (error) {
      logger.error('Image upload error:', error)
      throw error
    }
  }

  const uploadPdf = async (file: File): Promise<string | null> => {
    try {
      // Validate file type
      if (file.type !== 'application/pdf') {
        throw new Error('Please select a valid PDF file')
      }

      // Validate file size (max 50MB)
      if (file.size > 50 * 1024 * 1024) {
        throw new Error('PDF file must be less than 50MB')
      }

      // Generate unique filename
      const fileName = `${bookId || 'temp'}_${Date.now()}.pdf`
      const filePath = `book-pdfs/${fileName}`

      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from('book-files')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        })

      if (error) {
        throw error
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('book-files')
        .getPublicUrl(filePath)

      return publicUrl

    } catch (error) {
      logger.error('PDF upload error:', error)
      throw error
    }
  }

  // ========================================
  // 📁 FILE HANDLERS
  // ========================================

  const handleImageSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setUploading(true)
    setError(null)
    setSuccess(null)
    setUploadProgress(0)

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90))
      }, 200)

      const imageUrl = await uploadImage(file)
      
      clearInterval(progressInterval)
      setUploadProgress(100)

      if (imageUrl) {
        setSuccess('Image uploaded successfully!')
        onImageUpdate?.(imageUrl)
        
        // Update book record if bookId exists
        if (bookId) {
          await supabase
            .from('books')
            .update({ cover_image: imageUrl })
            .eq('id', bookId)
        }
      }

    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to upload image')
    } finally {
      setUploading(false)
      setUploadProgress(0)
      
      // Clear messages after 3 seconds
      setTimeout(() => {
        setError(null)
        setSuccess(null)
      }, 3000)
    }
  }

  const handlePdfSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setUploading(true)
    setError(null)
    setSuccess(null)
    setUploadProgress(0)

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 5, 90))
      }, 500)

      const pdfUrl = await uploadPdf(file)
      
      clearInterval(progressInterval)
      setUploadProgress(100)

      if (pdfUrl) {
        setSuccess('PDF uploaded successfully!')
        onPdfUpdate?.(pdfUrl)
        
        // Update book record if bookId exists
        if (bookId) {
          await supabase
            .from('books')
            .update({ pdf_url: pdfUrl })
            .eq('id', bookId)
        }
      }

    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to upload PDF')
    } finally {
      setUploading(false)
      setUploadProgress(0)
      
      // Clear messages after 3 seconds
      setTimeout(() => {
        setError(null)
        setSuccess(null)
      }, 3000)
    }
  }

  const removeImage = async () => {
    if (!currentImage || !bookId) return

    try {
      setUploading(true)
      
      // Extract file path from URL
      const url = new URL(currentImage)
      const filePath = url.pathname.split('/').slice(-2).join('/')
      
      // Delete from storage
      await supabase.storage
        .from('book-images')
        .remove([filePath])

      // Update book record
      await supabase
        .from('books')
        .update({ cover_image: null })
        .eq('id', bookId)

      onImageUpdate?.('')
      setSuccess('Image removed successfully!')

    } catch (error) {
      setError('Failed to remove image')
    } finally {
      setUploading(false)
    }
  }

  const removePdf = async () => {
    if (!currentPdfUrl || !bookId) return

    try {
      setUploading(true)
      
      // Extract file path from URL
      const url = new URL(currentPdfUrl)
      const filePath = url.pathname.split('/').slice(-2).join('/')
      
      // Delete from storage
      await supabase.storage
        .from('book-files')
        .remove([filePath])

      // Update book record
      await supabase
        .from('books')
        .update({ pdf_url: null })
        .eq('id', bookId)

      onPdfUpdate?.('')
      setSuccess('PDF removed successfully!')

    } catch (error) {
      setError('Failed to remove PDF')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className={`bg-white rounded-lg border border-gray-200 p-6 ${className}`}>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        {t('admin.books.fileManager', 'File Manager')}
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Image Upload Section */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900">Cover Image</h4>
          
          {/* Current Image Preview */}
          {currentImage && (
            <div className="relative">
              <img
                src={currentImage}
                alt="Book cover"
                className="w-full h-48 object-cover rounded-lg border border-gray-200"
              />
              <button
                onClick={removeImage}
                disabled={uploading}
                className="absolute top-2 right-2 p-1 bg-red-600 text-white rounded-full hover:bg-red-700 disabled:opacity-50"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )}

          {/* Upload Button */}
          <button
            onClick={() => imageInputRef.current?.click()}
            disabled={uploading}
            className="w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-400 hover:text-blue-600 disabled:opacity-50 transition-colors"
          >
            {uploading ? '📤 Uploading...' : '📸 Upload Cover Image'}
          </button>

          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageSelect}
            className="hidden"
          />
        </div>

        {/* PDF Upload Section */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900">PDF File</h4>
          
          {/* Current PDF Info */}
          {currentPdfUrl && (
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <svg className="w-8 h-8 text-red-600" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z" />
                  </svg>
                  <div>
                    <p className="font-medium text-gray-900">PDF Available</p>
                    <p className="text-sm text-gray-600">Click to download</p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <a
                    href={currentPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                  >
                    View
                  </a>
                  <button
                    onClick={removePdf}
                    disabled={uploading}
                    className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700 disabled:opacity-50"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Upload Button */}
          <button
            onClick={() => pdfInputRef.current?.click()}
            disabled={uploading}
            className="w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-400 hover:text-blue-600 disabled:opacity-50 transition-colors"
          >
            {uploading ? '📤 Uploading...' : '📄 Upload PDF File'}
          </button>

          <input
            ref={pdfInputRef}
            type="file"
            accept=".pdf"
            onChange={handlePdfSelect}
            className="hidden"
          />
        </div>
      </div>

      {/* Progress Bar */}
      {uploading && uploadProgress > 0 && (
        <div className="mt-4">
          <div className="flex justify-between text-sm text-gray-600 mb-1">
            <span>Uploading...</span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Messages */}
      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-800">
          {error}
        </div>
      )}

      {success && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-800">
          {success}
        </div>
      )}

      {/* File Guidelines */}
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h5 className="font-medium text-blue-900 mb-2">File Guidelines</h5>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Images: JPG, PNG, WebP (max 5MB)</li>
          <li>• PDFs: PDF format only (max 50MB)</li>
          <li>• Recommended image size: 400x600px</li>
          <li>• Files are automatically optimized</li>
        </ul>
      </div>
    </div>
  )
}

export default BookImageManager
