/**
 * 🔄 Bulk Operations Utility
 * Handles bulk operations for books, categories, and other entities
 */

import { supabase } from '../lib/supabase'
import { Book } from '../types'
import { logger } from '../lib/logger'

// ========================================
// 📊 BULK OPERATION TYPES
// ========================================

export interface BulkOperationResult {
  success: boolean
  message: string
  processed: number
  failed: number
  errors?: string[]
}

export interface ImportResult extends BulkOperationResult {
  imported: number
  skipped: number
  duplicates: number
}

export interface ExportResult {
  success: boolean
  data?: any[]
  filename?: string
  message: string
}

// ========================================
// 📥 IMPORT OPERATIONS
// ========================================

/**
 * Import books from CSV file
 */
export async function importBooksFromCSV(file: File): Promise<ImportResult> {
  try {
    const text = await file.text()
    const lines = text.split('\n').filter(line => line.trim())
    
    if (lines.length < 2) {
      return {
        success: false,
        message: 'CSV file must contain at least a header row and one data row',
        processed: 0,
        failed: 0,
        imported: 0,
        skipped: 0,
        duplicates: 0
      }
    }

    const headers = lines[0].split(',').map(h => h.trim().toLowerCase())
    const requiredFields = ['title', 'author', 'category', 'price']
    const missingFields = requiredFields.filter(field => !headers.includes(field))

    if (missingFields.length > 0) {
      return {
        success: false,
        message: `Missing required fields: ${missingFields.join(', ')}`,
        processed: 0,
        failed: 0,
        imported: 0,
        skipped: 0,
        duplicates: 0
      }
    }

    let imported = 0
    let skipped = 0
    let duplicates = 0
    let failed = 0
    const errors: string[] = []

    for (let i = 1; i < lines.length; i++) {
      try {
        const values = lines[i].split(',').map(v => v.trim())
        const bookData: any = {}

        headers.forEach((header, index) => {
          bookData[header] = values[index] || ''
        })

        // Validate required fields
        if (!bookData.title || !bookData.author) {
          skipped++
          errors.push(`Row ${i + 1}: Missing title or author`)
          continue
        }

        // Check for duplicates
        const { data: existingBook } = await supabase
          .from('books')
          .select('id')
          .eq('title', bookData.title)
          .eq('author', bookData.author)
          .single()

        if (existingBook) {
          duplicates++
          continue
        }

        // Parse price
        const price = parseFloat(bookData.price) || 0
        
        // Create book object
        const newBook = {
          title: bookData.title,
          author: bookData.author,
          description: bookData.description || '',
          category: bookData.category || 'general',
          format: bookData.format || 'physical',
          price: {
            physical: price,
            pdf: price * 0.7, // PDF is 30% cheaper
            currency: 'MRU'
          },
          isbn: bookData.isbn || '',
          publisher: bookData.publisher || '',
          publish_date: bookData.publish_date || new Date().toISOString().split('T')[0],
          pages: parseInt(bookData.pages) || 0,
          language: bookData.language || 'en',
          availability: bookData.availability || 'in-stock',
          tags: bookData.tags ? bookData.tags.split(';') : [],
          featured: bookData.featured === 'true',
          bestseller: bookData.bestseller === 'true',
          new_release: bookData.new_release === 'true',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }

        // Insert into database
        const { error } = await supabase
          .from('books')
          .insert(newBook)

        if (error) {
          failed++
          errors.push(`Row ${i + 1}: ${error.message}`)
        } else {
          imported++
        }

      } catch (error) {
        failed++
        errors.push(`Row ${i + 1}: ${error instanceof Error ? error.message : 'Unknown error'}`)
      }
    }

    return {
      success: imported > 0,
      message: `Import completed: ${imported} imported, ${skipped} skipped, ${duplicates} duplicates, ${failed} failed`,
      processed: lines.length - 1,
      failed,
      imported,
      skipped,
      duplicates,
      errors: errors.length > 0 ? errors : undefined
    }

  } catch (error) {
    logger.error('CSV import error:', error)
    return {
      success: false,
      message: 'Failed to process CSV file',
      processed: 0,
      failed: 0,
      imported: 0,
      skipped: 0,
      duplicates: 0
    }
  }
}

