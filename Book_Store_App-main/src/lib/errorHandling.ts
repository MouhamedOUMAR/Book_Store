// ========================================
// 🚨 ERROR HANDLING & LOADING STATES
// ========================================

import { LoadingState, ValidationError } from '../types';

// ========================================
// 🔄 LOADING STATE MANAGEMENT
// ========================================

// Create loading state
export const createLoadingState = (): LoadingState => ({
  isLoading: false,
  error: undefined,
  retry: undefined
});

// Set loading state
export const setLoading = (state: LoadingState, isLoading: boolean): LoadingState => ({
  ...state,
  isLoading,
  error: isLoading ? undefined : state.error
});

// Set error state
export const setError = (state: LoadingState, error: string, retry?: () => void): LoadingState => ({
  ...state,
  isLoading: false,
  error,
  retry
});

// Clear error state
export const clearError = (state: LoadingState): LoadingState => ({
  ...state,
  error: undefined,
  retry: undefined
});

// ========================================
// 🚨 ERROR TYPES & MESSAGES
// ========================================

export enum ErrorType {
  NETWORK_ERROR = 'NETWORK_ERROR',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  NOT_FOUND = 'NOT_FOUND',
  UNAUTHORIZED = 'UNAUTHORIZED',
  SERVER_ERROR = 'SERVER_ERROR',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR'
}

export interface AppError {
  type: ErrorType;
  message: string;
  code?: string;
  details?: any;
  timestamp: Date;
}

// Create error object
export const createError = (
  type: ErrorType,
  message: string,
  code?: string,
  details?: any
): AppError => ({
  type,
  message,
  code,
  details,
  timestamp: new Date()
});

// ========================================
// 📱 USER-FRIENDLY ERROR MESSAGES
// ========================================

export const getErrorMessage = (error: AppError, language: 'en' | 'ar' | 'fr' = 'en'): string => {
  const messages = {
    en: {
      [ErrorType.NETWORK_ERROR]: 'Connection failed. Please check your internet connection and try again.',
      [ErrorType.VALIDATION_ERROR]: 'Please check your input and try again.',
      [ErrorType.NOT_FOUND]: 'The requested resource was not found.',
      [ErrorType.UNAUTHORIZED]: 'You are not authorized to access this resource.',
      [ErrorType.SERVER_ERROR]: 'Something went wrong on our end. Please try again later.',
      [ErrorType.UNKNOWN_ERROR]: 'An unexpected error occurred. Please try again.'
    },
    ar: {
      [ErrorType.NETWORK_ERROR]: 'فشل الاتصال. يرجى التحقق من اتصال الإنترنت والمحاولة مرة أخرى.',
      [ErrorType.VALIDATION_ERROR]: 'يرجى التحقق من إدخالك والمحاولة مرة أخرى.',
      [ErrorType.NOT_FOUND]: 'لم يتم العثور على المورد المطلوب.',
      [ErrorType.UNAUTHORIZED]: 'غير مصرح لك بالوصول إلى هذا المورد.',
      [ErrorType.SERVER_ERROR]: 'حدث خطأ من جانبنا. يرجى المحاولة مرة أخرى لاحقاً.',
      [ErrorType.UNKNOWN_ERROR]: 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.'
    },
    fr: {
      [ErrorType.NETWORK_ERROR]: 'La connexion a échoué. Veuillez vérifier votre connexion Internet et réessayer.',
      [ErrorType.VALIDATION_ERROR]: 'Veuillez vérifier votre saisie et réessayer.',
      [ErrorType.NOT_FOUND]: 'La ressource demandée n\'a pas été trouvée.',
      [ErrorType.UNAUTHORIZED]: 'Vous n\'êtes pas autorisé à accéder à cette ressource.',
      [ErrorType.SERVER_ERROR]: 'Quelque chose s\'est mal passé de notre côté. Veuillez réessayer plus tard.',
      [ErrorType.UNKNOWN_ERROR]: 'Une erreur inattendue s\'est produite. Veuillez réessayer.'
    }
  };

  return messages[language][error.type] || error.message;
};

