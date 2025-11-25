import { useState, useEffect } from 'react'
import { CategoriesService } from '../lib/database'
import { Category } from '../types'

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await CategoriesService.getCategories()
        setCategories(data)
      } catch (err) {
        console.error('Error fetching categories:', err)
        setError(err instanceof Error ? err.message : 'Failed to fetch categories')
        // Fallback to empty array on error
        setCategories([])
      } finally {
        setLoading(false)
      }
    }

    fetchCategories()
  }, [])

  return { categories, loading, error, refetch: () => fetchCategories() }
}

export function useCategory(id: string) {
  const [category, setCategory] = useState<Category | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchCategory = async () => {
      if (!id) return

      try {
        setLoading(true)
        setError(null)
        const data = await CategoriesService.getCategoryById(id)
        setCategory(data)
      } catch (err) {
        console.error('Error fetching category:', err)
        setError(err instanceof Error ? err.message : 'Failed to fetch category')
        setCategory(null)
      } finally {
        setLoading(false)
      }
    }

    fetchCategory()
  }, [id])

  return { category, loading, error }
}