/**
 * Import books from JSON file
 */
export async function importBooksFromJSON(file: File): Promise<ImportResult> {
  try {
    const text = await file.text()
    const data = JSON.parse(text)
    
    if (!Array.isArray(data)) {
      return {
        success: false,
        message: 'JSON file must contain an array of books',
        processed: 0,
        failed: 0,
        imported: 0,
        skipped: 0,
        duplicates: 0
      }
    }

    let imported = 0
    let skipped = 0
    let duplicates = 0
    let failed = 0
    const errors: string[] = []

    for (let i = 0; i < data.length; i++) {
      try {
        const bookData = data[i]

        // Validate required fields
        if (!bookData.title || !bookData.author) {
          skipped++
          errors.push(`Book ${i + 1}: Missing title or author`)
          continue
        }

        // Check for duplicates
        const { data: existingBook } = await supabase
          .from('books')
          .select('id')
          .eq('title', bookData.title)
          .eq('author', bookData.author)
          .single()

        if (existingBook) {
          duplicates++
          continue
        }

        // Insert into database
        const { error } = await supabase
          .from('books')
          .insert({
            ...bookData,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })

        if (error) {
          failed++
          errors.push(`Book ${i + 1}: ${error.message}`)
        } else {
          imported++
        }

      } catch (error) {
        failed++
        errors.push(`Book ${i + 1}: ${error instanceof Error ? error.message : 'Unknown error'}`)
      }
    }

    return {
      success: imported > 0,
      message: `Import completed: ${imported} imported, ${skipped} skipped, ${duplicates} duplicates, ${failed} failed`,
      processed: data.length,
      failed,
      imported,
      skipped,
      duplicates,
      errors: errors.length > 0 ? errors : undefined
    }

  } catch (error) {
    logger.error('JSON import error:', error)
    return {
      success: false,
      message: 'Failed to process JSON file',
      processed: 0,
      failed: 0,
      imported: 0,
      skipped: 0,
      duplicates: 0
    }
  }
}

// ========================================
// 📤 EXPORT OPERATIONS
// ========================================

/**
 * Export books to CSV format
 */
export async function exportBooksToCSV(bookIds?: string[]): Promise<ExportResult> {
  try {
    let query = supabase.from('books').select('*')
    
    if (bookIds && bookIds.length > 0) {
      query = query.in('id', bookIds)
    }

    const { data: books, error } = await query

    if (error) {
      return {
        success: false,
        message: `Failed to fetch books: ${error.message}`
      }
    }

    if (!books || books.length === 0) {
      return {
        success: false,
        message: 'No books found to export'
      }
    }

    // Create CSV headers
    const headers = [
      'title', 'author', 'description', 'category', 'format',
      'price', 'isbn', 'publisher', 'publish_date', 'pages',
      'language', 'availability', 'tags', 'featured', 'bestseller', 'new_release'
    ]

    // Create CSV content
    const csvContent = [
      headers.join(','),
      ...books.map(book => [
        `"${book.title || ''}"`,
        `"${book.author || ''}"`,
        `"${book.description || ''}"`,
        book.category || '',
        book.format || '',
        book.price?.physical || 0,
        book.isbn || '',
        book.publisher || '',
        book.publish_date || '',
        book.pages || 0,
        book.language || '',
        book.availability || '',
        Array.isArray(book.tags) ? book.tags.join(';') : '',
        book.featured || false,
        book.bestseller || false,
        book.new_release || false
      ].join(','))
    ].join('\n')

    const filename = `books_export_${new Date().toISOString().split('T')[0]}.csv`

    return {
      success: true,
      data: [csvContent],
      filename,
      message: `Successfully exported ${books.length} books to CSV`
    }

  } catch (error) {
    logger.error('CSV export error:', error)
    return {
      success: false,
      message: 'Failed to export books to CSV'
    }
  }
}

