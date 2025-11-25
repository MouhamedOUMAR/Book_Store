// ========================================
// 📚 CENTRALIZED DATA MANAGEMENT SYSTEM
// ========================================

import { Book, Category, User, Review, WhatsAppConfig } from '../types';

// ========================================
// 🌟 MOCK DATA GENERATORS
// ========================================

// 📚 Generate Mock Books (Memoized for performance)
let cachedMockBooks: Book[] | null = null;

export const generateMockBooks = (): Book[] => {
  if (cachedMockBooks) {
    return cachedMockBooks;
  }

  cachedMockBooks = [
  {
    id: '1',
    title: 'The Art of Programming',
    author: 'Dr. Sarah Johnson',
    description: 'A comprehensive guide to modern programming techniques and best practices. Perfect for both beginners and experienced developers.',
    category: 'technology',
    subcategory: 'programming',
    format: 'both',
    price: {
      physical: 29.99,
      pdf: 19.99,
      currency: 'USD'
    },
    rating: 4.8,
    reviewCount: 156,
    isbn: '978-0-123456-78-9',
    publisher: 'TechBooks Publishing',
    publishDate: '2024-01-15',
    pages: 450,
    language: 'en',
    coverImage: '/images/books/programming.jpg',
    samplePages: ['/samples/programming-1.pdf', '/samples/programming-2.pdf'],
    availability: 'in-stock',
    tags: ['programming', 'technology', 'software', 'development'],
    featured: true,
    bestseller: true,
    newRelease: false,
    discount: {
      percentage: 15,
      validUntil: '2024-12-31'
    }
  },
  {
    id: '2',
    title: 'Business Strategy Mastery',
    author: 'Ahmed Al-Rashid',
    description: 'Strategic thinking and business development strategies for the modern entrepreneur. Learn from real-world case studies.',
    category: 'business',
    subcategory: 'strategy',
    format: 'both',
    price: {
      physical: 34.99,
      pdf: 24.99,
      currency: 'USD'
    },
    rating: 4.9,
    reviewCount: 89,
    isbn: '978-0-987654-32-1',
    publisher: 'Business Insights Press',
    publishDate: '2024-02-20',
    pages: 380,
    language: 'en',
    coverImage: '/images/books/business.jpg',
    samplePages: ['/samples/business-1.pdf'],
    availability: 'in-stock',
    tags: ['business', 'strategy', 'entrepreneurship', 'management'],
    featured: true,
    bestseller: false,
    newRelease: true
  },
  {
    id: '3',
    title: 'L\'Histoire de la Littérature Française',
    author: 'Marie Dubois',
    description: 'Une exploration complète de la littérature française du Moyen Âge à nos jours. Parfait pour les étudiants et passionnés.',
    category: 'literature',
    subcategory: 'french',
    format: 'physical',
    price: {
      physical: 39.99,
      currency: 'EUR'
    },
    rating: 4.7,
    reviewCount: 67,
    isbn: '978-2-345678-90-1',
    publisher: 'Éditions Littéraires',
    publishDate: '2024-01-10',
    pages: 520,
    language: 'fr',
    coverImage: '/images/books/french-literature.jpg',
    availability: 'low-stock',
    tags: ['literature', 'french', 'history', 'culture'],
    featured: false,
    bestseller: false,
    newRelease: false
  },
  {
    id: '4',
    title: 'علم النفس الحديث',
    author: 'د. فاطمة الزهراء',
    description: 'كتاب شامل في علم النفس الحديث يغطي جميع النظريات والتطبيقات العملية. مناسب للطلاب والمهنيين.',
    category: 'psychology',
    subcategory: 'modern',
    format: 'both',
    price: {
      physical: 25.99,
      pdf: 15.99,
      currency: 'SAR'
    },
    rating: 4.6,
    reviewCount: 43,
    isbn: '978-9960-1234-56-7',
    publisher: 'دار العلم للنشر',
    publishDate: '2024-03-01',
    pages: 320,
    language: 'ar',
    coverImage: '/images/books/psychology.jpg',
    samplePages: ['/samples/psychology-1.pdf'],
    availability: 'in-stock',
    tags: ['psychology', 'science', 'mental-health', 'education'],
    featured: false,
    bestseller: false,
    newRelease: true
  },
  {
    id: '5',
    title: 'The Future of AI',
    author: 'Dr. Michael Chen',
    description: 'Explore the cutting-edge developments in artificial intelligence and machine learning. Understand the impact on society and business.',
    category: 'technology',
    subcategory: 'artificial-intelligence',
    format: 'both',
    price: {
      physical: 44.99,
      pdf: 29.99,
      currency: 'USD'
    },
    rating: 4.9,
    reviewCount: 234,
    isbn: '978-0-111111-22-3',
    publisher: 'Future Tech Books',
    publishDate: '2024-02-15',
    pages: 480,
    language: 'en',
    coverImage: '/images/books/ai-future.jpg',
    samplePages: ['/samples/ai-1.pdf', '/samples/ai-2.pdf'],
    availability: 'in-stock',
    tags: ['AI', 'machine-learning', 'technology', 'future'],
    featured: true,
    bestseller: true,
    newRelease: false
  }
];

  return cachedMockBooks;
};

