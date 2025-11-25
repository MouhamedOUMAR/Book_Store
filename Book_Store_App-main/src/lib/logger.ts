// ========================================
// 📝 COMPREHENSIVE LOGGING & DEBUGGING
// ========================================

// ========================================
// 🎯 LOG LEVELS & CONFIGURATION
// ========================================

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  CRITICAL = 4
}

export interface LoggerConfig {
  level: LogLevel;
  enableConsole: boolean;
  enableFile: boolean;
  enableRemote: boolean;
  remoteEndpoint?: string;
  maxFileSize: number; // in MB
  maxFiles: number;
  includeTimestamp: boolean;
  includeContext: boolean;
  includeUserAgent: boolean;
  includeUrl: boolean;
}

// Default configuration
export const defaultLoggerConfig: LoggerConfig = {
  level: process.env.NODE_ENV === 'production' ? LogLevel.INFO : LogLevel.DEBUG,
  enableConsole: true,
  enableFile: false, // Browser doesn't support file logging
  enableRemote: false,
  maxFileSize: 10,
  maxFiles: 5,
  includeTimestamp: true,
  includeContext: true,
  includeUserAgent: true,
  includeUrl: true
};

// ========================================
// 🚀 LOGGER CLASS
// ========================================

export class Logger {
  private config: LoggerConfig;
  private context: string;

  constructor(context: string = 'App', config?: Partial<LoggerConfig>) {
    this.context = context;
    this.config = { ...defaultLoggerConfig, ...config };
  }

  // Create logger with context
  withContext(context: string): Logger {
    return new Logger(context, this.config);
  }

  // Debug logging
  debug(message: string, data?: any, context?: string): void {
    this.log(LogLevel.DEBUG, message, data, context);
  }

  // Info logging
  info(message: string, data?: any, context?: string): void {
    this.log(LogLevel.INFO, message, data, context);
  }

  // Warning logging
  warn(message: string, data?: any, context?: string): void {
    this.log(LogLevel.WARN, message, data, context);
  }

  // Error logging
  error(message: string, error?: any, context?: string): void {
    this.log(LogLevel.ERROR, message, error, context);
  }

  // Critical logging
  critical(message: string, error?: any, context?: string): void {
    this.log(LogLevel.CRITICAL, message, error, context);
  }

  // Main logging method
  private log(level: LogLevel, message: string, data?: any, context?: string): void {
    if (level < this.config.level) return;

    const logContext = context || this.context;
    const timestamp = this.config.includeTimestamp ? new Date().toISOString() : undefined;
    const url = this.config.includeUrl ? window.location.href : undefined;
    const userAgent = this.config.includeUserAgent ? navigator.userAgent : undefined;

    const logEntry = {
      level: LogLevel[level],
      timestamp,
      context: logContext,
      message,
      data,
      url,
      userAgent
    };

    // Console logging
    if (this.config.enableConsole) {
      this.logToConsole(level, logEntry);
    }

    // Remote logging
    if (this.config.enableRemote && this.config.remoteEndpoint) {
      this.logToRemote(logEntry);
    }

    // Store in memory for debugging
    this.storeLog(logEntry);
  }

  // Console logging with colors
  private logToConsole(level: LogLevel, logEntry: any): void {
    const { level: levelName, message, context, data, timestamp } = logEntry;
    
    const timestampStr = timestamp ? `[${timestamp}]` : '';
    const contextStr = context ? `[${context}]` : '';
    const prefix = `${timestampStr} ${contextStr}`.trim();

    switch (level) {
      case LogLevel.DEBUG:
        console.debug(`🐛 ${prefix} ${message}`, data || '');
        break;
      case LogLevel.INFO:
        console.info(`ℹ️ ${prefix} ${message}`, data || '');
        break;
      case LogLevel.WARN:
        console.warn(`⚠️ ${prefix} ${message}`, data || '');
        break;
      case LogLevel.ERROR:
        console.error(`❌ ${prefix} ${message}`, data || '');
        break;
      case LogLevel.CRITICAL:
        console.error(`🚨 ${prefix} ${message}`, data || '');
        break;
    }
  }

