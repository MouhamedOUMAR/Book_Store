// ========================================
// 💰 PRICE DISPLAY COMPONENT
// ========================================

import React, { useState, memo } from 'react';
import { Price, PriceDisplay as PriceDisplayType } from '../lib/currency';
import { currencyManager } from '../lib/currency';
import { logger } from '../lib/logger';
import { openWhatsApp } from '../lib/safeOpen';

// ========================================
// 🎯 COMPONENT INTERFACE
// ========================================

interface PriceDisplayProps {
  price: Price;
  displayCurrency?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'card' | 'detail' | 'whatsapp';
  showOriginalPrice?: boolean;
  showDiscount?: boolean;
  showCurrency?: boolean;
  className?: string;
  onWhatsAppClick?: (price: Price) => void;
}

// ========================================
// 🚀 PRICE DISPLAY COMPONENT
// ========================================

export const PriceDisplay: React.FC<PriceDisplayProps> = memo(({
  price,
  displayCurrency,
  size = 'md',
  variant = 'default',
  showOriginalPrice = true,
  showDiscount = true,
  showCurrency = true,
  className = '',
  onWhatsAppClick
}) => {
  const [isHovered, setIsHovered] = useState(false);

  // ========================================
  // 🎨 SIZE CONFIGURATIONS
  // ========================================

  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  };

  const priceSizeClasses = {
    sm: 'text-lg font-semibold',
    md: 'text-xl font-bold',
    lg: 'text-2xl font-bold'
  };

  // ========================================
  // 💰 PRICE FORMATTING
  // ========================================

  const formatPrice = (): PriceDisplayType => {
    try {
      const targetCurrency = (displayCurrency as any) || price.currency;
      return currencyManager.formatPrice(price, targetCurrency);
    } catch (error) {
      logger.error('Price formatting error', error);
      return {
        formatted: `${price.amount} ${price.currency}`,
        symbol: price.currency,
        amount: price.amount.toString(),
        currency: price.currency,
        isDiscounted: false
      };
    }
  };

  const priceDisplay = formatPrice();

  // ========================================
  // 🎭 WHATSAPP INTEGRATION
  // ========================================

  const handleWhatsAppClick = () => {
    if (onWhatsAppClick) {
      onWhatsAppClick(price);
    } else {
      // Default WhatsApp behavior
      const message = currencyManager.createWhatsAppPriceMessage([price], 'Book Title');
      const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
      openWhatsApp(whatsappUrl);
    }
    
    logger.info('WhatsApp price sharing initiated', { price });
  };

  // ========================================
  // 🎨 VARIANT RENDERING
  // ========================================

  if (variant === 'whatsapp') {
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        <div className="flex-1">
          <div className={`${priceSizeClasses[size]} text-green-600`}>
            {priceDisplay.formatted}
          </div>
          {priceDisplay.isDiscounted && showOriginalPrice && (
            <div className="text-sm text-gray-500 line-through">
              {priceDisplay.originalPrice}
            </div>
          )}
        </div>
        
        <button
          onClick={handleWhatsAppClick}
          className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
          </svg>
          <span className="font-medium">Order via WhatsApp</span>
        </button>
      </div>
    );
  }

  if (variant === 'card') {
    return (
      <div className={`${className}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`${priceSizeClasses[size]} text-blue-600`}>
              {priceDisplay.formatted}
            </div>
            {showCurrency && (
              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                {priceDisplay.currency}
              </span>
            )}
          </div>
          
          {priceDisplay.isDiscounted && showDiscount && (
            <div className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded-full font-medium">
              -{priceDisplay.discountPercentage}
            </div>
          )}
        </div>
        
        {priceDisplay.isDiscounted && showOriginalPrice && (
          <div className="text-sm text-gray-500 line-through mt-1">
            {priceDisplay.originalPrice}
          </div>
        )}
      </div>
    );
  }

  if (variant === 'detail') {
    return (
      <div className={`${className}`}>
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <div className={`${priceSizeClasses[size]} text-gray-900`}>
              {priceDisplay.formatted}
            </div>
            
            {priceDisplay.isDiscounted && showOriginalPrice && (
              <div className="text-sm text-gray-500 line-through mt-1">
                {priceDisplay.originalPrice}
              </div>
            )}
            
            {priceDisplay.isDiscounted && showDiscount && (
              <div className="flex items-center gap-2 mt-2">
                <span className="bg-green-100 text-green-600 text-xs px-2 py-1 rounded-full font-medium">
                  Save {priceDisplay.discountAmount}
                </span>
                <span className="text-sm text-gray-600">
                  ({priceDisplay.discountPercentage} off)
                </span>
              </div>
            )}
          </div>
          
          {onWhatsAppClick && (
            <button
              onClick={handleWhatsAppClick}
              className="flex items-center gap-2 px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
              </svg>
              <span className="font-medium">Order Now</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  // ========================================
  // 🎨 DEFAULT VARIANT
  // ========================================

  return (
    <div 
      className={`${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex items-center gap-2">
        <div className={`${priceSizeClasses[size]} text-gray-900`}>
          {priceDisplay.formatted}
        </div>
        
        {showCurrency && (
          <span className={`text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded transition-all duration-200 ${
            isHovered ? 'bg-blue-100 text-blue-600' : ''
          }`}>
            {priceDisplay.currency}
          </span>
        )}
        
        {priceDisplay.isDiscounted && showDiscount && (
          <div className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded-full font-medium animate-pulse">
            -{priceDisplay.discountPercentage}
          </div>
        )}
      </div>
      
      {priceDisplay.isDiscounted && showOriginalPrice && (
        <div className="text-sm text-gray-500 line-through mt-1">
          {priceDisplay.originalPrice}
        </div>
      )}
    </div>
  );
});

// ========================================
// 🏷️ PRICE BADGE COMPONENT
// ========================================

interface PriceBadgeProps {
  price: Price;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'success' | 'warning' | 'error';
  className?: string;
}

export const PriceBadge: React.FC<PriceBadgeProps> = ({
  price,
  size = 'md',
  variant = 'default',
  className = ''
}) => {
  const priceDisplay = currencyManager.formatPrice(price);
  
  const variantClasses = {
    default: 'bg-gray-100 text-gray-800',
    success: 'bg-green-100 text-green-800',
    warning: 'bg-yellow-100 text-yellow-800',
    error: 'bg-red-100 text-red-800'
  };

  const sizeClasses = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-3 py-1.5',
    lg: 'text-base px-4 py-2'
  };

  return (
    <div className={`inline-flex items-center gap-2 ${variantClasses[variant]} ${sizeClasses[size]} rounded-full font-medium ${className}`}>
      <span className="text-lg">💰</span>
      <span>{priceDisplay.formatted}</span>
    </div>
  );
};

// ========================================
// 📊 PRICE RANGE COMPONENT
// ========================================

interface PriceRangeProps {
  prices: Price[];
  displayCurrency?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const PriceRange: React.FC<PriceRangeProps> = ({
  prices,
  displayCurrency,
  size = 'md',
  className = ''
}) => {
  if (prices.length === 0) return null;

  try {
    const range = currencyManager.calculatePriceRange(prices);
    const minPrice = currencyManager.formatPrice(range.min, displayCurrency as any);
    const maxPrice = currencyManager.formatPrice(range.max, displayCurrency as any);

    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <span className="text-gray-600">Price Range:</span>
        <span className="font-medium">
          {minPrice.formatted} - {maxPrice.formatted}
        </span>
      </div>
    );
  } catch (error) {
    logger.error('Price range calculation error', error);
    return null;
  }
};

// ========================================
// 📦 EXPORTS
// ========================================

export default PriceDisplay;
export type { PriceDisplayProps, PriceBadgeProps, PriceRangeProps }; 