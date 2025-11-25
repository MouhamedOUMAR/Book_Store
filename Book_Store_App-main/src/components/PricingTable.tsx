// ========================================
// 💰 PRICING TABLE COMPONENT
// ========================================

import React, { useState } from 'react';
import { Price, PricingTier } from '../lib/currency';
import { currencyManager } from '../lib/currency';
import { PriceDisplay } from './PriceDisplay';
import { logger } from '../lib/logger';
import { generateWhatsAppUrl } from '../lib/data';
import { openWhatsApp } from '../lib/safeOpen';

// ========================================
// 🎯 COMPONENT INTERFACE
// ========================================

interface PricingTableProps {
  bookTitle: string;
  pricingTiers: PricingTier[];
  onSelectTier?: (tier: PricingTier) => void;
  showWhatsApp?: boolean;
  className?: string;
}

// ========================================
// 🚀 PRICING TABLE COMPONENT
// ========================================

export const PricingTable: React.FC<PricingTableProps> = ({
  bookTitle,
  pricingTiers,
  onSelectTier,
  showWhatsApp = true,
  className = ''
}) => {
  const [selectedTier, setSelectedTier] = useState<PricingTier | null>(null);
  const [isHovered, setIsHovered] = useState<string | null>(null);

  // ========================================
  // 🎭 TIER SELECTION
  // ========================================

  const handleTierSelect = (tier: PricingTier) => {
    setSelectedTier(tier);
    if (onSelectTier) {
      onSelectTier(tier);
    }
    
    logger.info('Pricing tier selected', { tier: tier.name, price: tier.price });
  };

  // ========================================
  // 🎨 WHATSAPP INTEGRATION
  // ========================================

  const handleWhatsAppOrder = (tier: PricingTier) => {
    try {
      const message = currencyManager.createWhatsAppPriceMessage([tier.price], bookTitle);
      const whatsappUrl = generateWhatsAppUrl(message);
      openWhatsApp(whatsappUrl);
      
      logger.info('WhatsApp order initiated', { tier: tier.name, book: bookTitle });
    } catch (error) {
      logger.error('WhatsApp order error', error);
    }
  };

  // ========================================
  // 🎯 RENDER PRICING TIERS
  // ========================================

  const renderTier = (tier: PricingTier, index: number) => {
    const isSelected = selectedTier?.name === tier.name;
    const isHovered = isHovered === tier.name;

    return (
      <div
        key={tier.name}
        className={`
          relative p-6 rounded-xl border-2 transition-all duration-300 cursor-pointer
          ${isSelected 
            ? 'border-blue-500 bg-blue-50 shadow-lg scale-105' 
            : 'border-gray-200 hover:border-blue-300 hover:shadow-md'
          }
          ${tier.isPopular ? 'ring-2 ring-blue-500 ring-opacity-50' : ''}
        `}
        onClick={() => handleTierSelect(tier)}
        onMouseEnter={() => setIsHovered(tier.name)}
        onMouseLeave={() => setIsHovered(null)}
      >
        {/* Popular Badge */}
        {tier.isPopular && (
          <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
            <span className="bg-blue-500 text-white text-xs px-3 py-1 rounded-full font-medium">
              ⭐ Most Popular
            </span>
          </div>
        )}

        {/* Recommended Badge */}
        {tier.isRecommended && (
          <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
            <span className="bg-green-500 text-white text-xs px-3 py-1 rounded-full font-medium">
              🎯 Recommended
            </span>
          </div>
        )}

        {/* Tier Header */}
        <div className="text-center mb-4">
          <h3 className="text-lg font-bold text-gray-900 mb-2">
            {tier.name}
          </h3>
          
          {/* Price Display */}
          <div className="mb-4">
            <PriceDisplay
              price={tier.price}
              variant="detail"
              size="lg"
              showCurrency={true}
            />
          </div>
        </div>

        {/* Features List */}
        <div className="mb-6">
          <ul className="space-y-3">
            {tier.features.map((feature, featureIndex) => (
              <li key={featureIndex} className="flex items-start gap-3">
                <svg 
                  className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" 
                  fill="currentColor" 
                  viewBox="0 0 20 20"
                >
                  <path 
                    fillRule="evenodd" 
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" 
                    clipRule="evenodd" 
                  />
                </svg>
                <span className="text-gray-700">{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Action Button */}
        <div className="text-center">
          {showWhatsApp ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleWhatsAppOrder(tier);
              }}
              className={`
                w-full px-6 py-3 rounded-lg font-medium transition-all duration-200
                ${isSelected
                  ? 'bg-blue-500 text-white hover:bg-blue-600 shadow-lg'
                  : 'bg-green-500 text-white hover:bg-green-600 shadow-md hover:shadow-lg'
                }
                transform hover:-translate-y-0.5
              `}
            >
              <div className="flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
                </svg>
                <span>
                  {isSelected ? 'Selected' : 'Order via WhatsApp'}
                </span>
              </div>
            </button>
          ) : (
            <button
              onClick={() => handleTierSelect(tier)}
              className={`
                w-full px-6 py-3 rounded-lg font-medium transition-all duration-200
                ${isSelected
                  ? 'bg-blue-500 text-white hover:bg-blue-600 shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 shadow-md hover:shadow-lg'
                }
                transform hover:-translate-y-0.5
              `}
            >
              {isSelected ? 'Selected' : 'Select Option'}
            </button>
          )}
        </div>

        {/* Hover Effect */}
        {isHovered && (
          <div className="absolute inset-0 bg-blue-50 bg-opacity-50 rounded-xl transition-all duration-300 pointer-events-none" />
        )}
      </div>
    );
  };

  // ========================================
  // 🎨 MAIN RENDER
  // ========================================

  return (
    <div className={`${className}`}>
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          Choose Your Format
        </h2>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Select between physical books for collection or PDF downloads for instant access. 
          All prices are in Mauritanian Ouguiya (MRU).
        </p>
      </div>

      {/* Pricing Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {pricingTiers.map((tier, index) => renderTier(tier, index))}
      </div>

      {/* Selection Summary */}
      {selectedTier && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 text-center">
          <h3 className="text-xl font-bold text-blue-900 mb-2">
            Selected: {selectedTier.name}
          </h3>
          <div className="mb-4">
            <PriceDisplay
              price={selectedTier.price}
              variant="detail"
              size="lg"
              showCurrency={true}
            />
          </div>
          <p className="text-blue-700">
            Ready to order? Click the WhatsApp button above to contact us!
          </p>
        </div>
      )}

      {/* Additional Information */}
      <div className="mt-8 text-center text-sm text-gray-500">
        <p>
          💡 Need help choosing? Contact us via WhatsApp for personalized recommendations!
        </p>
        <p className="mt-2">
          📦 Physical books include free shipping within Mauritania
        </p>
        <p className="mt-2">
          📱 PDF downloads are available instantly after payment confirmation
        </p>
      </div>
    </div>
  );
};

