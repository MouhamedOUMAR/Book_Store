// ========================================
// 🗄️ DATABASE SERVICE LAYER
// ========================================

import { supabase, subscribeToRealtime, unsubscribeFromRealtime } from './supabase';
import { logger } from './logger';
import { Book, Category, User, Review, Order, OrderItem, SearchFilters } from '../types';

// ========================================
// 📚 BOOKS SERVICE
// ========================================

export class BooksService {
  // Get all books with optional filters
  static async getBooks(filters?: SearchFilters): Promise<Book[]> {
    try {
      let query = supabase
        .from('books')
        .select(`
          *,
          category:categories(name, name_ar, name_fr, icon, color),
          subcategory:categories!books_subcategory_id_fkey(name, name_ar, name_fr)
        `);

      // Apply filters
      if (filters?.category) {
        query = query.eq('category_id', filters.category);
      }

      if (filters?.format) {
        query = query.eq('format', filters.format);
      }

      if (filters?.availability) {
        query = query.eq('availability', filters.availability);
      }

      if (filters?.language) {
        query = query.eq('language', filters.language);
      }

      if (filters?.priceRange) {
        if (filters.priceRange.min !== undefined) {
          query = query.gte('price_physical', filters.priceRange.min);
        }
        if (filters.priceRange.max !== undefined) {
          query = query.lte('price_physical', filters.priceRange.max);
        }
      }

      if (filters?.rating) {
        query = query.gte('rating', filters.rating);
      }

      // Apply sorting
      if (filters?.sortBy) {
        switch (filters.sortBy) {
          case 'price-low':
            query = query.order('price_physical', { ascending: true });
            break;
          case 'price-high':
            query = query.order('price_physical', { ascending: false });
            break;
          case 'rating':
            query = query.order('rating', { ascending: false });
            break;
          case 'newest':
            query = query.order('created_at', { ascending: false });
            break;
          case 'popularity':
            query = query.order('views_count', { ascending: false });
            break;
          default:
            query = query.order('created_at', { ascending: false });
        }
      } else {
        query = query.order('created_at', { ascending: false });
      }

      const { data, error } = await query;

      if (error) {
        logger.error('Error fetching books', error);
        throw error;
      }

      // Transform data to match our Book interface
      const books: Book[] = data.map(book => ({
        id: book.id,
        title: book.title,
        author: book.author,
        description: book.description,
        category: book.category?.name || '',
        subcategory: book.subcategory?.name,
        format: book.format,
        price: {
          physical: book.price_physical,
          pdf: book.price_pdf,
          currency: book.currency
        },
        rating: book.rating,
        reviewCount: book.review_count,
        isbn: book.isbn,
        publisher: book.publisher,
        publishDate: book.publish_date,
        pages: book.pages,
        language: book.language,
        coverImage: book.cover_image_url,
        samplePages: book.sample_pages || [],
        availability: book.availability,
        tags: book.tags || [],
        featured: book.featured,
        bestseller: book.bestseller,
        newRelease: book.new_release,
        discount: book.discount_percentage ? {
          percentage: book.discount_percentage,
          validUntil: book.discount_valid_until
        } : undefined
      }));

      logger.info(`Fetched ${books.length} books`);
      return books;
    } catch (error) {
      logger.error('Error in getBooks', error);
      throw error;
    }
  }

  // Get book by ID
  static async getBookById(id: string): Promise<Book | null> {
    try {
      const { data, error } = await supabase
        .from('books')
        .select(`
          *,
          category:categories(name, name_ar, name_fr, icon, color),
          subcategory:categories!books_subcategory_id_fkey(name, name_ar, name_fr)
        `)
        .eq('id', id)
        .single();

      if (error) {
        logger.error('Error fetching book by ID', error);
        return null;
      }

      // Increment view count
      await this.incrementViews(id);

      // Transform data
      const book: Book = {
        id: data.id,
        title: data.title,
        author: data.author,
        description: data.description,
        category: data.category?.name || '',
        subcategory: data.subcategory?.name,
        format: data.format,
        price: {
          physical: data.price_physical,
          pdf: data.price_pdf,
          currency: data.currency
        },
        rating: data.rating,
        reviewCount: data.review_count,
        isbn: data.isbn,
        publisher: data.publisher,
        publishDate: data.publish_date,
        language: data.language,
        coverImage: data.cover_image_url,
        samplePages: data.sample_pages || [],
        availability: data.availability,
        tags: data.tags || [],
        featured: data.featured,
        bestseller: data.bestseller,
        newRelease: data.new_release,
        discount: data.discount_percentage ? {
          percentage: data.discount_percentage,
          validUntil: data.discount_valid_until
        } : undefined
      };

      logger.info(`Fetched book: ${book.title}`);
      return book;
    } catch (error) {
      logger.error('Error in getBookById', error);
      return null;
    }
  }

