import React, { useState } from 'react'
import { Order } from '../types'
import { useTranslationContent } from '../hooks/useTranslationContent'
import { currencyManager } from '../lib/currency'

interface InvoiceReceiptProps {
  order: Order
  type: 'invoice' | 'receipt'
  className?: string
}

export default function InvoiceReceipt({ order, type, className = '' }: InvoiceReceiptProps) {
  const [isPrinting, setIsPrinting] = useState(false)
  const { t } = useTranslationContent()

  const businessInfo = {
    name: 'Ktabek Book Store',
    nameAr: 'كتابك',
    address: '123 Book Street, Knowledge City, MC 12345',
    phone: '+222-123-456-789',
    email: 'info@ktabek.com',
    website: 'www.ktabek.com',
    taxId: 'TAX-123456789',
    businessId: 'BIZ-987654321'
  }

  const subtotal = order.items.reduce((sum, item) => sum + item.totalPrice, 0)
  const shipping = order.items.some(item => item.format === 'physical') ? 5.99 : 0
  const tax = subtotal * 0.15 // 15% tax rate
  const total = subtotal + shipping + tax

  const handlePrint = () => {
    setIsPrinting(true)
    window.print()
    setTimeout(() => setIsPrinting(false), 1000)
  }

  const handleDownload = () => {
    // In a real implementation, this would generate a PDF
    console.log('Downloading', type, 'for order:', order.id)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'pending': return 'text-yellow-600'
      case 'confirmed': return 'text-blue-600'
      case 'processing': return 'text-purple-600'
      case 'shipped': return 'text-indigo-600'
      case 'delivered': return 'text-green-600'
      case 'cancelled': return 'text-red-600'
      default: return 'text-gray-600'
    }
  }

  return (
    <div className={`bg-white rounded-xl shadow-lg overflow-hidden ${className}`}>
      {/* Header Actions */}
      <div className="bg-gray-50 p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-blue-600 text-sm">
                {type === 'invoice' ? '📄' : '🧾'}
              </span>
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">
                {type === 'invoice' 
                  ? t('invoice.title', 'Invoice') 
                  : t('receipt.title', 'Receipt')
                }
              </h2>
              <p className="text-sm text-gray-500">
                {t('invoice.orderId', 'Order ID')}: {order.id}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              disabled={isPrinting}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg text-sm font-medium hover:bg-gray-700 disabled:opacity-50 transition-colors"
            >
              {isPrinting ? t('invoice.printing', 'Printing...') : t('invoice.print', 'Print')}
            </button>
            <button
              onClick={handleDownload}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              {t('invoice.download', 'Download')}
            </button>
          </div>
        </div>
      </div>

      {/* Document Content */}
      <div className="p-8">
        {/* Business Header */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white text-xl font-bold">K</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{businessInfo.name}</h1>
                <p className="text-lg text-gray-600 font-arabic-heading">{businessInfo.nameAr}</p>
              </div>
            </div>
            <div className="text-sm text-gray-600 space-y-1">
              <p>{businessInfo.address}</p>
              <p>{t('invoice.phone', 'Phone')}: {businessInfo.phone}</p>
              <p>{t('invoice.email', 'Email')}: {businessInfo.email}</p>
              <p>{t('invoice.website', 'Website')}: {businessInfo.website}</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-gray-900 mb-2">
              {type === 'invoice' ? t('invoice.invoice', 'INVOICE') : t('receipt.receipt', 'RECEIPT')}
            </div>
            <div className="text-sm text-gray-600 space-y-1">
              <p><strong>{t('invoice.invoiceNumber', 'Invoice Number')}:</strong> INV-{order.id}</p>
              <p><strong>{t('invoice.date', 'Date')}:</strong> {formatDate(order.createdAt)}</p>
              <p><strong>{t('invoice.dueDate', 'Due Date')}:</strong> {formatDate(order.createdAt)}</p>
              <p><strong>{t('invoice.status', 'Status')}:</strong> 
                <span className={`ml-1 font-medium ${getStatusColor(order.status)}`}>
                  {t(`order.status.${order.status}`, order.status)}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Customer Information */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          <div>
            <h3 className="font-semibold text-lg text-gray-900 mb-3">
              {t('invoice.billTo', 'Bill To')}
            </h3>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm space-y-2">
                <p className="font-medium text-gray-900">{order.contactInfo.name}</p>
                <p className="text-gray-600">{order.contactInfo.phone}</p>
                {order.contactInfo.email && (
                  <p className="text-gray-600">{order.contactInfo.email}</p>
                )}
                {order.contactInfo.address && (
                  <p className="text-gray-600">{order.contactInfo.address}</p>
                )}
              </div>
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-lg text-gray-900 mb-3">
              {t('invoice.shipTo', 'Ship To')}
            </h3>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm space-y-2">
                <p className="font-medium text-gray-900">{order.contactInfo.name}</p>
                {order.contactInfo.address && (
                  <p className="text-gray-600">{order.contactInfo.address}</p>
                )}
                <p className="text-gray-600">{order.contactInfo.phone}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Items Table */}
        <div className="mb-8">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-left p-4 border-b border-gray-200 font-semibold text-gray-900">
                  {t('invoice.item', 'Item')}
                </th>
                <th className="text-center p-4 border-b border-gray-200 font-semibold text-gray-900">
                  {t('invoice.format', 'Format')}
                </th>
                <th className="text-center p-4 border-b border-gray-200 font-semibold text-gray-900">
                  {t('invoice.quantity', 'Qty')}
                </th>
                <th className="text-right p-4 border-b border-gray-200 font-semibold text-gray-900">
                  {t('invoice.unitPrice', 'Unit Price')}
                </th>
                <th className="text-right p-4 border-b border-gray-200 font-semibold text-gray-900">
                  {t('invoice.total', 'Total')}
                </th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, index) => (
                <tr key={index} className="border-b border-gray-100">
                  <td className="p-4">
                    <div>
                      <div className="font-medium text-gray-900">{item.bookTitle}</div>
                      <div className="text-sm text-gray-500">
                        {t('invoice.itemId', 'Item ID')}: {item.bookId}
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-center">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      item.format === 'physical' 
                        ? 'bg-blue-100 text-blue-800' 
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {item.format.toUpperCase()}
                    </span>
                  </td>
                  <td className="p-4 text-center text-gray-900">{item.quantity}</td>
                  <td className="p-4 text-right text-gray-900">
                    {currencyManager.formatPrice({ amount: item.unitPrice, currency: order.currency as any }, 'MRU').formatted}
                  </td>
                  <td className="p-4 text-right font-medium text-gray-900">
                    {currencyManager.formatPrice({ amount: item.totalPrice, currency: order.currency as any }, 'MRU').formatted}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex justify-end mb-8">
          <div className="w-80">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">{t('invoice.subtotal', 'Subtotal')}</span>
                <span className="text-gray-900">
                  {currencyManager.formatPrice({ amount: subtotal, currency: order.currency as any }, 'MRU').formatted}
                </span>
              </div>
              {shipping > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">{t('invoice.shipping', 'Shipping')}</span>
                  <span className="text-gray-900">
                    {currencyManager.formatPrice({ amount: shipping, currency: order.currency as any }, 'MRU').formatted}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">{t('invoice.tax', 'Tax (15%)')}</span>
                <span className="text-gray-900">
                  {currencyManager.formatPrice({ amount: tax, currency: order.currency as any }, 'MRU').formatted}
                </span>
              </div>
              <div className="border-t border-gray-200 pt-2 flex justify-between font-semibold text-lg">
                <span className="text-gray-900">{t('invoice.total', 'Total')}</span>
                <span className="text-gray-900">
                  {currencyManager.formatPrice({ amount: total, currency: order.currency as any }, 'MRU').formatted}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Information */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          <div>
            <h3 className="font-semibold text-lg text-gray-900 mb-3">
              {t('invoice.paymentInfo', 'Payment Information')}
            </h3>
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="text-sm space-y-2">
                <p><strong>{t('invoice.paymentMethod', 'Payment Method')}:</strong> WhatsApp Payment</p>
                <p><strong>{t('invoice.paymentStatus', 'Payment Status')}:</strong> 
                  <span className="ml-1 text-green-600 font-medium">
                    {t('invoice.paid', 'Paid')}
                  </span>
                </p>
                <p><strong>{t('invoice.paymentDate', 'Payment Date')}:</strong> {formatDate(order.createdAt)}</p>
              </div>
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-lg text-gray-900 mb-3">
              {t('invoice.deliveryInfo', 'Delivery Information')}
            </h3>
            <div className="bg-green-50 rounded-lg p-4">
              <div className="text-sm space-y-2">
                <p><strong>{t('invoice.deliveryMethod', 'Delivery Method')}:</strong> 
                  {order.items.some(item => item.format === 'physical') 
                    ? t('invoice.physicalDelivery', 'Physical Delivery') 
                    : t('invoice.digitalDelivery', 'Digital Download')
                  }
                </p>
                <p><strong>{t('invoice.estimatedDelivery', 'Estimated Delivery')}:</strong> 
                  {order.estimatedDelivery 
                    ? formatDate(order.estimatedDelivery)
                    : t('invoice.toBeAnnounced', 'To be announced')
                  }
                </p>
                <p><strong>{t('invoice.deliveryStatus', 'Delivery Status')}:</strong> 
                  <span className={`ml-1 font-medium ${getStatusColor(order.status)}`}>
                    {t(`order.status.${order.status}`, order.status)}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Notes */}
        {order.notes && (
          <div className="mb-8">
            <h3 className="font-semibold text-lg text-gray-900 mb-3">
              {t('invoice.notes', 'Notes')}
            </h3>
            <div className="bg-yellow-50 rounded-lg p-4">
              <p className="text-sm text-gray-700">{order.notes}</p>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="border-t border-gray-200 pt-8">
          <div className="grid md:grid-cols-3 gap-8 text-sm text-gray-600">
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">{t('invoice.terms', 'Terms & Conditions')}</h4>
              <p className="text-xs">
                {t('invoice.termsText', 'Payment is due upon receipt. Late payments may incur additional charges.')}
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">{t('invoice.contact', 'Contact Information')}</h4>
              <p className="text-xs">
                {businessInfo.phone}<br />
                {businessInfo.email}<br />
                {businessInfo.website}
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">{t('invoice.businessInfo', 'Business Information')}</h4>
              <p className="text-xs">
                {t('invoice.taxId', 'Tax ID')}: {businessInfo.taxId}<br />
                {t('invoice.businessId', 'Business ID')}: {businessInfo.businessId}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 