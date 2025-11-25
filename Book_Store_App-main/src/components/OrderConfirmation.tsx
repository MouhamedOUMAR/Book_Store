import React, { useState, useEffect } from 'react'
import { Order, OrderItem } from '../types'
import { OrdersService } from '../lib/database'
import { useTranslationContent } from '../hooks/useTranslationContent'
import { currencyManager } from '../lib/currency'

interface OrderConfirmationProps {
  orderId: string
  onConfirm?: (order: Order) => void
  onCancel?: () => void
  className?: string
}

interface PaymentMethod {
  id: string
  name: string
  description: string
  icon: string
  available: boolean
}

export default function OrderConfirmation({ orderId, onConfirm, onCancel, className = '' }: OrderConfirmationProps) {
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('')
  const [deliveryDate, setDeliveryDate] = useState<string>('')
  const [notes, setNotes] = useState('')
  const [isConfirming, setIsConfirming] = useState(false)
  const { t } = useTranslationContent()

  const paymentMethods: PaymentMethod[] = [
    {
      id: 'whatsapp',
      name: t('order.confirmation.whatsappPayment', 'WhatsApp Payment'),
      description: t('order.confirmation.whatsappPaymentDesc', 'Pay via WhatsApp with cash or bank transfer'),
      icon: '💬',
      available: true
    },
    {
      id: 'cash',
      name: t('order.confirmation.cashOnDelivery', 'Cash on Delivery'),
      description: t('order.confirmation.cashOnDeliveryDesc', 'Pay with cash when your order is delivered'),
      icon: '💵',
      available: true
    },
    {
      id: 'bank',
      name: t('order.confirmation.bankTransfer', 'Bank Transfer'),
      description: t('order.confirmation.bankTransferDesc', 'Transfer money directly to our bank account'),
      icon: '🏦',
      available: true
    }
  ]

  useEffect(() => {
    let isMounted = true

    const loadOrder = async () => {
      try {
        setLoading(true)
        setError(null)
        
        // For now, we'll use mock data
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
            },
            {
              bookId: 'book-2',
              bookTitle: 'Business Strategy Mastery',
              format: 'pdf',
              quantity: 1,
              unitPrice: 24.99,
              totalPrice: 24.99
            }
          ],
          total: 54.98,
          currency: 'USD',
          status: 'pending',
          contactInfo: {
            name: 'John Doe',
            phone: '+1234567890',
            email: 'john@example.com',
            address: '123 Main St, City, Country'
          },
          whatsappMessage: 'Order confirmation for multiple books',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        }

        if (isMounted) {
          setOrder(mockOrder)
          setDeliveryDate(mockOrder.estimatedDelivery || '')
        }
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
  }, [orderId])

  const handleConfirmOrder = async () => {
    if (!order || !selectedPaymentMethod) return

    try {
      setIsConfirming(true)
      
      // Update order with confirmation details
      const updatedOrder: Order = {
        ...order,
        status: 'confirmed',
        notes: notes || undefined,
        estimatedDelivery: deliveryDate || undefined,
        updatedAt: new Date().toISOString()
      }

      // In a real implementation, this would be: await OrdersService.updateOrder(orderId, updatedOrder)
      console.log('Confirming order:', updatedOrder)
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      setOrder(updatedOrder)
      onConfirm?.(updatedOrder)
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to confirm order')
    } finally {
      setIsConfirming(false)
    }
  }

  const handleCancelOrder = async () => {
    if (!order) return

    try {
      setIsConfirming(true)
      
      // Update order status to cancelled
      const updatedOrder: Order = {
        ...order,
        status: 'cancelled',
        updatedAt: new Date().toISOString()
      }

      // In a real implementation, this would be: await OrdersService.updateOrder(orderId, updatedOrder)
      console.log('Cancelling order:', updatedOrder)
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      setOrder(updatedOrder)
      onCancel?.()
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to cancel order')
    } finally {
      setIsConfirming(false)
    }
  }

  if (loading) {
    return (
      <div className={`animate-pulse ${className}`}>
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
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
              {t('order.confirmation.error', 'Error Loading Order')}
            </h3>
            <p className="text-red-600 text-sm">
              {error || t('order.confirmation.notFound', 'Order not found')}
            </p>
          </div>
        </div>
      </div>
    )
  }

  const subtotal = order.items.reduce((sum, item) => sum + item.totalPrice, 0)
  const shipping = order.items.some(item => item.format === 'physical') ? 5.99 : 0
  const total = subtotal + shipping

  return (
    <div className={`bg-white rounded-xl shadow-lg overflow-hidden ${className}`}>
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-blue-600 text-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">
              {t('order.confirmation.title', 'Order Confirmation')}
            </h2>
            <p className="text-green-100 mt-1">
              {t('order.confirmation.orderId', 'Order ID')}: {order.id}
            </p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">
              {currencyManager.formatPrice({ amount: total, currency: order.currency as any }, 'MRU').formatted}
            </div>
            <div className="text-green-100 text-sm">
              {order.items.length} {t('order.confirmation.items', 'items')}
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Order Items */}
        <div className="mb-6">
          <h3 className="font-semibold text-lg text-gray-900 mb-4">
            {t('order.confirmation.orderItems', 'Order Items')}
          </h3>
          <div className="space-y-3">
            {order.items.map((item, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-white rounded flex items-center justify-center shadow-sm">
                    <span className="text-gray-600 text-sm">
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
        </div>

        {/* Payment Method Selection */}
        <div className="mb-6">
          <h3 className="font-semibold text-lg text-gray-900 mb-4">
            {t('order.confirmation.paymentMethod', 'Payment Method')}
          </h3>
          <div className="space-y-3">
            {paymentMethods.map((method) => (
              <label
                key={method.id}
                className={`flex items-center p-4 border rounded-lg cursor-pointer transition-colors ${
                  selectedPaymentMethod === method.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                } ${!method.available ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={method.id}
                  checked={selectedPaymentMethod === method.id}
                  onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                  disabled={!method.available}
                  className="sr-only"
                />
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">{method.icon}</div>
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">{method.name}</div>
                    <div className="text-sm text-gray-500">{method.description}</div>
                  </div>
                  <div className={`w-4 h-4 rounded-full border-2 ${
                    selectedPaymentMethod === method.id
                      ? 'border-blue-500 bg-blue-500'
                      : 'border-gray-300'
                  }`}>
                    {selectedPaymentMethod === method.id && (
                      <div className="w-2 h-2 bg-white rounded-full m-0.5"></div>
                    )}
                  </div>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Delivery Date */}
        <div className="mb-6">
          <h3 className="font-semibold text-lg text-gray-900 mb-4">
            {t('order.confirmation.deliveryDate', 'Preferred Delivery Date')}
          </h3>
          <input
            type="date"
            value={deliveryDate}
            onChange={(e) => setDeliveryDate(e.target.value)}
            min={new Date().toISOString().split('T')[0]}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-sm text-gray-500 mt-2">
            {t('order.confirmation.deliveryNote', 'We\'ll do our best to deliver on your preferred date')}
          </p>
        </div>

        {/* Additional Notes */}
        <div className="mb-6">
          <h3 className="font-semibold text-lg text-gray-900 mb-4">
            {t('order.confirmation.additionalNotes', 'Additional Notes (Optional)')}
          </h3>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t('order.confirmation.notesPlaceholder', 'Any special instructions or notes for your order...')}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Order Summary */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <h3 className="font-semibold text-lg text-gray-900 mb-4">
            {t('order.confirmation.orderSummary', 'Order Summary')}
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">{t('order.confirmation.subtotal', 'Subtotal')}</span>
              <span className="text-gray-900">
                {currencyManager.formatPrice({ amount: subtotal, currency: order.currency as any }, 'MRU').formatted}
              </span>
            </div>
            {shipping > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">{t('order.confirmation.shipping', 'Shipping')}</span>
                <span className="text-gray-900">
                  {currencyManager.formatPrice({ amount: shipping, currency: order.currency as any }, 'MRU').formatted}
                </span>
              </div>
            )}
            <div className="border-t border-gray-200 pt-2 flex justify-between font-semibold">
              <span className="text-gray-900">{t('order.confirmation.total', 'Total')}</span>
              <span className="text-gray-900">
                {currencyManager.formatPrice({ amount: total, currency: order.currency as any }, 'MRU').formatted}
              </span>
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="mb-6">
          <h3 className="font-semibold text-lg text-gray-900 mb-4">
            {t('order.confirmation.contactInfo', 'Contact Information')}
          </h3>
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">{t('order.confirmation.name', 'Name')}:</span>
                <span className="ml-2 text-gray-900 font-medium">{order.contactInfo.name}</span>
              </div>
              <div>
                <span className="text-gray-600">{t('order.confirmation.phone', 'Phone')}:</span>
                <span className="ml-2 text-gray-900 font-medium">{order.contactInfo.phone}</span>
              </div>
              {order.contactInfo.email && (
                <div>
                  <span className="text-gray-600">{t('order.confirmation.email', 'Email')}:</span>
                  <span className="ml-2 text-gray-900 font-medium">{order.contactInfo.email}</span>
                </div>
              )}
              {order.contactInfo.address && (
                <div>
                  <span className="text-gray-600">{t('order.confirmation.address', 'Address')}:</span>
                  <span className="ml-2 text-gray-900 font-medium">{order.contactInfo.address}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center">
                <span className="text-red-600 text-sm">⚠️</span>
              </div>
              <div>
                <h4 className="text-red-800 font-semibold">
                  {t('order.confirmation.errorTitle', 'Error')}
                </h4>
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleConfirmOrder}
            disabled={!selectedPaymentMethod || isConfirming}
            className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isConfirming ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {t('order.confirmation.confirming', 'Confirming...')}
              </span>
            ) : (
              t('order.confirmation.confirmOrder', 'Confirm Order')
            )}
          </button>
          <button
            onClick={handleCancelOrder}
            disabled={isConfirming}
            className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {t('order.confirmation.cancelOrder', 'Cancel Order')}
          </button>
        </div>

        {/* Terms and Conditions */}
        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500">
            {t('order.confirmation.terms', 'By confirming this order, you agree to our terms and conditions')}
          </p>
        </div>
      </div>
    </div>
  )
} 