  // Search books
  static async searchBooks(query: string): Promise<Book[]> {
    try {
      const { data, error } = await supabase
        .from('books')
        .select(`
          *,
          category:categories(name, name_ar, name_fr, icon, color)
        `)
        .textSearch('title', query)
        .order('created_at', { ascending: false });

      if (error) {
        logger.error('Error searching books', error);
        throw error;
      }

      // Transform data
      const books: Book[] = data.map(book => ({
        id: book.id,
        title: book.title,
        author: book.author,
        description: book.description,
        category: book.category?.name || '',
        format: book.format,
        price: {
          physical: book.price_physical,
          pdf: book.price_pdf,
          currency: book.currency
        },
        rating: book.rating,
        reviewCount: book.review_count,
        language: book.language,
        coverImage: book.cover_image_url,
        availability: book.availability,
        tags: book.tags || [],
        featured: book.featured,
        bestseller: book.bestseller,
        newRelease: book.new_release
      }));

      logger.info(`Search results: ${books.length} books found for "${query}"`);
      return books;
    } catch (error) {
      logger.error('Error in searchBooks', error);
      throw error;
    }
  }

  // Get featured books
  static async getFeaturedBooks(): Promise<Book[]> {
    try {
      const { data, error } = await supabase
        .from('books')
        .select(`
          *,
          category:categories(name, name_ar, name_fr, icon, color)
        `)
        .eq('featured', true)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) {
        logger.error('Error fetching featured books', error);
        throw error;
      }

      // Transform data
      const books: Book[] = data.map(book => ({
        id: book.id,
        title: book.title,
        author: book.author,
        description: book.description,
        category: book.category?.name || '',
        format: book.format,
        price: {
          physical: book.price_physical,
          pdf: book.price_pdf,
          currency: book.currency
        },
        rating: book.rating,
        reviewCount: book.review_count,
        language: book.language,
        coverImage: book.cover_image_url,
        availability: book.availability,
        tags: book.tags || [],
        featured: book.featured,
        bestseller: book.bestseller,
        newRelease: book.new_release
      }));

      logger.info(`Fetched ${books.length} featured books`);
      return books;
    } catch (error) {
      logger.error('Error in getFeaturedBooks', error);
      throw error;
    }
  }

  // Get bestseller books
  static async getBestsellers(): Promise<Book[]> {
    try {
      const { data, error } = await supabase
        .from('books')
        .select(`
          *,
          category:categories(name, name_ar, name_fr, icon, color)
        `)
        .eq('bestseller', true)
        .order('rating', { ascending: false })
        .order('review_count', { ascending: false })
        .limit(10);

      if (error) {
        logger.error('Error fetching bestsellers', error);
        throw error;
      }

      // Transform data to match our Book interface
      const books: Book[] = data.map(book => ({
        id: book.id,
        title: book.title,
        author: book.author,
        description: book.description,
        category: book.category?.name || '',
        format: book.format,
        price: {
          physical: book.price_physical,
          pdf: book.price_pdf,
          currency: book.currency
        },
        rating: book.rating,
        reviewCount: book.review_count,
        isbn: book.isbn,
        publisher: book.publisher,
        publishDate: book.publish_date,
        language: book.language,
        coverImage: book.cover_image_url,
        availability: book.availability,
        tags: book.tags || [],
        featured: book.featured,
        bestseller: book.bestseller,
        newRelease: book.new_release
      }));

      logger.info(`Fetched ${books.length} bestseller books`);
      return books;
    } catch (error) {
      logger.error('Error in getBestsellers', error);
      return [];
    }
  }

  // Get new release books
  static async getNewReleases(): Promise<Book[]> {
    try {
      const { data, error } = await supabase
        .from('books')
        .select(`
          *,
          category:categories(name, name_ar, name_fr, icon, color)
        `)
        .eq('new_release', true)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) {
        logger.error('Error fetching new releases', error);
        throw error;
      }

      // Transform data to match our Book interface
      const books: Book[] = data.map(book => ({
        id: book.id,
        title: book.title,
        author: book.author,
        description: book.description,
        category: book.category?.name || '',
        format: book.format,
        price: {
          physical: book.price_physical,
          pdf: book.price_pdf,
          currency: book.currency
        },
        rating: book.rating,
        reviewCount: book.review_count,
        isbn: book.isbn,
        publisher: book.publisher,
        publishDate: book.publish_date,
        language: book.language,
        coverImage: book.cover_image_url,
        availability: book.availability,
        tags: book.tags || [],
        featured: book.featured,
        bestseller: book.bestseller,
        newRelease: book.new_release
      }));

      logger.info(`Fetched ${books.length} new release books`);
      return books;
    } catch (error) {
      logger.error('Error in getNewReleases', error);
      return [];
    }
  }

  // Increment book views
  static async incrementViews(bookId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('books')
        .update({ views_count: supabase.raw('views_count + 1') })
        .eq('id', bookId);

      if (error) {
        logger.error('Error incrementing book views', error);
      }
    } catch (error) {
      logger.error('Error in incrementViews', error);
    }
  }

  // Increment WhatsApp clicks
  static async incrementWhatsAppClicks(bookId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('books')
        .update({ whatsapp_clicks: supabase.raw('whatsapp_clicks + 1') })
        .eq('id', bookId);

      if (error) {
        logger.error('Error incrementing WhatsApp clicks', error);
      }
    } catch (error) {
      logger.error('Error in incrementWhatsAppClicks', error);
    }
  }
}