// ========================================
// ✅ VALIDATION ERROR HANDLING
// ========================================

// Create validation error
export const createValidationError = (field: string, message: string): ValidationError => ({
  field,
  message
});

// Validate required fields
export const validateRequired = (data: Record<string, any>, requiredFields: string[]): ValidationError[] => {
  const errors: ValidationError[] = [];
  
  requiredFields.forEach(field => {
    if (!data[field] || (typeof data[field] === 'string' && data[field].trim() === '')) {
      errors.push(createValidationError(field, `${field} is required`));
    }
  });
  
  return errors;
};

// Validate email format
export const validateEmail = (email: string): ValidationError[] => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return [createValidationError('email', 'Please enter a valid email address')];
  }
  return [];
};

// Validate phone number
export const validatePhone = (phone: string): ValidationError[] => {
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
  if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
    return [createValidationError('phone', 'Please enter a valid phone number')];
  }
  return [];
};

// Validate price range
export const validatePriceRange = (min: number, max: number): ValidationError[] => {
  const errors: ValidationError[] = [];
  
  if (min < 0) {
    errors.push(createValidationError('minPrice', 'Minimum price cannot be negative'));
  }
  
  if (max < 0) {
    errors.push(createValidationError('maxPrice', 'Maximum price cannot be negative'));
  }
  
  if (min > max) {
    errors.push(createValidationError('priceRange', 'Minimum price cannot be greater than maximum price'));
  }
  
  return errors;
};

// ========================================
// 🔄 ASYNC OPERATION WRAPPER
// ========================================

// Wrap async operations with error handling
export const withErrorHandling = async <T>(
  operation: () => Promise<T>,
  onError?: (error: AppError) => void
): Promise<{ data?: T; error?: AppError }> => {
  try {
    const data = await operation();
    return { data };
  } catch (error: any) {
    const appError = createError(
      ErrorType.UNKNOWN_ERROR,
      error.message || 'An unexpected error occurred',
      error.code,
      error
    );
    
    if (onError) {
      onError(appError);
    }
    
    return { error: appError };
  }
};

// ========================================
// 📊 ERROR LOGGING & ANALYTICS
// ========================================

// Log error for debugging
export const logError = (error: AppError, context?: string): void => {
  console.error(`[${context || 'App'}] Error:`, {
    type: error.type,
    message: error.message,
    code: error.code,
    timestamp: error.timestamp,
    details: error.details
  });
  
  // In production, you would send this to an error tracking service
  // like Sentry, LogRocket, or your own analytics system
};

// Track error for analytics
export const trackError = (error: AppError, userContext?: any): void => {
  // In production, you would send this to your analytics service
  // like Google Analytics, Mixpanel, or your own tracking system
  
  const errorData = {
    type: error.type,
    message: error.message,
    code: error.code,
    timestamp: error.timestamp,
    userAgent: navigator.userAgent,
    url: window.location.href,
    userContext
  };
  
  console.log('Error tracked:', errorData);
};

// ========================================
// 🎯 ERROR BOUNDARY UTILITIES
// ========================================

// Check if error is recoverable
export const isRecoverableError = (error: AppError): boolean => {
  return error.type === ErrorType.NETWORK_ERROR || 
         error.type === ErrorType.VALIDATION_ERROR ||
         error.type === ErrorType.UNKNOWN_ERROR;
};

// Get retry delay based on error type
export const getRetryDelay = (error: AppError, attempt: number): number => {
  if (error.type === ErrorType.NETWORK_ERROR) {
    // Exponential backoff for network errors
    return Math.min(1000 * Math.pow(2, attempt), 30000);
  }
  
  return 1000; // 1 second for other errors
};

// ========================================
// 🚀 EXPORT ALL FUNCTIONS
// ========================================

export {
  createLoadingState,
  setLoading,
  setError,
  clearError,
  createError,
  getErrorMessage,
  createValidationError,
  validateRequired,
  validateEmail,
  validatePhone,
  validatePriceRange,
  withErrorHandling,
  logError,
  trackError,
  isRecoverableError,
  getRetryDelay
}; 