// ========================================
// 🏷️ SIMPLE PRICING COMPONENT
// ========================================

interface SimplePricingProps {
  prices: Price[];
  bookTitle: string;
  showWhatsApp?: boolean;
  className?: string;
}

export const SimplePricing: React.FC<SimplePricingProps> = ({
  prices,
  bookTitle,
  showWhatsApp = true,
  className = ''
}) => {
  const handleWhatsAppOrder = (price: Price) => {
    try {
      const message = currencyManager.createWhatsAppPriceMessage([price], bookTitle);
      const whatsappUrl = generateWhatsAppUrl(message);
      openWhatsApp(whatsappUrl);
      
      logger.info('Simple pricing WhatsApp order', { price, book: bookTitle });
    } catch (error) {
      logger.error('Simple pricing WhatsApp error', error);
    }
  };

  return (
    <div className={`${className}`}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {prices.map((price, index) => (
          <div key={index} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow duration-200">
            <div className="text-center">
              <div className="mb-3">
                <PriceDisplay
                  price={price}
                  variant="card"
                  size="md"
                  showCurrency={true}
                />
              </div>
              
              {showWhatsApp && (
                <button
                  onClick={() => handleWhatsAppOrder(price)}
                  className="w-full px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors duration-200 font-medium"
                >
                  <div className="flex items-center justify-center gap-2">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
                    </svg>
                    Order via WhatsApp
                  </div>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ========================================
// 📦 EXPORTS
// ========================================

export default PricingTable;
export type { PricingTableProps, SimplePricingProps }; 