/**
 * Export books to JSON format
 */
export async function exportBooksToJSON(bookIds?: string[]): Promise<ExportResult> {
  try {
    let query = supabase.from('books').select('*')
    
    if (bookIds && bookIds.length > 0) {
      query = query.in('id', bookIds)
    }

    const { data: books, error } = await query

    if (error) {
      return {
        success: false,
        message: `Failed to fetch books: ${error.message}`
      }
    }

    if (!books || books.length === 0) {
      return {
        success: false,
        message: 'No books found to export'
      }
    }

    const filename = `books_export_${new Date().toISOString().split('T')[0]}.json`

    return {
      success: true,
      data: books,
      filename,
      message: `Successfully exported ${books.length} books to JSON`
    }

  } catch (error) {
    logger.error('JSON export error:', error)
    return {
      success: false,
      message: 'Failed to export books to JSON'
    }
  }
}

// ========================================
// 🔄 BULK UPDATE OPERATIONS
// ========================================

/**
 * Bulk update book properties
 */
export async function bulkUpdateBooks(
  bookIds: string[],
  updates: Partial<Book>
): Promise<BulkOperationResult> {
  try {
    if (bookIds.length === 0) {
      return {
        success: false,
        message: 'No books selected for update',
        processed: 0,
        failed: 0
      }
    }

    const { error } = await supabase
      .from('books')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .in('id', bookIds)

    if (error) {
      return {
        success: false,
        message: `Failed to update books: ${error.message}`,
        processed: 0,
        failed: bookIds.length
      }
    }

    return {
      success: true,
      message: `Successfully updated ${bookIds.length} books`,
      processed: bookIds.length,
      failed: 0
    }

  } catch (error) {
    logger.error('Bulk update error:', error)
    return {
      success: false,
      message: 'Failed to update books',
      processed: 0,
      failed: bookIds.length
    }
  }
}

/**
 * Bulk delete books
 */
export async function bulkDeleteBooks(bookIds: string[]): Promise<BulkOperationResult> {
  try {
    if (bookIds.length === 0) {
      return {
        success: false,
        message: 'No books selected for deletion',
        processed: 0,
        failed: 0
      }
    }

    const { error } = await supabase
      .from('books')
      .delete()
      .in('id', bookIds)

    if (error) {
      return {
        success: false,
        message: `Failed to delete books: ${error.message}`,
        processed: 0,
        failed: bookIds.length
      }
    }

    return {
      success: true,
      message: `Successfully deleted ${bookIds.length} books`,
      processed: bookIds.length,
      failed: 0
    }

  } catch (error) {
    logger.error('Bulk delete error:', error)
    return {
      success: false,
      message: 'Failed to delete books',
      processed: 0,
      failed: bookIds.length
    }
  }
}

/**
 * Bulk feature/unfeature books
 */
export async function bulkFeatureBooks(
  bookIds: string[],
  featured: boolean
): Promise<BulkOperationResult> {
  return bulkUpdateBooks(bookIds, { featured })
}

/**
 * Bulk change book availability
 */
export async function bulkChangeAvailability(
  bookIds: string[],
  availability: string
): Promise<BulkOperationResult> {
  return bulkUpdateBooks(bookIds, { availability })
}

/**
 * Bulk change book category
 */
export async function bulkChangeCategory(
  bookIds: string[],
  category: string
): Promise<BulkOperationResult> {
  return bulkUpdateBooks(bookIds, { category })
}

// ========================================
// 🔧 UTILITY FUNCTIONS
// ========================================

/**
 * Download file helper
 */
export function downloadFile(content: string, filename: string, mimeType: string = 'text/plain') {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/**
 * Download JSON file
 */
export function downloadJSON(data: any, filename: string) {
  const content = JSON.stringify(data, null, 2)
  downloadFile(content, filename, 'application/json')
}

/**
 * Download CSV file
 */
export function downloadCSV(content: string, filename: string) {
  downloadFile(content, filename, 'text/csv')
}
