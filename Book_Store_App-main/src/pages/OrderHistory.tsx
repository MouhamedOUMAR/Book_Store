import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Order } from '../types'
import { OrdersService } from '../lib/database'
import { useTranslationContent } from '../hooks/useTranslationContent'
import { currencyManager } from '../lib/currency'
import { DynamicTranslation } from '../components/DynamicTranslation'

export default function OrderHistory() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState<'date' | 'amount' | 'status'>('date')
  const { t } = useTranslationContent()

  useEffect(() => {
    let isMounted = true

    const loadOrders = async () => {
      try {
        setLoading(true)
        setError(null)
        
        // For now, we'll use mock data since we need a user ID
        // In a real implementation, this would be: const userOrders = await OrdersService.getUserOrders(userId)
        const mockOrders: Order[] = [
          {
            id: 'order-1',
            userId: 'user-123',
            items: [
              {
                bookId: 'book-1',
                bookTitle: 'The Art of Programming',
                format: 'physical',
                quantity: 1,
                unitPrice: 29.99,
                totalPrice: 29.99
              }
            ],
            total: 29.99,
            currency: 'USD',
            status: 'delivered',
            contactInfo: {
              name: 'John Doe',
              phone: '+1234567890',
              email: 'john@example.com',
              address: '123 Main St, City, Country'
            },
            whatsappMessage: 'Order for The Art of Programming',
            createdAt: '2024-01-10T10:30:00Z',
            updatedAt: '2024-01-15T14:45:00Z',
            estimatedDelivery: '2024-01-15'
          },
          {
            id: 'order-2',
            userId: 'user-123',
            items: [
              {
                bookId: 'book-2',
                bookTitle: 'Business Strategy Mastery',
                format: 'pdf',
                quantity: 1,
                unitPrice: 24.99,
                totalPrice: 24.99
              },
              {
                bookId: 'book-3',
                bookTitle: 'L\'Histoire de la Littérature Française',
                format: 'physical',
                quantity: 2,
                unitPrice: 39.99,
                totalPrice: 79.98
              }
            ],
            total: 104.97,
            currency: 'USD',
            status: 'processing',
            contactInfo: {
              name: 'John Doe',
              phone: '+1234567890',
              email: 'john@example.com',
              address: '123 Main St, City, Country'
            },
            whatsappMessage: 'Bulk order for multiple books',
            createdAt: '2024-01-20T15:20:00Z',
            updatedAt: '2024-01-20T16:00:00Z',
            estimatedDelivery: '2024-01-25'
          }
        ]

        if (isMounted) {
          setOrders(mockOrders)
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Failed to load orders')
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadOrders()
  }, [])

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'confirmed': return 'bg-blue-100 text-blue-800'
      case 'processing': return 'bg-purple-100 text-purple-800'
      case 'shipped': return 'bg-indigo-100 text-indigo-800'
      case 'delivered': return 'bg-green-100 text-green-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: Order['status']) => {
    switch (status) {
      case 'pending': return '📋'
      case 'confirmed': return '✅'
      case 'processing': return '⚙️'
      case 'shipped': return '🚚'
      case 'delivered': return '🎉'
      case 'cancelled': return '❌'
      default: return '📦'
    }
  }

  const filteredOrders = orders
    .filter(order => {
      if (filterStatus !== 'all' && order.status !== filterStatus) return false
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase()
        return (
          order.id.toLowerCase().includes(searchLower) ||
          order.items.some(item => item.bookTitle.toLowerCase().includes(searchLower)) ||
          order.contactInfo.name.toLowerCase().includes(searchLower)
        )
      }
      return true
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        case 'amount':
          return b.total - a.total
        case 'status':
          return a.status.localeCompare(b.status)
        default:
          return 0
      }
    })

  const handleReorder = (order: Order) => {
    // In a real implementation, this would add items to cart or redirect to checkout
    console.log('Reordering:', order)
    // You could implement a cart system here
  }

  if (loading) {
    return (
      <div className="min-h-screen pt-20 bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-lg shadow p-6">
                  <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
                  <div className="space-y-2">
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pt-20 bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {t('order.history.title', 'Order History')}
          </h1>
          <p className="text-gray-600">
            {t('order.history.subtitle', 'Track your orders and manage your purchases')}
          </p>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="grid md:grid-cols-3 gap-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('order.history.search', 'Search Orders')}
              </label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t('order.history.searchPlaceholder', 'Search by order ID, book title, or name...')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('order.history.status', 'Status')}
              </label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">{t('order.history.allStatuses', 'All Statuses')}</option>
                <option value="pending">{t('order.status.pending', 'Pending')}</option>
                <option value="confirmed">{t('order.status.confirmed', 'Confirmed')}</option>
                <option value="processing">{t('order.status.processing', 'Processing')}</option>
                <option value="shipped">{t('order.status.shipped', 'Shipped')}</option>
                <option value="delivered">{t('order.status.delivered', 'Delivered')}</option>
                <option value="cancelled">{t('order.status.cancelled', 'Cancelled')}</option>
              </select>
            </div>

            {/* Sort By */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('order.history.sortBy', 'Sort By')}
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="date">{t('order.history.sortDate', 'Date (Newest)')}</option>
                <option value="amount">{t('order.history.sortAmount', 'Amount (High to Low)')}</option>
                <option value="status">{t('order.history.sortStatus', 'Status')}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                <span className="text-red-600 text-lg">⚠️</span>
              </div>
              <div>
                <h3 className="text-red-800 font-semibold">
                  {t('order.history.error', 'Error Loading Orders')}
                </h3>
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Orders List */}
        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-gray-400 text-2xl">📦</span>
            </div>
            <h3 className="text-gray-900 font-semibold text-lg mb-2">
              {t('order.history.noOrders', 'No Orders Found')}
            </h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || filterStatus !== 'all' 
                ? t('order.history.noOrdersFiltered', 'No orders match your current filters')
                : t('order.history.noOrdersYet', 'You haven\'t placed any orders yet')
              }
            </p>
            <Link
              to="/books"
              className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              {t('order.history.browseBooks', 'Browse Books')}
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <div key={order.id} className="bg-white rounded-lg shadow-sm overflow-hidden">
                {/* Order Header */}
                <div className="p-6 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                        <span className="mr-1">{getStatusIcon(order.status)}</span>
                        {t(`order.status.${order.status}`, order.status)}
                      </div>
                      <div className="text-sm text-gray-500">
                        {t('order.history.orderId', 'Order ID')}: {order.id}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-gray-900">
                        {currencyManager.formatPrice({ amount: order.total, currency: order.currency as any }, 'MRU').formatted}
                      </div>
                      <div className="text-sm text-gray-500">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Order Items */}
                <div className="p-6">
                  <div className="space-y-3 mb-4">
                    {order.items.map((item, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center">
                            <span className="text-gray-500 text-sm">
                              {item.format === 'physical' ? '📚' : '📄'}
                            </span>
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">{item.bookTitle}</div>
                            <div className="text-sm text-gray-500">
                              {item.quantity}x {item.format}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium text-gray-900">
                            {currencyManager.formatPrice({ amount: item.totalPrice, currency: order.currency as any }, 'MRU').formatted}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Order Actions */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    <div className="text-sm text-gray-500">
                      {order.items.length} {t('order.history.items', 'items')} • 
                      {t('order.history.estimatedDelivery', 'Estimated Delivery')}: {
                        order.estimatedDelivery ? 
                          new Date(order.estimatedDelivery).toLocaleDateString() : 
                          t('order.history.toBeAnnounced', 'To be announced')
                      }
                    </div>
                    <div className="flex items-center space-x-3">
                      <Link
                        to={`/orders/${order.id}/tracking`}
                        className="px-4 py-2 text-blue-600 border border-blue-600 rounded-lg font-medium hover:bg-blue-50 transition-colors"
                      >
                        {t('order.history.track', 'Track Order')}
                      </Link>
                      {order.status === 'delivered' && (
                        <button
                          onClick={() => handleReorder(order)}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
                        >
                          {t('order.history.reorder', 'Reorder')}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Summary Stats */}
        {filteredOrders.length > 0 && (
          <div className="mt-8 bg-white rounded-lg shadow-sm p-6">
            <h3 className="font-semibold text-lg text-gray-900 mb-4">
              {t('order.history.summary', 'Order Summary')}
            </h3>
            <div className="grid md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-blue-600">{filteredOrders.length}</div>
                <div className="text-sm text-gray-500">{t('order.history.totalOrders', 'Total Orders')}</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {filteredOrders.filter(o => o.status === 'delivered').length}
                </div>
                <div className="text-sm text-gray-500">{t('order.history.delivered', 'Delivered')}</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-600">
                  {filteredOrders.filter(o => ['pending', 'confirmed', 'processing', 'shipped'].includes(o.status)).length}
                </div>
                <div className="text-sm text-gray-500">{t('order.history.active', 'Active')}</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-600">
                  {currencyManager.formatPrice({ 
                    amount: filteredOrders.reduce((sum, o) => sum + o.total, 0), 
                    currency: 'USD' 
                  }, 'MRU').formatted}
                </div>
                <div className="text-sm text-gray-500">{t('order.history.totalSpent', 'Total Spent')}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
} 