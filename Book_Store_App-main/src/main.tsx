import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { logger } from './lib/logger'
import { initializeSupabase } from './lib/supabase'
import ErrorBoundary from './components/ErrorBoundary'

// Initialize logging
logger.info('🚀 Ktabek Book Store App Starting...')

console.log('main.tsx is running...')

const rootElement = document.getElementById('root')
console.log('Root element:', rootElement)

if (rootElement) {
  logger.info('Root element found, initializing Supabase...')
  
  // Initialize Supabase before rendering the app
  initializeSupabase().then((success) => {
    if (success) {
      logger.info('Supabase initialized successfully, rendering app...')
      ReactDOM.createRoot(rootElement).render(
        <React.StrictMode>
          <ErrorBoundary>
            <App />
          </ErrorBoundary>
        </React.StrictMode>,
      )
      logger.info('App rendered successfully! 🎉')
    } else {
      logger.error('Failed to initialize Supabase, app cannot start!')
      // Render error state
      ReactDOM.createRoot(rootElement).render(
        <div className="min-h-screen bg-red-50 flex items-center justify-center">
          <div className="text-center p-8">
            <h1 className="text-2xl font-bold text-red-800 mb-4">Database Connection Failed</h1>
            <p className="text-red-600 mb-4">Unable to connect to the database. Please check your configuration.</p>
            <p className="text-sm text-red-500">Check the console for more details.</p>
          </div>
        </div>
      )
    }
  }).catch((error) => {
    logger.error('Error during Supabase initialization', error)
    // Render error state
    ReactDOM.createRoot(rootElement).render(
      <div className="min-h-screen bg-red-50 flex items-center justify-center">
        <div className="text-center p-8">
          <h1 className="text-2xl font-bold text-red-800 mb-4">Initialization Error</h1>
          <p className="text-red-600 mb-4">An error occurred while starting the application.</p>
          <p className="text-sm text-red-500">Check the console for more details.</p>
        </div>
      </div>
    )
  })
} else {
  logger.critical('Root element not found! App cannot start!')
  console.error('Root element not found!')
} 