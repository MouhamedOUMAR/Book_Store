// ========================================
// 📚 BOOK STORE DATA MODELS & INTERFACES
// ========================================

// 📖 Book Interface
export interface Book {
  id: string;
  title: string;
  author: string;
  description: string;
  category: string;
  subcategory?: string;
  format: 'physical' | 'pdf' | 'both';
  price: {
    physical?: number;
    pdf?: number;
    currency: 'USD' | 'EUR' | 'GBP' | 'SAR' | 'AED';
  };
  rating: number;
  reviewCount: number;
  isbn?: string;
  publisher?: string;
  publishDate: string;
  pages?: number;
  language: 'en' | 'ar' | 'fr';
  coverImage: string;
  samplePages?: string[];
  availability: 'in-stock' | 'low-stock' | 'out-of-stock';
  tags: string[];
  featured: boolean;
  bestseller: boolean;
  newRelease: boolean;
  discount?: {
    percentage: number;
    validUntil: string;
  };
}

// 🏷️ Category Interface
export interface Category {
  id: string;
  name: string;
  nameAr?: string;
  nameFr?: string;
  description: string;
  descriptionAr?: string;
  descriptionFr?: string;
  icon: string;
  color: string;
  bookCount: number;
  featured: boolean;
  parentCategory?: string;
  subcategories?: string[];
  image?: string;
}

// 👤 User Interface
export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  avatar?: string;
  preferences: {
    language: 'en' | 'ar' | 'fr';
    currency: 'USD' | 'EUR' | 'GBP' | 'SAR' | 'AED';
    notifications: {
      newReleases: boolean;
      discounts: boolean;
      orderUpdates: boolean;
    };
  };
  readingHistory: string[]; // Book IDs
  wishlist: string[]; // Book IDs
  orders: string[]; // Order IDs
  createdAt: string;
  lastActive: string;
}

// ⭐ Review Interface
export interface Review {
  id: string;
  bookId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  comment: string;
  helpful: number;
  createdAt: string;
  updatedAt?: string;
}

// 🛒 Order Interface
export interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  total: number;
  currency: 'USD' | 'EUR' | 'GBP' | 'SAR' | 'AED';
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  contactInfo: {
    name: string;
    phone: string;
    email?: string;
    address?: string;
  };
  whatsappMessage: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  estimatedDelivery?: string;
}

// 📦 Order Item Interface
export interface OrderItem {
  bookId: string;
  bookTitle: string;
  format: 'physical' | 'pdf';
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

// 📱 WhatsApp Integration Interface
export interface WhatsAppConfig {
  phoneNumber: string;
  businessName: string;
  defaultMessage: string;
  templates: {
    bookInquiry: string;
    orderConfirmation: string;
    bulkOrder: string;
    generalInquiry: string;
  };
}

// 🔍 Search & Filter Interfaces
export interface SearchFilters {
  query: string;
  category?: string;
  subcategory?: string;
  format?: 'physical' | 'pdf' | 'both';
  priceRange?: {
    min: number;
    max: number;
  };
  rating?: number;
  language?: 'en' | 'ar' | 'fr';
  availability?: 'in-stock' | 'low-stock' | 'out-of-stock';
  sortBy?: 'relevance' | 'price-low' | 'price-high' | 'rating' | 'newest' | 'popularity';
}

// 📊 Analytics Interfaces
export interface BookAnalytics {
  bookId: string;
  views: number;
  wishlistAdds: number;
  whatsappClicks: number;
  orders: number;
  revenue: number;
}

// 🎨 UI State Interfaces
export interface UIState {
  theme: 'light' | 'dark' | 'auto';
  language: 'en' | 'ar' | 'fr';
  viewMode: 'grid' | 'list';
  sidebarOpen: boolean;
  mobileMenuOpen: boolean;
  searchOpen: boolean;
}

// 🔔 Notification Interface
export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  action?: {
    label: string;
    url: string;
  };
  read: boolean;
  createdAt: string;
}

// 📱 Mobile App Interfaces
export interface MobileConfig {
  deepLinking: {
    whatsapp: string;
    phone: string;
    email: string;
  };
  appStore: {
    ios?: string;
    android?: string;
  };
}

// ========================================
// 🚀 UTILITY TYPES & HELPERS
// ========================================

// Generic API Response
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Pagination
export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// Paginated Response
export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: Pagination;
}

// Loading States
export interface LoadingState {
  isLoading: boolean;
  error?: string;
  retry?: () => void;
}

// Form Validation
export interface ValidationError {
  field: string;
  message: string;
}

// ========================================
// 🎯 BUSINESS LOGIC TYPES
// ========================================

// Book Availability Check
export interface AvailabilityCheck {
  bookId: string;
  format: 'physical' | 'pdf';
  available: boolean;
  quantity?: number;
  estimatedDelivery?: string;
}

// Price Calculation
export interface PriceCalculation {
  subtotal: number;
  discount?: number;
  tax?: number;
  shipping?: number;
  total: number;
  currency: 'USD' | 'EUR' | 'GBP' | 'SAR' | 'AED';
}

// WhatsApp Message Generation
export interface WhatsAppMessage {
  template: 'bookInquiry' | 'orderConfirmation' | 'bulkOrder' | 'generalInquiry';
  variables: Record<string, string | number>;
  finalMessage: string;
  encodedUrl: string;
}

// Export all types
export type {
  Book,
  Category,
  User,
  Review,
  Order,
  OrderItem,
  WhatsAppConfig,
  SearchFilters,
  BookAnalytics,
  UIState,
  Notification,
  MobileConfig,
  ApiResponse,
  Pagination,
  PaginatedResponse,
  LoadingState,
  ValidationError,
  AvailabilityCheck,
  PriceCalculation,
  WhatsAppMessage
}; 