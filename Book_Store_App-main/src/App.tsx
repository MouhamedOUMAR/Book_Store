import React from 'react'
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import { TranslationProvider } from './contexts/TranslationContext'
import { ThemeProvider } from './contexts/ThemeContext'
import { AuthProvider } from './contexts/AuthContext'
import Header from './components/Header'
import Footer from './components/Footer'
import Home from './pages/Home'
import Books from './pages/Books'
import Categories from './pages/Categories'
import BookDetail from './pages/BookDetail'
import Login from './pages/Login'
import ResetPassword from './pages/ResetPassword'
import OrderHistory from './pages/OrderHistory'
import AdminLogin from './pages/AdminLogin'
import AdminSetup from './pages/AdminSetup'
import AdminDashboard from './pages/AdminDashboard'
import AdminBooks from './pages/AdminBooks'
import AdminBookEditor from './pages/AdminBookEditor'
import AdminCategories from './pages/AdminCategories'
import AdminLayout from './components/AdminLayout'
import ComingSoon from './components/ComingSoon'
import { AdminRoute } from './components/ProtectedRoute'
import AdminOrders from './pages/AdminOrders'
import AdminCustomers from './pages/AdminCustomers'
import AdminAnalytics from './pages/AdminAnalytics'
import AdminSettings from './pages/AdminSettings'
import Profile from './pages/Profile'
import Settings from './pages/Settings'

function App() {
  console.log('App component rendering...')

  return (
    <ThemeProvider>
      <TranslationProvider defaultLanguage="ar">
        <AuthProvider>
          <Router>
            <div className="min-h-screen bg-background">
              <a href="#main-content" className="skip-link">
                Skip to main content
              </a>
              <Header />
              <main id="main-content" className="flex-1" tabIndex={-1}>
                <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/books" element={<Books />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/books/:id" element={<BookDetail />} />
              <Route path="/login" element={<Login />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/orders" element={<OrderHistory />} />
              <Route path="/orders/:id/tracking" element={<OrderHistory />} />

              {/* User Account Routes */}
              <Route path="/profile" element={<Profile />} />
              <Route path="/settings" element={<Settings />} />

              {/* Admin Routes */}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin/setup" element={<AdminSetup />} />
              <Route path="/admin/dashboard" element={
                <AdminRoute>
                  <AdminLayout>
                    <AdminDashboard />
                  </AdminLayout>
                </AdminRoute>
              } />
              <Route path="/admin/books" element={
                <AdminRoute>
                  <AdminLayout>
                    <AdminBooks />
                  </AdminLayout>
                </AdminRoute>
              } />
              <Route path="/admin/books/new" element={
                <AdminRoute>
                  <AdminLayout>
                    <AdminBookEditor />
                  </AdminLayout>
                </AdminRoute>
              } />
              <Route path="/admin/books/:id/edit" element={
                <AdminRoute>
                  <AdminLayout>
                    <AdminBookEditor />
                  </AdminLayout>
                </AdminRoute>
              } />
              <Route path="/admin/books/:id" element={
                <AdminRoute>
                  <AdminLayout>
                    <AdminBookEditor />
                  </AdminLayout>
                </AdminRoute>
              } />
              <Route path="/admin/categories" element={
                <AdminRoute>
                  <AdminLayout>
                    <AdminCategories />
                  </AdminLayout>
                </AdminRoute>
              } />
              <Route path="/admin/orders" element={
                <AdminRoute>
                  <AdminLayout>
                    <AdminOrders />
                  </AdminLayout>
                </AdminRoute>
              } />
              <Route path="/admin/customers" element={
                <AdminRoute>
                  <AdminLayout>
                    <AdminCustomers />
                  </AdminLayout>
                </AdminRoute>
              } />
              <Route path="/admin/categories" element={
                <AdminRoute>
                  <AdminLayout>
                    <AdminCategories />
                  </AdminLayout>
                </AdminRoute>
              } />
              <Route path="/admin/analytics" element={
                <AdminRoute>
                  <AdminLayout>
                    <AdminAnalytics />
                  </AdminLayout>
                </AdminRoute>
              } />
              <Route path="/admin/settings" element={
                <AdminRoute>
                  <AdminLayout>
                    <AdminSettings />
                  </AdminLayout>
                </AdminRoute>
              } />
            </Routes>
          </main>
          <Footer />
        </div>
          </Router>
        </AuthProvider>
      </TranslationProvider>
    </ThemeProvider>
  )

}

export default App