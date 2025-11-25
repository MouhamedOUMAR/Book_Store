/**
 * 💰 Book Pricing Manager Component
 * Handles book pricing in MRU with multi-currency support
 */

import React, { useState, useEffect } from 'react'
import { useTranslationContent } from '../hooks/useTranslationContent'
import { currencyManager } from '../lib/currency'
import { supabase } from '../lib/supabase'

interface BookPricingManagerProps {
  bookId?: string
  currentPricing?: {
    physical?: number
    pdf?: number
    currency?: string
  }
  onPricingUpdate?: (pricing: any) => void
  className?: string
}

export const BookPricingManager: React.FC<BookPricingManagerProps> = ({
  bookId,
  currentPricing,
  onPricingUpdate,
  className = ''
}) => {
  const [physicalPrice, setPhysicalPrice] = useState(currentPricing?.physical || 0)
  const [pdfPrice, setPdfPrice] = useState(currentPricing?.pdf || 0)
  const [currency, setCurrency] = useState(currentPricing?.currency || 'MRU')
  const [discountPercentage, setDiscountPercentage] = useState(0)
  const [bulkPricing, setBulkPricing] = useState([
    { quantity: 5, discount: 5 },
    { quantity: 10, discount: 10 },
    { quantity: 20, discount: 15 }
  ])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const { t } = useTranslationContent()

  // ========================================
  // 💱 CURRENCY CONVERSION
  // ========================================

  const convertPrice = (amount: number, fromCurrency: string, toCurrency: string): number => {
    if (fromCurrency === toCurrency) return amount
    
    // Convert to USD first, then to target currency
    const usdAmount = currencyManager.convertToUSD(amount, fromCurrency)
    return currencyManager.convertFromUSD(usdAmount, toCurrency)
  }

  const formatPrice = (amount: number, currencyCode: string = currency): string => {
    return currencyManager.formatPrice(amount, currencyCode)
  }

  // ========================================
  // 📊 PRICING CALCULATIONS
  // ========================================

  const calculateDiscountedPrice = (originalPrice: number, discount: number): number => {
    return originalPrice * (1 - discount / 100)
  }

  const calculatePdfPrice = (physicalPrice: number): number => {
    // PDF is typically 30% cheaper than physical
    return physicalPrice * 0.7
  }

  const calculateBulkPrice = (price: number, quantity: number): number => {
    const bulkTier = bulkPricing
      .filter(tier => quantity >= tier.quantity)
      .sort((a, b) => b.discount - a.discount)[0]
    
    if (bulkTier) {
      return calculateDiscountedPrice(price, bulkTier.discount)
    }
    
    return price
  }

  // ========================================
  // 🔄 UPDATE HANDLERS
  // ========================================

  const handlePhysicalPriceChange = (value: number) => {
    setPhysicalPrice(value)
    // Auto-calculate PDF price
    setPdfPrice(calculatePdfPrice(value))
  }

  const handleCurrencyChange = (newCurrency: string) => {
    // Convert existing prices to new currency
    const convertedPhysical = convertPrice(physicalPrice, currency, newCurrency)
    const convertedPdf = convertPrice(pdfPrice, currency, newCurrency)
    
    setPhysicalPrice(convertedPhysical)
    setPdfPrice(convertedPdf)
    setCurrency(newCurrency)
  }

  const savePricing = async () => {
    setLoading(true)
    setMessage(null)

    try {
      const pricingData = {
        physical: physicalPrice,
        pdf: pdfPrice,
        currency,
        discount_percentage: discountPercentage,
        bulk_pricing: bulkPricing,
        updated_at: new Date().toISOString()
      }

      if (bookId) {
        const { error } = await supabase
          .from('books')
          .update({ price: pricingData })
          .eq('id', bookId)

        if (error) throw error
      }

      onPricingUpdate?.(pricingData)
      setMessage({ type: 'success', text: 'Pricing updated successfully!' })

    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error instanceof Error ? error.message : 'Failed to update pricing' 
      })
    } finally {
      setLoading(false)
      
      // Clear message after 3 seconds
      setTimeout(() => setMessage(null), 3000)
    }
  }

  // ========================================
  // 🎨 RENDER COMPONENT
  // ========================================

  return (
    <div className={`bg-white rounded-lg border border-gray-200 p-6 ${className}`}>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        {t('admin.books.pricingManager', 'Pricing Manager')}
      </h3>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Basic Pricing */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900">Basic Pricing</h4>
          
          {/* Currency Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Currency
            </label>
            <select
              value={currency}
              onChange={(e) => handleCurrencyChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="MRU">🇲🇷 MRU - Mauritanian Ouguiya</option>
              <option value="USD">🇺🇸 USD - US Dollar</option>
              <option value="EUR">🇪🇺 EUR - Euro</option>
              <option value="MAD">🇲🇦 MAD - Moroccan Dirham</option>
            </select>
          </div>

          {/* Physical Book Price */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Physical Book Price
            </label>
            <div className="relative">
              <input
                type="number"
                value={physicalPrice}
                onChange={(e) => handlePhysicalPriceChange(parseFloat(e.target.value) || 0)}
                min="0"
                step="0.01"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="0.00"
              />
              <span className="absolute right-3 top-2 text-gray-500 text-sm">
                {currency}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Formatted: {formatPrice(physicalPrice)}
            </p>
          </div>

          {/* PDF Price */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              PDF Price
            </label>
            <div className="relative">
              <input
                type="number"
                value={pdfPrice}
                onChange={(e) => setPdfPrice(parseFloat(e.target.value) || 0)}
                min="0"
                step="0.01"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="0.00"
              />
              <span className="absolute right-3 top-2 text-gray-500 text-sm">
                {currency}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Formatted: {formatPrice(pdfPrice)}
            </p>
          </div>

          {/* Discount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Discount Percentage
            </label>
            <div className="relative">
              <input
                type="number"
                value={discountPercentage}
                onChange={(e) => setDiscountPercentage(parseFloat(e.target.value) || 0)}
                min="0"
                max="100"
                step="1"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="0"
              />
              <span className="absolute right-3 top-2 text-gray-500 text-sm">%</span>
            </div>
            {discountPercentage > 0 && (
              <p className="text-xs text-green-600 mt-1">
                Discounted: {formatPrice(calculateDiscountedPrice(physicalPrice, discountPercentage))}
              </p>
            )}
          </div>
        </div>

        {/* Advanced Pricing */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900">Advanced Pricing</h4>
          
          {/* Bulk Pricing Tiers */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Bulk Pricing Tiers
            </label>
            <div className="space-y-2">
              {bulkPricing.map((tier, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <input
                    type="number"
                    value={tier.quantity}
                    onChange={(e) => {
                      const newBulkPricing = [...bulkPricing]
                      newBulkPricing[index].quantity = parseInt(e.target.value) || 0
                      setBulkPricing(newBulkPricing)
                    }}
                    min="1"
                    className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                    placeholder="Qty"
                  />
                  <span className="text-sm text-gray-500">books →</span>
                  <input
                    type="number"
                    value={tier.discount}
                    onChange={(e) => {
                      const newBulkPricing = [...bulkPricing]
                      newBulkPricing[index].discount = parseFloat(e.target.value) || 0
                      setBulkPricing(newBulkPricing)
                    }}
                    min="0"
                    max="100"
                    step="0.1"
                    className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                    placeholder="0"
                  />
                  <span className="text-sm text-gray-500">% off</span>
                  <span className="text-sm text-green-600">
                    = {formatPrice(calculateBulkPrice(physicalPrice, tier.quantity))}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Price Preview */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h5 className="font-medium text-gray-900 mb-2">Price Preview</h5>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Physical Book:</span>
                <span className="font-medium">{formatPrice(physicalPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span>PDF Download:</span>
                <span className="font-medium">{formatPrice(pdfPrice)}</span>
              </div>
              {discountPercentage > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>With {discountPercentage}% discount:</span>
                  <span className="font-medium">
                    {formatPrice(calculateDiscountedPrice(physicalPrice, discountPercentage))}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Currency Conversions */}
          <div className="bg-blue-50 rounded-lg p-4">
            <h5 className="font-medium text-blue-900 mb-2">Currency Conversions</h5>
            <div className="space-y-1 text-sm">
              {['MRU', 'USD', 'EUR', 'MAD'].filter(c => c !== currency).map(targetCurrency => (
                <div key={targetCurrency} className="flex justify-between text-blue-800">
                  <span>{targetCurrency}:</span>
                  <span>{formatPrice(convertPrice(physicalPrice, currency, targetCurrency), targetCurrency)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
        <button
          onClick={() => {
            setPhysicalPrice(currentPricing?.physical || 0)
            setPdfPrice(currentPricing?.pdf || 0)
            setCurrency(currentPricing?.currency || 'MRU')
            setDiscountPercentage(0)
          }}
          className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
        >
          Reset
        </button>
        
        <button
          onClick={savePricing}
          disabled={loading}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {loading ? 'Saving...' : 'Save Pricing'}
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

export default BookPricingManager