// ========================================
// 🏷️ CATEGORIES SERVICE
// ========================================

export class CategoriesService {
  // Get all categories
  static async getCategories(): Promise<Category[]> {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('name', { ascending: true });

      if (error) {
        logger.error('Error fetching categories', error);
        throw error;
      }

      // Transform data
      const categories: Category[] = data.map(cat => ({
        id: cat.id,
        name: cat.name,
        nameAr: cat.name_ar,
        nameFr: cat.name_fr,
        description: cat.description,
        descriptionAr: cat.description_ar,
        descriptionFr: cat.description_fr,
        icon: cat.icon,
        color: cat.color,
        image: cat.image_url,
        parentCategory: cat.parent_id,
        featured: cat.featured,
        bookCount: 0 // Will be updated separately
      }));

      logger.info(`Fetched ${categories.length} categories`);
      return categories;
    } catch (error) {
      logger.error('Error in getCategories', error);
      throw error;
    }
  }

  // Get category by ID
  static async getCategoryById(id: string): Promise<Category | null> {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        logger.error('Error fetching category by ID', error);
        return null;
      }

      // Transform data
      const category: Category = {
        id: data.id,
        name: data.name,
        nameAr: data.name_ar,
        nameFr: data.name_fr,
        description: data.description,
        descriptionAr: data.description_ar,
        descriptionFr: data.description_fr,
        icon: data.icon,
        color: data.color,
        image: data.image_url,
        parentCategory: data.parent_id,
        featured: data.featured,
        bookCount: 0
      };

      logger.info(`Fetched category: ${category.name}`);
      return category;
    } catch (error) {
      logger.error('Error in getCategoryById', error);
      return null;
    }
  }

  // Get books by category
  static async getBooksByCategory(categoryId: string): Promise<Book[]> {
    try {
      const { data, error } = await supabase
        .from('books')
        .select(`
          *,
          category:categories(name, name_ar, name_fr, icon, color)
        `)
        .eq('category_id', categoryId)
        .order('created_at', { ascending: false });

      if (error) {
        logger.error('Error fetching books by category', error);
        throw error;
      }

      // Transform data
      const books: Book[] = data.map(book => ({
        id: book.id,
        title: book.title,
        author: book.author,
        description: book.description,
        category: book.category?.name || '',
        format: book.format,
        price: {
          physical: book.price_physical,
          pdf: book.price_pdf,
          currency: book.currency
        },
        rating: book.rating,
        reviewCount: book.review_count,
        language: book.language,
        coverImage: book.cover_image_url,
        availability: book.availability,
        tags: book.tags || [],
        featured: book.featured,
        bestseller: book.bestseller,
        newRelease: book.new_release
      }));

      logger.info(`Fetched ${books.length} books for category ${categoryId}`);
      return books;
    } catch (error) {
      logger.error('Error in getBooksByCategory', error);
      throw error;
    }
  }
}

