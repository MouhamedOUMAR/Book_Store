// ========================================
// 🗄️ SUPABASE CLIENT CONFIGURATION
// ========================================

import { createClient } from '@supabase/supabase-js';
import { logger } from './logger';

// ========================================
// 🌍 ENVIRONMENT CONFIGURATION
// ========================================

// Supabase configuration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key';

// Validate environment variables
if (!supabaseUrl || supabaseUrl === 'https://your-project.supabase.co') {
  logger.warn('Supabase URL not configured. Please set VITE_SUPABASE_URL in your .env file');
}

if (!supabaseAnonKey || supabaseAnonKey === 'your-anon-key') {
  logger.warn('Supabase Anon Key not configured. Please set VITE_SUPABASE_ANON_KEY in your .env file');
}

// ========================================
// 🚀 SUPABASE CLIENT INSTANCE
// ========================================

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  },
  realtime: {
    params: {
      eventsPerSecond: 10
    }
  },
  global: {
    headers: {
      'X-Client-Info': 'ktabek-bookstore-app'
    }
  }
});

// ========================================
// 🔍 CLIENT VALIDATION
// ========================================

// Test connection on initialization
const testSupabaseConnection = async (): Promise<boolean> => {
  try {
    // Test with a simple query that should always work
    const { data, error } = await supabase
      .from('users')
      .select('count')
      .limit(1);

    if (error) {
      logger.error('Supabase connection test failed', error);
      // Try alternative test
      const { error: altError } = await supabase.auth.getSession();
      if (altError) {
        logger.error('Supabase auth test also failed', altError);
        return false;
      }
      logger.warn('Database query failed but auth works - this might be normal for new setups');
      return true;
    }

    logger.info('Supabase connection successful! 🎉');
    return true;
  } catch (error) {
    logger.error('Supabase connection test error', error);
    return false;
  }
};

// ========================================
// 📱 REAL-TIME SUBSCRIPTION HELPERS
// ========================================

// Subscribe to real-time changes
const subscribeToRealtime = (
  table: string,
  event: 'INSERT' | 'UPDATE' | 'DELETE' | '*',
  callback: (payload: any) => void
) => {
  const subscription = supabase
    .channel(`${table}_changes`)
    .on(
      'postgres_changes',
      {
        event,
        schema: 'public',
        table
      },
      callback
    )
    .subscribe();

  logger.info(`Subscribed to ${table} ${event} events`);
  return subscription;
};

// Unsubscribe from real-time changes
const unsubscribeFromRealtime = (subscription: any) => {
  if (subscription) {
    supabase.removeChannel(subscription);
    logger.info('Unsubscribed from real-time events');
  }
};

// ========================================
// 🔐 AUTHENTICATION HELPERS
// ========================================

// Get current user
const getCurrentUser = async () => {
  const { data: { user }, error } = await supabase.auth.getUser();
  
  if (error) {
    logger.error('Error getting current user', error);
    return null;
  }
  
  return user;
};

// Sign out user
const signOutUser = async () => {
  const { error } = await supabase.auth.signOut();
  
  if (error) {
    logger.error('Error signing out user', error);
    return false;
  }
  
  logger.info('User signed out successfully');
  return true;
};

// ========================================
// 📊 DATABASE HEALTH CHECK
// ========================================

// Check database health
const checkDatabaseHealth = async () => {
  try {
    const startTime = performance.now();
    
    // Test basic query
    const { data, error } = await supabase
      .from('books')
      .select('id')
      .limit(1);
    
    const endTime = performance.now();
    const responseTime = endTime - startTime;
    
    if (error) {
      logger.error('Database health check failed', error);
      return {
        status: 'error',
        message: error.message,
        responseTime: null
      };
    }
    
    logger.info(`Database health check passed in ${responseTime.toFixed(2)}ms`);
    return {
      status: 'healthy',
      message: 'Database is responding normally',
      responseTime: responseTime
    };
  } catch (error) {
    logger.error('Database health check error', error);
    return {
      status: 'error',
      message: 'Database health check failed',
      responseTime: null
    };
  }
};

// ========================================
// 🚀 INITIALIZATION
// ========================================

// Initialize Supabase on app start
const initializeSupabase = async () => {
  logger.info('Initializing Supabase client...');
  
  try {
    // Test connection
    const isConnected = await testSupabaseConnection();
    
    if (isConnected) {
      // Check database health
      const health = await checkDatabaseHealth();
      
      if (health.status === 'healthy') {
        logger.info('Supabase initialized successfully! 🎉');
        return true;
      } else {
        logger.warn('Supabase initialized with warnings', health);
        return true;
      }
    } else {
      logger.error('Failed to initialize Supabase');
      return false;
    }
  } catch (error) {
    logger.error('Error initializing Supabase', error);
    return false;
  }
};

// ========================================
// 📝 EXPORTS
// ========================================

export {
  testSupabaseConnection,
  subscribeToRealtime,
  unsubscribeFromRealtime,
  getCurrentUser,
  signOutUser,
  checkDatabaseHealth,
  initializeSupabase
};

// Export types for use in other files
export type { SupabaseClient } from '@supabase/supabase-js'; 