// 🏷️ Generate Mock Categories (Memoized for performance)
let cachedMockCategories: Category[] | null = null;

export const generateMockCategories = (): Category[] => {
  if (cachedMockCategories) {
    return cachedMockCategories;
  }

  cachedMockCategories = [
  {
    id: 'technology',
    name: 'Technology',
    nameAr: 'التكنولوجيا',
    nameFr: 'Technologie',
    description: 'Latest books on technology, programming, and digital innovation',
    descriptionAr: 'أحدث الكتب في التكنولوجيا والبرمجة والابتكار الرقمي',
    descriptionFr: 'Derniers livres sur la technologie, la programmation et l\'innovation numérique',
    icon: '💻',
    color: '#3B82F6',
    bookCount: 45,
    featured: true,
    subcategories: ['programming', 'artificial-intelligence', 'cybersecurity', 'data-science']
  },
  {
    id: 'business',
    name: 'Business',
    nameAr: 'الأعمال',
    nameFr: 'Affaires',
    description: 'Business strategy, entrepreneurship, and management books',
    descriptionAr: 'كتب استراتيجية الأعمال وريادة الأعمال والإدارة',
    descriptionFr: 'Livres sur la stratégie d\'entreprise, l\'entrepreneuriat et la gestion',
    icon: '💼',
    color: '#10B981',
    bookCount: 38,
    featured: true,
    subcategories: ['strategy', 'marketing', 'finance', 'leadership']
  },
  {
    id: 'literature',
    name: 'Literature',
    nameAr: 'الأدب',
    nameFr: 'Littérature',
    description: 'Classic and contemporary literature from around the world',
    descriptionAr: 'الأدب الكلاسيكي والمعاصر من جميع أنحاء العالم',
    descriptionFr: 'Littérature classique et contemporaine du monde entier',
    icon: '📚',
    color: '#8B5CF6',
    bookCount: 67,
    featured: false,
    subcategories: ['fiction', 'poetry', 'drama', 'french', 'arabic']
  },
  {
    id: 'psychology',
    name: 'Psychology',
    nameAr: 'علم النفس',
    nameFr: 'Psychologie',
    description: 'Understanding the human mind and behavior',
    descriptionAr: 'فهم العقل البشري والسلوك',
    descriptionFr: 'Comprendre l\'esprit et le comportement humains',
    icon: '🧠',
    color: '#F59E0B',
    bookCount: 29,
    featured: false,
    subcategories: ['cognitive', 'behavioral', 'clinical', 'modern']
  },
  {
    id: 'science',
    name: 'Science',
    nameAr: 'العلوم',
    nameFr: 'Science',
    description: 'Scientific discoveries and research across all disciplines',
    descriptionAr: 'الاكتشافات العلمية والبحث في جميع التخصصات',
    descriptionFr: 'Découvertes scientifiques et recherche dans toutes les disciplines',
    icon: '🔬',
    color: '#EF4444',
    bookCount: 52,
    featured: false,
    subcategories: ['physics', 'chemistry', 'biology', 'astronomy']
  }
];

  return cachedMockCategories;
};

// 👤 Generate Mock Users
export const generateMockUsers = (): User[] => [
  {
    id: 'user1',
    email: 'john.doe@example.com',
    name: 'John Doe',
    phone: '+1-555-0123',
    avatar: '/images/avatars/john.jpg',
    preferences: {
      language: 'en',
      currency: 'USD',
      notifications: {
        newReleases: true,
        discounts: true,
        orderUpdates: true
      }
    },
    readingHistory: ['1', '3'],
    wishlist: ['2', '5'],
    orders: ['order1', 'order2'],
    createdAt: '2024-01-01',
    lastActive: '2024-03-15'
  }
];

// ⭐ Generate Mock Reviews
export const generateMockReviews = (): Review[] => [
  {
    id: 'review1',
    bookId: '1',
    userId: 'user1',
    userName: 'John Doe',
    userAvatar: '/images/avatars/john.jpg',
    rating: 5,
    comment: 'Excellent book! Very comprehensive and well-written. Perfect for both beginners and advanced programmers.',
    helpful: 12,
    createdAt: '2024-02-15'
  }
];

// ========================================
// 📱 WHATSAPP INTEGRATION SYSTEM
// ========================================