// ========================================
// 👥 USERS SERVICE
// ========================================

export class UsersService {
  // Get current user profile
  static async getCurrentUser(): Promise<User | null> {
    try {
      const { data: { user }, error } = await supabase.auth.getUser();

      if (error || !user) {
        logger.error('Error getting current user', error);
        return null;
      }

      // Get user profile from our users table
      const { data: profile, error: profileError } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profileError) {
        logger.error('Error fetching user profile', error);
        return null;
      }

      // Transform data
      const userProfile: User = {
        id: profile.id,
        email: profile.email,
        name: profile.name,
        phone: profile.phone,
        avatar: profile.avatar_url,
        preferences: profile.preferences || {},
        readingHistory: profile.reading_history || [],
        wishlist: profile.wishlist || [],
        orders: [],
        createdAt: profile.created_at,
        lastActive: profile.last_active
      };

      logger.info(`Fetched user profile: ${userProfile.name}`);
      return userProfile;
    } catch (error) {
      logger.error('Error in getCurrentUser', error);
      return null;
    }
  }

  // Update user profile
  static async updateProfile(updates: Partial<User>): Promise<boolean> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        logger.error('No authenticated user found');
        return false;
      }

      const { error } = await supabase
        .from('users')
        .update({
          name: updates.name,
          phone: updates.phone,
          avatar_url: updates.avatar,
          preferences: updates.preferences,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id);

      if (error) {
        logger.error('Error updating user profile', error);
        return false;
      }

      logger.info('User profile updated successfully');
      return true;
    } catch (error) {
      logger.error('Error in updateProfile', error);
      return false;
    }
  }
}

// ========================================
// 🛒 ORDERS SERVICE
// ========================================

export class OrdersService {
  // Create new order
  static async createOrder(orderData: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>): Promise<string | null> {
    try {
      const { data, error } = await supabase
        .from('orders')
        .insert({
          user_id: orderData.userId,
          contact_name: orderData.contactInfo.name,
          contact_phone: orderData.contactInfo.phone,
          contact_email: orderData.contactInfo.email,
          contact_address: orderData.contactInfo.address,
          total_amount: orderData.total,
          currency: orderData.currency,
          status: orderData.status,
          whatsapp_message: orderData.whatsappMessage,
          notes: orderData.notes,
          estimated_delivery: orderData.estimatedDelivery
        })
        .select('id')
        .single();

      if (error) {
        logger.error('Error creating order', error);
        return null;
      }

      // Create order items
      for (const item of orderData.items) {
        await this.createOrderItem(data.id, item);
      }

      logger.info(`Order created successfully: ${data.id}`);
      return data.id;
    } catch (error) {
      logger.error('Error in createOrder', error);
      return null;
    }
  }

  // Create order item
  private static async createOrderItem(orderId: string, item: OrderItem): Promise<void> {
    try {
      const { error } = await supabase
        .from('order_items')
        .insert({
          order_id: orderId,
          book_id: item.bookId,
          book_title: item.bookTitle,
          format: item.format,
          quantity: item.quantity,
          unit_price: item.unitPrice,
          total_price: item.totalPrice
        });

      if (error) {
        logger.error('Error creating order item', error);
      }
    } catch (error) {
      logger.error('Error in createOrderItem', error);
    }
  }

  // Get user orders
  static async getUserOrders(userId: string): Promise<Order[]> {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          order_items(*)
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) {
        logger.error('Error fetching user orders', error);
        throw error;
      }

