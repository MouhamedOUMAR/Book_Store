// ========================================
// 💰 MRU CURRENCY & PRICING SYSTEM
// ========================================

import { logger } from './logger';

// ========================================
// 🎯 CURRENCY CONFIGURATION
// ========================================

export type Currency = 'MRU' | 'USD' | 'EUR' | 'MAD';

export interface CurrencyConfig {
  code: Currency;
  name: string;
  nativeName: string;
  symbol: string;
  position: 'before' | 'after';
  decimalPlaces: number;
  thousandSeparator: string;
  decimalSeparator: string;
  exchangeRate: number; // Rate relative to MRU
  isPrimary: boolean;
}

export const CURRENCIES: Record<Currency, CurrencyConfig> = {
  MRU: {
    code: 'MRU',
    name: 'Mauritanian Ouguiya',
    nativeName: 'أوقية موريتانية',
    symbol: 'UM',
    position: 'after',
    decimalPlaces: 0,
    thousandSeparator: ',',
    decimalSeparator: '.',
    exchangeRate: 1,
    isPrimary: true
  },
  USD: {
    code: 'USD',
    name: 'US Dollar',
    nativeName: 'دولار أمريكي',
    symbol: '$',
    position: 'before',
    decimalPlaces: 2,
    thousandSeparator: ',',
    decimalSeparator: '.',
    exchangeRate: 0.0033, // 1 MRU = 0.0033 USD (approximate)
    isPrimary: false
  },
  EUR: {
    code: 'EUR',
    name: 'Euro',
    nativeName: 'يورو',
    symbol: '€',
    position: 'before',
    decimalPlaces: 2,
    thousandSeparator: ',',
    decimalSeparator: '.',
    exchangeRate: 0.0030, // 1 MRU = 0.0030 EUR (approximate)
    isPrimary: false
  },
  MAD: {
    code: 'MAD',
    name: 'Moroccan Dirham',
    nativeName: 'درهم مغربي',
    symbol: 'MAD',
    position: 'after',
    decimalPlaces: 2,
    thousandSeparator: ',',
    decimalSeparator: '.',
    exchangeRate: 0.033, // 1 MRU = 0.033 MAD (approximate)
    isPrimary: false
  }
};

// ========================================
// 💵 PRICING INTERFACES
// ========================================

export interface Price {
  amount: number;
  currency: Currency;
  originalAmount?: number;
  originalCurrency?: Currency;
  discount?: number;
  discountType?: 'percentage' | 'fixed';
  isOnSale?: boolean;
  saleEndDate?: Date;
}

export interface PriceDisplay {
  formatted: string;
  symbol: string;
  amount: string;
  currency: string;
  isDiscounted: boolean;
  originalPrice?: string;
  discountAmount?: string;
  discountPercentage?: string;
}

export interface PricingTier {
  name: string;
  price: Price;
  features: string[];
  isPopular?: boolean;
  isRecommended?: boolean;
}

// ========================================
// 🔧 CURRENCY UTILITIES
// ========================================

export class CurrencyManager {
  private primaryCurrency: Currency = 'MRU';
  private displayCurrency: Currency = 'MRU';
  private exchangeRates: Record<Currency, number> = {};

  constructor() {
    this.initializeExchangeRates();
  }

  private initializeExchangeRates(): void {
    Object.entries(CURRENCIES).forEach(([code, config]) => {
      this.exchangeRates[code as Currency] = config.exchangeRate;
    });
  }

  // ========================================
  // 💱 CURRENCY CONVERSION
  // ========================================

  convert(amount: number, fromCurrency: Currency, toCurrency: Currency): number {
    try {
      if (fromCurrency === toCurrency) return amount;

      // Convert to MRU first, then to target currency
      const amountInMRU = amount / this.exchangeRates[fromCurrency];
      const convertedAmount = amountInMRU * this.exchangeRates[toCurrency];

      // Round to appropriate decimal places
      const decimalPlaces = CURRENCIES[toCurrency].decimalPlaces;
      return Math.round(convertedAmount * Math.pow(10, decimalPlaces)) / Math.pow(10, decimalPlaces);
    } catch (error) {
      logger.error(`Currency conversion error: ${fromCurrency} to ${toCurrency}`, error);
      return amount;
    }
  }