// WhatsApp Configuration
export const whatsappConfig: WhatsAppConfig = {
  phoneNumber: '+966-50-123-4567', // Replace with actual business number
  businessName: 'Ktabek Book Store',
  defaultMessage: 'Hello! I\'m interested in learning more about your books.',
  templates: {
    bookInquiry: 'Hi! I\'m interested in purchasing "{bookTitle}" by {author}. Can you tell me more about availability and pricing?',
    orderConfirmation: 'Hi! I\'d like to confirm my order for {bookTitle}. Total: {price} {currency}. When can I expect delivery?',
    bulkOrder: 'Hi! I\'d like to place a bulk order for multiple books. Can you help me with pricing and delivery options?',
    generalInquiry: 'Hello! I have a question about your book collection. Can you help me?'
  }
};

// Generate WhatsApp Message
export const generateWhatsAppMessage = (
  template: keyof WhatsAppConfig['templates'],
  variables: Record<string, string | number>
): string => {
  let message = whatsappConfig.templates[template];
  
  // Replace variables in the template
  Object.entries(variables).forEach(([key, value]) => {
    message = message.replace(new RegExp(`{${key}}`, 'g'), String(value));
  });
  
  return message;
};

// Generate WhatsApp URL
export const generateWhatsAppUrl = (message: string): string => {
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${whatsappConfig.phoneNumber.replace(/\D/g, '')}?text=${encodedMessage}`;
};

// ========================================
// 🔍 SEARCH & FILTER FUNCTIONS
// ========================================

// Search books by query
export const searchBooks = (books: Book[], query: string): Book[] => {
  const searchTerm = query.toLowerCase();
  return books.filter(book => 
    book.title.toLowerCase().includes(searchTerm) ||
    book.author.toLowerCase().includes(searchTerm) ||
    book.description.toLowerCase().includes(searchTerm) ||
    book.tags.some(tag => tag.toLowerCase().includes(searchTerm))
  );
};

// Filter books by category
export const filterBooksByCategory = (books: Book[], category: string): Book[] => {
  return books.filter(book => book.category === category);
};

// Filter books by format
export const filterBooksByFormat = (books: Book[], format: 'physical' | 'pdf' | 'both'): Book[] => {
  return books.filter(book => book.format === format || book.format === 'both');
};

// Filter books by price range
export const filterBooksByPrice = (books: Book[], minPrice: number, maxPrice: number): Book[] => {
  return books.filter(book => {
    const physicalPrice = book.price.physical || 0;
    const pdfPrice = book.price.pdf || 0;
    const lowestPrice = Math.min(physicalPrice, pdfPrice);
    return lowestPrice >= minPrice && lowestPrice <= maxPrice;
  });
};

// Sort books
export const sortBooks = (books: Book[], sortBy: string): Book[] => {
  const sortedBooks = [...books];
  
  switch (sortBy) {
    case 'price-low':
      return sortedBooks.sort((a, b) => {
        const aPrice = Math.min(a.price.physical || 0, a.price.pdf || 0);
        const bPrice = Math.min(b.price.physical || 0, b.price.pdf || 0);
        return aPrice - bPrice;
      });
    case 'price-high':
      return sortedBooks.sort((a, b) => {
        const aPrice = Math.min(a.price.physical || 0, a.price.pdf || 0);
        const bPrice = Math.min(b.price.physical || 0, b.price.pdf || 0);
        return bPrice - aPrice;
      });
    case 'rating':
      return sortedBooks.sort((a, b) => b.rating - a.rating);
    case 'newest':
      return sortedBooks.sort((a, b) => new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime());
    case 'popularity':
      return sortedBooks.sort((a, b) => b.reviewCount - a.reviewCount);
    default:
      return sortedBooks;
  }
};

// ========================================
// 📊 DATA ACCESS FUNCTIONS
// ========================================

// Get all books
export const getAllBooks = (): Book[] => generateMockBooks();

// Get book by ID
export const getBookById = (id: string): Book | undefined => {
  return generateMockBooks().find(book => book.id === id);
};

// Get all categories
export const getAllCategories = (): Category[] => generateMockCategories();

// Get category by ID
export const getCategoryById = (id: string): Category | undefined => {
  return generateMockCategories().find(category => category.id === id);
};

// Get featured books
export const getFeaturedBooks = (): Book[] => {
  return generateMockBooks().filter(book => book.featured);
};

// Get bestseller books
export const getBestsellerBooks = (): Book[] => {
  return generateMockBooks().filter(book => book.bestseller);
};

// Get new releases
export const getNewReleases = (): Book[] => {
  return generateMockBooks().filter(book => book.newRelease);
};

// Get books by category
export const getBooksByCategory = (categoryId: string): Book[] => {
  return generateMockBooks().filter(book => book.category === categoryId);
};

// ========================================
// 🎯 EXPORT ALL FUNCTIONS
// ========================================

// Removed redundant re-export block to avoid duplicate exports
// Functions are already exported individually above 