      // Transform data
      const orders: Order[] = data.map(order => ({
        id: order.id,
        userId: order.user_id,
        items: order.order_items.map(item => ({
          bookId: item.book_id,
          bookTitle: item.book_title,
          format: item.format,
          quantity: item.quantity,
          unitPrice: item.unit_price,
          totalPrice: item.total_price
        })),
        total: order.total_amount,
        currency: order.currency,
        status: order.status,
        contactInfo: {
          name: order.contact_name,
          phone: order.contact_phone,
          email: order.contact_email,
          address: order.contact_address
        },
        whatsappMessage: order.whatsapp_message,
        notes: order.notes,
        createdAt: order.created_at,
        updatedAt: order.updated_at,
        estimatedDelivery: order.estimated_delivery
      }));

      logger.info(`Fetched ${orders.length} orders for user ${userId}`);
      return orders;
    } catch (error) {
      logger.error('Error in getUserOrders', error);
      throw error;
    }
  }
}

// ========================================
// 📱 WHATSAPP SERVICE
// ========================================

export class WhatsAppService {
  // Get WhatsApp configuration
  static async getConfig() {
    try {
      const { data, error } = await supabase
        .from('whatsapp_integration')
        .select('*')
        .eq('is_active', true)
        .single();

      if (error) {
        logger.error('Error fetching WhatsApp config', error);
        return null;
      }

      return data;
    } catch (error) {
      logger.error('Error in getWhatsAppConfig', error);
      return null;
    }
  }

  // Generate WhatsApp message
  static generateMessage(template: string, variables: Record<string, string | number>): string {
    let message = template;
    
    // Replace variables in the template
    Object.entries(variables).forEach(([key, value]) => {
      message = message.replace(new RegExp(`{${key}}`, 'g'), String(value));
    });
    
    return message;
  }

  // Generate WhatsApp URL
  static generateURL(phoneNumber: string, message: string): string {
    const encodedMessage = encodeURIComponent(message);
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
  }
}

// ========================================
// 🔄 REAL-TIME SUBSCRIPTIONS
// ========================================

export class RealtimeService {
  private static subscriptions: Map<string, any> = new Map();

  // Subscribe to book changes
  static subscribeToBooks(callback: (payload: any) => void): string {
    const subscriptionId = 'books_subscription';
    
    if (this.subscriptions.has(subscriptionId)) {
      this.unsubscribeFromBooks();
    }

    const subscription = subscribeToRealtime('books', '*', callback);
    this.subscriptions.set(subscriptionId, subscription);
    
    logger.info('Subscribed to books real-time updates');
    return subscriptionId;
  }

  // Subscribe to order changes
  static subscribeToOrders(callback: (payload: any) => void): string {
    const subscriptionId = 'orders_subscription';
    
    if (this.subscriptions.has(subscriptionId)) {
      this.unsubscribeFromOrders();
    }

    const subscription = subscribeToRealtime('orders', '*', callback);
    this.subscriptions.set(subscriptionId, subscription);
    
    logger.info('Subscribed to orders real-time updates');
    return subscriptionId;
  }

  // Unsubscribe from books
  static unsubscribeFromBooks(): void {
    const subscriptionId = 'books_subscription';
    const subscription = this.subscriptions.get(subscriptionId);
    
    if (subscription) {
      unsubscribeFromRealtime(subscription);
      this.subscriptions.delete(subscriptionId);
      logger.info('Unsubscribed from books real-time updates');
    }
  }

  // Unsubscribe from orders
  static unsubscribeFromOrders(): void {
    const subscriptionId = 'orders_subscription';
    const subscription = this.subscriptions.get(subscriptionId);
    
    if (subscription) {
      unsubscribeFromRealtime(subscription);
      this.subscriptions.delete(subscriptionId);
      logger.info('Unsubscribed from orders real-time updates');
    }
  }

  // Unsubscribe from all
  static unsubscribeFromAll(): void {
    this.subscriptions.forEach((subscription, id) => {
      unsubscribeFromRealtime(subscription);
      logger.info(`Unsubscribed from ${id}`);
    });
    this.subscriptions.clear();
  }
}