  // Remote logging
  private async logToRemote(logEntry: any): Promise<void> {
    try {
      if (this.config.remoteEndpoint) {
        await fetch(this.config.remoteEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(logEntry)
        });
      }
    } catch (error) {
      // Don't log remote logging errors to avoid infinite loops
      console.error('Failed to send log to remote endpoint:', error);
    }
  }

  // Store logs in memory for debugging
  private storeLog(logEntry: any): void {
    if (!window.__appLogs__) {
      window.__appLogs__ = [];
    }
    
    window.__appLogs__.push(logEntry);
    
    // Keep only last 1000 logs
    if (window.__appLogs__.length > 1000) {
      window.__appLogs__ = window.__appLogs__.slice(-1000);
    }
  }

  // Get stored logs
  getLogs(): any[] {
    return window.__appLogs__ || [];
  }

  // Clear stored logs
  clearLogs(): void {
    if (window.__appLogs__) {
      window.__appLogs__ = [];
    }
  }

  // Export logs as JSON
  exportLogs(): string {
    return JSON.stringify(this.getLogs(), null, 2);
  }
}

// ========================================
// 🔍 DEBUGGING UTILITIES
// ========================================

// Performance measurement
export const measurePerformance = <T>(name: string, fn: () => T): T => {
  const start = performance.now();
  const result = fn();
  const end = performance.now();
  
  logger.info(`Performance: ${name} took ${(end - start).toFixed(2)}ms`);
  return result;
};

// Async performance measurement
export const measureAsyncPerformance = async <T>(name: string, fn: () => Promise<T>): Promise<T> => {
  const start = performance.now();
  const result = await fn();
  const end = performance.now();
  
  logger.info(`Performance: ${name} took ${(end - start).toFixed(2)}ms`);
  return result;
};

// Memory usage tracking
export const logMemoryUsage = (): void => {
  if ('memory' in performance) {
    const memory = (performance as any).memory;
    logger.info('Memory Usage', {
      used: `${(memory.usedJSHeapSize / 1024 / 1024).toFixed(2)} MB`,
      total: `${(memory.totalJSHeapSize / 1024 / 1024).toFixed(2)} MB`,
      limit: `${(memory.jsHeapSizeLimit / 1024 / 1024).toFixed(2)} MB`
    });
  }
};

// Component lifecycle logging
export const logComponentLifecycle = (componentName: string, phase: 'mount' | 'update' | 'unmount'): void => {
  logger.debug(`Component ${componentName} ${phase}`, {
    component: componentName,
    phase,
    timestamp: Date.now()
  });
};

// API call logging
export const logApiCall = (endpoint: string, method: string, data?: any, response?: any): void => {
  logger.info(`API Call: ${method} ${endpoint}`, {
    endpoint,
    method,
    requestData: data,
    responseData: response,
    timestamp: Date.now()
  });
};

// User action logging
export const logUserAction = (action: string, data?: any): void => {
  logger.info(`User Action: ${action}`, {
    action,
    data,
    timestamp: Date.now(),
    url: window.location.href
  });
};

// Error logging with context
export const logErrorWithContext = (error: any, context: string, additionalData?: any): void => {
  logger.error(`Error in ${context}`, {
    error: error.message || error,
    stack: error.stack,
    context,
    additionalData,
    timestamp: Date.now(),
    url: window.location.href
  });
};

// ========================================
// 🎨 DEVELOPMENT TOOLS
// ========================================

// Enable debug mode in development
export const enableDebugMode = (): void => {
  if (process.env.NODE_ENV === 'development') {
    // Expose logger to window for debugging
    (window as any).__logger__ = logger;
    (window as any).__appLogs__ = [];
    
    // Add debug commands to console
    console.log('🔧 Debug mode enabled!');
    console.log('Available commands:');
    console.log('  window.__logger__.getLogs() - Get all logs');
    console.log('  window.__logger__.exportLogs() - Export logs as JSON');
    console.log('  window.__logger__.clearLogs() - Clear stored logs');
    console.log('  window.__appLogs__ - Access logs directly');
  }
};

// Development-only logging
export const devLog = (message: string, data?: any): void => {
  if (process.env.NODE_ENV === 'development') {
    logger.debug(message, data);
  }
};

// ========================================
// 📱 MOBILE DEBUGGING
// ========================================

// Check if running on mobile
export const isMobile = (): boolean => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
};

// Mobile-specific logging
export const logMobileInfo = (): void => {
  if (isMobile()) {
    logger.info('Mobile Device Detected', {
      userAgent: navigator.userAgent,
      screenSize: `${window.screen.width}x${window.screen.height}`,
      viewport: `${window.innerWidth}x${window.innerHeight}`,
      orientation: window.screen.orientation?.type || 'unknown'
    });
  }
};

// ========================================
// 🚀 INITIALIZATION & EXPORTS
// ========================================

// Create main logger instance
export const logger = new Logger('App');

// Initialize debug mode in development
if (process.env.NODE_ENV === 'development') {
  enableDebugMode();
  logMobileInfo();
}

// Type declaration for global logs
declare global {
  interface Window {
    __appLogs__?: any[];
    __logger__?: Logger;
  }
} 