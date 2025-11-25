import React, { useState, useEffect } from 'react'
import { Order } from '../types'
import { OrdersService } from '../lib/database'
import { RealtimeService } from '../lib/database'
import { useTranslationContent } from '../hooks/useTranslationContent'

interface OrderTrackingProps {
  orderId: string
  className?: string
}

interface OrderStatus {
  status: Order['status']
  label: string
  description: string
  icon: string
  color: string
  completed: boolean
}

const OrderTracking: React.FC<OrderTrackingProps> = ({ orderId, className = '' }) => {
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { t } = useTranslationContent()

  const orderStatuses: OrderStatus[] = [
    {
      status: 'pending',
      label: t('order.status.pending', 'Order Pending'),
      description: t('order.status.pendingDesc', 'Your order has been received and is being reviewed'),
      icon: '📋',
      color: 'bg-yellow-500',
      completed: false
    },
    {
      status: 'confirmed',
      label: t('order.status.confirmed', 'Order Confirmed'),
      description: t('order.status.confirmedDesc', 'Your order has been confirmed and is being prepared'),
      icon: '✅',
      color: 'bg-green-500',
      completed: false
    },
    {
      status: 'processing',
      label: t('order.status.processing', 'Processing'),
      description: t('order.status.processingDesc', 'Your order is being processed and prepared for delivery'),
      icon: '⚙️',
      color: 'bg-blue-500',
      completed: false
    },
    {
      status: 'shipped',
      label: t('order.status.shipped', 'Shipped'),
      description: t('order.status.shippedDesc', 'Your order has been shipped and is on its way'),
      icon: '🚚',
      color: 'bg-purple-500',
      completed: false
    },
    {
      status: 'delivered',
      label: t('order.status.delivered', 'Delivered'),
      description: t('order.status.deliveredDesc', 'Your order has been successfully delivered'),
      icon: '🎉',
      color: 'bg-green-600',
      completed: false
    }
  ]

  useEffect(() => {
    let isMounted = true
    let orderSubscription: string | null = null

    const loadOrder = async () => {
      try {
        setLoading(true)
        setError(null)
        
        // For now, we'll use mock data since we need to implement getOrderById
        // In a real implementation, this would be: const orderData = await OrdersService.getOrderById(orderId)
        const mockOrder: Order = {
          id: orderId,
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
          status: 'processing',
          contactInfo: {
            name: 'John Doe',
            phone: '+1234567890',
            email: 'john@example.com',
            address: '123 Main St, City, Country'
          },
          whatsappMessage: 'Order for The Art of Programming',
          createdAt: '2024-01-15T10:30:00Z',
          updatedAt: '2024-01-15T14:45:00Z',
          estimatedDelivery: '2024-01-20'
        }

        if (isMounted) {
          setOrder(mockOrder)
        }

        // Subscribe to real-time order updates
        orderSubscription = RealtimeService.subscribeToOrders((payload) => {
          if (isMounted && payload.new?.id === orderId) {
            setOrder(prevOrder => prevOrder ? { ...prevOrder, ...payload.new } : null)
          }
        })

      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Failed to load order')
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadOrder()

    return () => {
      isMounted = false
      if (orderSubscription) {
        RealtimeService.unsubscribeFromOrders()
      }
    }
  }, [orderId])

  if (loading) {
    return (
      <div className={`animate-pulse ${className}`}>
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center space-x-4">
                <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className={`bg-red-50 border border-red-200 rounded-xl p-6 ${className}`}>
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
            <span className="text-red-600 text-lg">⚠️</span>
          </div>
          <div>
            <h3 className="text-red-800 font-semibold">
              {t('order.tracking.error', 'Error Loading Order')}
            </h3>
            <p className="text-red-600 text-sm">
              {error || t('order.tracking.notFound', 'Order not found')}
            </p>
          </div>
        </div>
      </div>
    )
  }

  const currentStatusIndex = orderStatuses.findIndex(status => status.status === order.status)
  const isCancelled = order.status === 'cancelled'

  return (
    <div className={`bg-white rounded-xl shadow-lg overflow-hidden ${className}`}>
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">
              {t('order.tracking.title', 'Order Tracking')}
            </h2>
            <p className="text-blue-100 mt-1">
              {t('order.tracking.orderId', 'Order ID')}: {order.id}
            </p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">
              {order.currency} {order.total.toFixed(2)}
            </div>
            <div className="text-blue-100 text-sm">
              {order.items.length} {t('order.tracking.items', 'items')}
            </div>
          </div>
        </div>
      </div>

      {/* Status Timeline */}
      <div className="p-6">
        {isCancelled ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-red-600 text-2xl">❌</span>
            </div>
            <h3 className="text-red-800 font-semibold text-lg mb-2">
              {t('order.status.cancelled', 'Order Cancelled')}
            </h3>
            <p className="text-red-600">
              {t('order.status.cancelledDesc', 'This order has been cancelled')}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {orderStatuses.map((status, index) => {
              const isCompleted = index <= currentStatusIndex
              const isCurrent = index === currentStatusIndex
              
              return (
                <div key={status.status} className="flex items-start space-x-4">
                  {/* Status Icon */}
                  <div className={`relative flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${
                    isCompleted ? status.color : 'bg-gray-200'
                  } ${isCurrent ? 'ring-4 ring-blue-200 animate-pulse' : ''}`}>
                    <span className="text-white text-lg">{status.icon}</span>
                    {isCompleted && (
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs">✓</span>
                      </div>
                    )}
                  </div>

                  {/* Status Content */}
                  <div className="flex-1 min-w-0">
                    <h3 className={`font-semibold text-lg ${
                      isCompleted ? 'text-gray-900' : 'text-gray-500'
                    }`}>
                      {status.label}
                    </h3>
                    <p className={`text-sm mt-1 ${
                      isCompleted ? 'text-gray-600' : 'text-gray-400'
                    }`}>
                      {status.description}
                    </p>
                    
                    {/* Current Status Details */}
                    {isCurrent && (
                      <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-blue-800 font-medium">
                            {t('order.tracking.estimatedDelivery', 'Estimated Delivery')}:
                          </span>
                          <span className="text-blue-600">
                            {order.estimatedDelivery ? 
                              new Date(order.estimatedDelivery).toLocaleDateString() : 
                              t('order.tracking.toBeAnnounced', 'To be announced')
                            }
                          </span>
                        </div>
                        {order.notes && (
                          <div className="mt-2 text-sm text-blue-700">
                            <span className="font-medium">Note:</span> {order.notes}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Timeline Line */}
                  {index < orderStatuses.length - 1 && (
                    <div className={`absolute left-6 w-0.5 h-12 ${
                      isCompleted ? 'bg-green-500' : 'bg-gray-200'
                    }`} style={{ top: '48px' }}></div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {/* Order Details */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <h3 className="font-semibold text-lg text-gray-900 mb-4">
            {t('order.tracking.orderDetails', 'Order Details')}
          </h3>
          
          <div className="grid md:grid-cols-2 gap-6">
            {/* Contact Information */}
            <div>
              <h4 className="font-medium text-gray-700 mb-3">
                {t('order.tracking.contactInfo', 'Contact Information')}
              </h4>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="text-gray-500">{t('order.tracking.name', 'Name')}:</span>
                  <span className="ml-2 text-gray-900">{order.contactInfo.name}</span>
                </div>
                <div>
                  <span className="text-gray-500">{t('order.tracking.phone', 'Phone')}:</span>
                  <span className="ml-2 text-gray-900">{order.contactInfo.phone}</span>
                </div>
                {order.contactInfo.email && (
                  <div>
                    <span className="text-gray-500">{t('order.tracking.email', 'Email')}:</span>
                    <span className="ml-2 text-gray-900">{order.contactInfo.email}</span>
                  </div>
                )}
                {order.contactInfo.address && (
                  <div>
                    <span className="text-gray-500">{t('order.tracking.address', 'Address')}:</span>
                    <span className="ml-2 text-gray-900">{order.contactInfo.address}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Order Items */}
            <div>
              <h4 className="font-medium text-gray-700 mb-3">
                {t('order.tracking.items', 'Items')}
              </h4>
              <div className="space-y-2">
                {order.items.map((item, index) => (
                  <div key={index} className="flex items-center justify-between text-sm">
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900 truncate">
                        {item.bookTitle}
                      </div>
                      <div className="text-gray-500">
                        {item.quantity}x {item.format}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium text-gray-900">
                        {order.currency} {item.totalPrice.toFixed(2)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 pt-6 border-t border-gray-200 flex flex-col sm:flex-row gap-3">
          <button className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors">
            {t('order.tracking.contactSupport', 'Contact Support')}
          </button>
          <button className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors">
            {t('order.tracking.downloadInvoice', 'Download Invoice')}
          </button>
        </div>
      </div>
    </div>
  )
}

export default OrderTracking 