  // ========================================
  // 💰 PRICE FORMATTING
  // ========================================

  formatPrice(price: Price, targetCurrency?: Currency): PriceDisplay {
    try {
      const currency = targetCurrency || price.currency;
      const config = CURRENCIES[currency];
      
      if (!config) {
        throw new Error(`Unsupported currency: ${currency}`);
      }

      // Convert amount if needed
      const displayAmount = targetCurrency ? this.convert(price.amount, price.currency, targetCurrency) : price.amount;

      // Format the amount
      const formattedAmount = this.formatAmount(displayAmount, config);
      
      // Create formatted price string
      const formatted = this.createFormattedString(displayAmount, config);

      // Calculate discount information
      const discountInfo = this.calculateDiscountInfo(price, targetCurrency);

      return {
        formatted,
        symbol: config.symbol,
        amount: formattedAmount,
        currency: config.code,
        isDiscounted: !!discountInfo.discountAmount,
        originalPrice: discountInfo.originalPrice,
        discountAmount: discountInfo.discountAmount,
        discountPercentage: discountInfo.discountPercentage
      };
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
  }

  // Format a simple number as a price with default currency
  formatSimplePrice(amount: number, currency: Currency = 'USD'): string {
    try {
      const config = CURRENCIES[currency];

      if (!config) {
        logger.warn(`Unsupported currency: ${currency}, using USD`);
        return this.formatSimplePrice(amount, 'USD');
      }

      return this.createFormattedString(amount, config);
    } catch (error) {
      logger.error('Simple price formatting error', error);
      return `$${amount.toFixed(2)}`;
    }
  }

  private formatAmount(amount: number, config: CurrencyConfig): string {
    const parts = amount.toString().split('.');
    const integerPart = parts[0];
    const decimalPart = parts[1] || '';

    // Add thousand separators
    let formattedInteger = '';
    for (let i = integerPart.length - 1; i >= 0; i--) {
      if ((integerPart.length - 1 - i) % 3 === 0 && i !== integerPart.length - 1) {
        formattedInteger = config.thousandSeparator + formattedInteger;
      }
      formattedInteger = integerPart[i] + formattedInteger;
    }

    // Add decimal part if needed
    if (config.decimalPlaces > 0 && decimalPart) {
      const paddedDecimal = decimalPart.padEnd(config.decimalPlaces, '0');
      return `${formattedInteger}${config.decimalSeparator}${paddedDecimal}`;
    }

    return formattedInteger;
  }

  private createFormattedString(amount: number, config: CurrencyConfig): string {
    const formattedAmount = this.formatAmount(amount, config);
    
    if (config.position === 'before') {
      return `${config.symbol}${formattedAmount}`;
    } else {
      return `${formattedAmount} ${config.symbol}`;
    }
  }

  private calculateDiscountInfo(price: Price, targetCurrency?: Currency): {
    originalPrice?: string;
    discountAmount?: string;
    discountPercentage?: string;
  } {
    if (!price.isOnSale || !price.originalAmount) {
      return {};
    }

    try {
      const originalAmount = targetCurrency 
        ? this.convert(price.originalAmount, price.originalCurrency || price.currency, targetCurrency)
        : price.originalAmount;
      
      const currentAmount = targetCurrency
        ? this.convert(price.amount, price.currency, targetCurrency)
        : price.amount;

      const config = CURRENCIES[targetCurrency || price.currency];
      const originalPrice = this.createFormattedString(originalAmount, config);
      
      const discountAmount = originalAmount - currentAmount;
      const discountAmountFormatted = this.createFormattedString(discountAmount, config);
      
      const discountPercentage = ((discountAmount / originalAmount) * 100).toFixed(0);

      return {
        originalPrice,
        discountAmount: discountAmountFormatted,
        discountPercentage: `${discountPercentage}%`
      };
    } catch (error) {
      logger.error('Discount calculation error', error);
      return {};
    }
  }

  // ========================================
  // 🎯 PRICING TIERS
  // ========================================

  createPricingTier(
    name: string,
    basePrice: number,
    currency: Currency = 'MRU',
    features: string[] = [],
    options: Partial<PricingTier> = {}
  ): PricingTier {
    return {
      name,
      price: {
        amount: basePrice,
        currency
      },
      features,
      ...options
    };
  }

  // ========================================
  // 📊 PRICE ANALYSIS
  // ========================================

  calculatePriceRange(prices: Price[]): { min: Price; max: Price; average: number } {
    if (prices.length === 0) {
      throw new Error('Cannot calculate price range for empty array');
    }

    const amounts = prices.map(p => this.convert(p.amount, p.currency, 'MRU'));
    const minAmount = Math.min(...amounts);
    const maxAmount = Math.max(...amounts);
    const averageAmount = amounts.reduce((sum, amount) => sum + amount, 0) / amounts.length;

    const minPrice = prices.find(p => this.convert(p.amount, p.currency, 'MRU') === minAmount)!;
    const maxPrice = prices.find(p => this.convert(p.amount, p.currency, 'MRU') === maxAmount)!;

    return {
      min: minPrice,
      max: maxPrice,
      average: averageAmount
    };
  }

  // ========================================
  // 🏷️ DISCOUNT CALCULATIONS
  // ========================================

  calculateDiscount(originalPrice: number, salePrice: number): {
    amount: number;
    percentage: number;
    savings: number;
  } {
    const amount = originalPrice - salePrice;
    const percentage = (amount / originalPrice) * 100;
    const savings = (amount / originalPrice) * 100;

    return {
      amount: Math.round(amount * 100) / 100,
      percentage: Math.round(percentage * 100) / 100,
      savings: Math.round(savings * 100) / 100
    };
  }

  // ========================================
  // 📱 WHATSAPP INTEGRATION
  // ========================================

  formatPriceForWhatsApp(price: Price, includeCurrency: boolean = true): string {
    try {
      const config = CURRENCIES[price.currency];
      const formattedAmount = this.formatAmount(price.amount, config);
      
      if (includeCurrency) {
        return `${formattedAmount} ${config.symbol}`;
      }
      
      return formattedAmount;
    } catch (error) {
      logger.error('WhatsApp price formatting error', error);
      return price.amount.toString();
    }
  }

  createWhatsAppPriceMessage(prices: Price[], bookTitle: string): string {
    try {
      const mruPrices = prices.filter(p => p.currency === 'MRU');
      
      if (mruPrices.length === 0) {
        return `📚 ${bookTitle}\n💰 Contact for pricing`;
      }

      const priceInfo = mruPrices.map(price => {
        const format = price.currency === 'MRU' ? 'Physical Book' : 'PDF Download';
        const formattedPrice = this.formatPriceForWhatsApp(price);
        return `📖 ${format}: ${formattedPrice}`;
      }).join('\n');

      return `📚 ${bookTitle}\n\n${priceInfo}\n\n💬 Contact me to order!`;
    } catch (error) {
      logger.error('WhatsApp price message creation error', error);
      return `📚 ${bookTitle}\n💰 Contact for pricing`;
    }
  }

  // ========================================
  // ⚙️ CONFIGURATION
  // ========================================

  setDisplayCurrency(currency: Currency): void {
    if (!CURRENCIES[currency]) {
      throw new Error(`Unsupported currency: ${currency}`);
    }
    
    this.displayCurrency = currency;
    logger.info(`Display currency changed to ${currency}`);
  }

  getDisplayCurrency(): Currency {
    return this.displayCurrency;
  }

  getPrimaryCurrency(): Currency {
    return this.primaryCurrency;
  }

  updateExchangeRate(currency: Currency, rate: number): void {
    if (!CURRENCIES[currency]) {
      throw new Error(`Unsupported currency: ${currency}`);
    }
    
    this.exchangeRates[currency] = rate;
    logger.info(`Exchange rate updated for ${currency}: ${rate}`);
  }

  getExchangeRates(): Record<Currency, number> {
    return { ...this.exchangeRates };
  }
}

// ========================================
// 🚀 EXPORTS & INSTANCE
// ========================================

// Create global currency manager instance
export const currencyManager = new CurrencyManager();

// Export types and utilities
export type {
  Currency,
  CurrencyConfig,
  Price,
  PriceDisplay,
  PricingTier
};

// CURRENCIES and CurrencyManager are already exported above

// Default export for convenience
export default currencyManager; 