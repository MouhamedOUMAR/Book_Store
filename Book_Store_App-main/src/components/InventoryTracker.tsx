/**
 * 📦 Inventory Tracker Component
 * Manages book availability and stock levels
 */

import React, { useState, useEffect } from 'react'
import { useTranslationContent } from '../hooks/useTranslationContent'
import { supabase } from '../lib/supabase'

interface InventoryData {
  physical_stock: number
  pdf_available: boolean
  availability: 'in-stock' | 'out-of-stock' | 'pre-order' | 'discontinued'
  low_stock_threshold: number
  reorder_point: number
  supplier_info?: string
  last_restocked?: string
  notes?: string
}

interface InventoryTrackerProps {
  bookId?: string
  currentInventory?: InventoryData
  onInventoryUpdate?: (inventory: InventoryData) => void
  className?: string
}

export const InventoryTracker: React.FC<InventoryTrackerProps> = ({
  bookId,
  currentInventory,
  onInventoryUpdate,
  className = ''
}) => {
  const [inventory, setInventory] = useState<InventoryData>({
    physical_stock: currentInventory?.physical_stock || 0,
    pdf_available: currentInventory?.pdf_available || true,
    availability: currentInventory?.availability || 'in-stock',
    low_stock_threshold: currentInventory?.low_stock_threshold || 5,
    reorder_point: currentInventory?.reorder_point || 10,
    supplier_info: currentInventory?.supplier_info || '',
    last_restocked: currentInventory?.last_restocked || '',
    notes: currentInventory?.notes || ''
  })
  
  const [stockHistory, setStockHistory] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const { t } = useTranslationContent()

  // ========================================
  // 📊 STOCK CALCULATIONS
  // ========================================

  const getStockStatus = () => {
    if (inventory.physical_stock === 0) return { status: 'out-of-stock', color: 'red', icon: '❌' }
    if (inventory.physical_stock <= inventory.low_stock_threshold) return { status: 'low-stock', color: 'yellow', icon: '⚠️' }
    if (inventory.physical_stock <= inventory.reorder_point) return { status: 'reorder-needed', color: 'orange', icon: '📦' }
    return { status: 'in-stock', color: 'green', icon: '✅' }
  }

  const stockStatus = getStockStatus()

  // ========================================
  // 🔄 INVENTORY OPERATIONS
  // ========================================

  const adjustStock = async (adjustment: number, reason: string) => {
    const newStock = Math.max(0, inventory.physical_stock + adjustment)
    const newAvailability = newStock > 0 ? 'in-stock' : 'out-of-stock'
    
    setInventory(prev => ({
      ...prev,
      physical_stock: newStock,
      availability: newAvailability
    }))

    // Record stock movement
    if (bookId) {
      try {
        await supabase.from('stock_movements').insert({
          book_id: bookId,
          movement_type: adjustment > 0 ? 'increase' : 'decrease',
          quantity: Math.abs(adjustment),
          reason,
          previous_stock: inventory.physical_stock,
          new_stock: newStock,
          created_at: new Date().toISOString()
        })
      } catch (error) {
        console.error('Failed to record stock movement:', error)
      }
    }
  }

  const restockItem = async (quantity: number) => {
    await adjustStock(quantity, 'Restock')
    setInventory(prev => ({
      ...prev,
      last_restocked: new Date().toISOString().split('T')[0]
    }))
    setMessage({ type: 'success', text: `Added ${quantity} units to stock` })
  }

  const sellItem = async (quantity: number) => {
    if (quantity > inventory.physical_stock) {
      setMessage({ type: 'error', text: 'Insufficient stock for sale' })
      return
    }
    await adjustStock(-quantity, 'Sale')
    setMessage({ type: 'success', text: `Sold ${quantity} units` })
  }

  const saveInventory = async () => {
    setLoading(true)
    setMessage(null)

    try {
      if (bookId) {
        const { error } = await supabase
          .from('books')
          .update({ 
            inventory: inventory,
            availability: inventory.availability,
            updated_at: new Date().toISOString()
          })
          .eq('id', bookId)

        if (error) throw error
      }

      onInventoryUpdate?.(inventory)
      setMessage({ type: 'success', text: 'Inventory updated successfully!' })

    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error instanceof Error ? error.message : 'Failed to update inventory' 
      })
    } finally {
      setLoading(false)
      setTimeout(() => setMessage(null), 3000)
    }
  }

  // ========================================
  // 📈 LOAD STOCK HISTORY
  // ========================================

  useEffect(() => {
    const loadStockHistory = async () => {
      if (!bookId) return

      try {
        const { data, error } = await supabase
          .from('stock_movements')
          .select('*')
          .eq('book_id', bookId)
          .order('created_at', { ascending: false })
          .limit(10)

        if (!error && data) {
          setStockHistory(data)
        }
      } catch (error) {
        console.error('Failed to load stock history:', error)
      }
    }

    loadStockHistory()
  }, [bookId])

  return (
    <div className={`bg-white rounded-lg border border-gray-200 p-6 ${className}`}>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        {t('admin.books.inventoryTracker', 'Inventory Tracker')}
      </h3>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Current Stock Status */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900">Current Stock</h4>
          
          {/* Stock Level Display */}
          <div className={`p-4 rounded-lg border-2 ${
            stockStatus.color === 'red' ? 'border-red-200 bg-red-50' :
            stockStatus.color === 'yellow' ? 'border-yellow-200 bg-yellow-50' :
            stockStatus.color === 'orange' ? 'border-orange-200 bg-orange-50' :
            'border-green-200 bg-green-50'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-2xl">{stockStatus.icon}</span>
                  <div>
                    <p className="font-semibold text-lg">{inventory.physical_stock} units</p>
                    <p className={`text-sm capitalize ${
                      stockStatus.color === 'red' ? 'text-red-700' :
                      stockStatus.color === 'yellow' ? 'text-yellow-700' :
                      stockStatus.color === 'orange' ? 'text-orange-700' :
                      'text-green-700'
                    }`}>
                      {stockStatus.status.replace('-', ' ')}
                    </p>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">PDF Available</p>
                <p className={`font-medium ${inventory.pdf_available ? 'text-green-600' : 'text-red-600'}`}>
                  {inventory.pdf_available ? 'Yes' : 'No'}
                </p>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                const quantity = prompt('Enter quantity to add:')
                if (quantity && !isNaN(Number(quantity))) {
                  restockItem(Number(quantity))
                }
              }}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              📦 Restock
            </button>
            <button
              onClick={() => {
                const quantity = prompt('Enter quantity sold:')
                if (quantity && !isNaN(Number(quantity))) {
                  sellItem(Number(quantity))
                }
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              💰 Record Sale
            </button>
          </div>

          {/* Availability Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Availability Status
            </label>
            <select
              value={inventory.availability}
              onChange={(e) => setInventory(prev => ({ 
                ...prev, 
                availability: e.target.value as any 
              }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="in-stock">✅ In Stock</option>
              <option value="out-of-stock">❌ Out of Stock</option>
              <option value="pre-order">📅 Pre-order</option>
              <option value="discontinued">🚫 Discontinued</option>
            </select>
          </div>

          {/* PDF Availability */}
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="pdf-available"
              checked={inventory.pdf_available}
              onChange={(e) => setInventory(prev => ({ 
                ...prev, 
                pdf_available: e.target.checked 
              }))}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <label htmlFor="pdf-available" className="text-sm font-medium text-gray-700">
              PDF version available
            </label>
          </div>
        </div>

        {/* Inventory Settings */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900">Inventory Settings</h4>
          
          {/* Stock Thresholds */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Low Stock Alert
              </label>
              <input
                type="number"
                value={inventory.low_stock_threshold}
                onChange={(e) => setInventory(prev => ({ 
                  ...prev, 
                  low_stock_threshold: parseInt(e.target.value) || 0 
                }))}
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="5"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Reorder Point
              </label>
              <input
                type="number"
                value={inventory.reorder_point}
                onChange={(e) => setInventory(prev => ({ 
                  ...prev, 
                  reorder_point: parseInt(e.target.value) || 0 
                }))}
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="10"
              />
            </div>
          </div>

          {/* Supplier Information */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Supplier Information
            </label>
            <input
              type="text"
              value={inventory.supplier_info}
              onChange={(e) => setInventory(prev => ({ 
                ...prev, 
                supplier_info: e.target.value 
              }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Supplier name or contact"
            />
          </div>

          {/* Last Restocked */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Last Restocked
            </label>
            <input
              type="date"
              value={inventory.last_restocked}
              onChange={(e) => setInventory(prev => ({ 
                ...prev, 
                last_restocked: e.target.value 
              }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notes
            </label>
            <textarea
              value={inventory.notes}
              onChange={(e) => setInventory(prev => ({ 
                ...prev, 
                notes: e.target.value 
              }))}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Additional notes about this item..."
            />
          </div>
        </div>
      </div>

      {/* Stock Movement History */}
      {stockHistory.length > 0 && (
        <div className="mt-6">
          <h4 className="font-medium text-gray-900 mb-3">Recent Stock Movements</h4>
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="space-y-2">
              {stockHistory.slice(0, 5).map((movement, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-2">
                    <span className={movement.movement_type === 'increase' ? 'text-green-600' : 'text-red-600'}>
                      {movement.movement_type === 'increase' ? '📈' : '📉'}
                    </span>
                    <span>{movement.reason}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={movement.movement_type === 'increase' ? 'text-green-600' : 'text-red-600'}>
                      {movement.movement_type === 'increase' ? '+' : '-'}{movement.quantity}
                    </span>
                    <span className="text-gray-500">
                      {new Date(movement.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
        <div className="text-sm text-gray-600">
          {stockStatus.status === 'low-stock' && '⚠️ Low stock alert!'}
          {stockStatus.status === 'reorder-needed' && '📦 Reorder recommended'}
          {stockStatus.status === 'out-of-stock' && '❌ Out of stock!'}
        </div>
        
        <button
          onClick={saveInventory}
          disabled={loading}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {loading ? 'Saving...' : 'Save Inventory'}
        </button>
      </div>

      {/* Messages */}
      {message && (
        <div className={`mt-4 p-3 rounded-lg ${
          message.type === 'success' 
            ? 'bg-green-50 text-green-800 border border-green-200' 
            : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {message.text}
        </div>
      )}
    </div>
  )
}

export default InventoryTracker
