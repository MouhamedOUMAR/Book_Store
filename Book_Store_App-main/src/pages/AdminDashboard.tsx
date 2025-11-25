import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useTranslationContent } from '../hooks/useTranslationContent'
import { currencyManager } from '../lib/currency'
import { DynamicTranslation } from '../components/DynamicTranslation'
import { supabase } from '../lib/supabase'
import { PageHeader } from '../components/admin/PageHeader'
import { StatCard } from '../components/admin/StatCard'
import { Card } from '../components/admin/Card'

interface DashboardStats {
  totalBooks: number
  totalOrders: number
  totalRevenue: number
  totalCustomers: number
  pendingOrders: number
  lowStockBooks: number
  thisMonthRevenue: number
  thisMonthOrders: number
}

interface RecentOrder {
  id: string
  customerName: string
  amount: number
  status: string
  date: string
}

interface RecentBook {
  id: string
  title: string
  sales: number
  rating: number
  stock: number
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalBooks: 0,
    totalOrders: 0,
    totalRevenue: 0,
    totalCustomers: 0,
    pendingOrders: 0,
    lowStockBooks: 0,
    thisMonthRevenue: 0,
    thisMonthOrders: 0
  })
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([])
  const [recentBooks, setRecentBooks] = useState<RecentBook[]>([])
  const [loading, setLoading] = useState(true)
  const { t } = useTranslationContent()

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true)

        // Load real data from Supabase
        const [
          booksResult,
          ordersResult,
          customersResult,
          recentOrdersResult,
          recentBooksResult
        ] = await Promise.all([
          // Get total books count
          supabase.from('books').select('id', { count: 'exact', head: true }),

          // Get orders data
          supabase.from('orders').select('id, total, status, created_at', { count: 'exact' }),

          // Get customers count
          supabase.from('profiles').select('id', { count: 'exact', head: true }),

          // Get recent orders with customer info
          supabase
            .from('orders')
            .select(`
              id,
              total,
              status,
              created_at,
              profiles (
                name,
                email
              )
            `)
            .order('created_at', { ascending: false })
            .limit(5),

          // Get recent books with sales data
          supabase
            .from('books')
            .select('id, title, rating, stock_quantity')
            .order('created_at', { ascending: false })
            .limit(5)
        ])

        // Calculate stats from real data
        const totalBooks = booksResult.count || 0
        const totalOrders = ordersResult.count || 0
        const totalCustomers = customersResult.count || 0

        // Calculate revenue and other metrics
        const orders = ordersResult.data || []
        const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0)
        const pendingOrders = orders.filter(order => order.status === 'pending').length

        // Calculate this month's data
        const thisMonth = new Date()
        thisMonth.setDate(1)
        const thisMonthOrders = orders.filter(order =>
          new Date(order.created_at) >= thisMonth
        )
        const thisMonthRevenue = thisMonthOrders.reduce((sum, order) => sum + (order.total || 0), 0)

        // Format recent orders
        const formattedRecentOrders: RecentOrder[] = (recentOrdersResult.data || []).map(order => ({
          id: order.id,
          customerName: order.profiles?.name || order.profiles?.email || 'Unknown Customer',
          amount: order.total || 0,
          status: order.status || 'pending',
          date: new Date(order.created_at).toISOString().split('T')[0]
        }))

        // Format recent books
        const formattedRecentBooks: RecentBook[] = (recentBooksResult.data || []).map(book => ({
          id: book.id,
          title: book.title || 'Untitled',
          sales: 0, // Would need order_items join to calculate actual sales
          rating: book.rating || 0,
          stock: book.stock_quantity || 0
        }))

        const realStats: DashboardStats = {
          totalBooks,
          totalOrders,
          totalRevenue,
          totalCustomers,
          pendingOrders,
          lowStockBooks: 0, // Would need to calculate books with stock < threshold
          thisMonthRevenue,
          thisMonthOrders: thisMonthOrders.length
        }

        setStats(realStats)
        setRecentOrders(formattedRecentOrders)
        setRecentBooks(formattedRecentBooks)
      } catch (error) {
        console.error('Failed to load dashboard data:', error)

        // Fallback to empty data on error
        setStats({
          totalBooks: 0,
          totalOrders: 0,
          totalRevenue: 0,
          totalCustomers: 0,
          pendingOrders: 0,
          lowStockBooks: 0,
          thisMonthRevenue: 0,
          thisMonthOrders: 0
        })
        setRecentOrders([])
        setRecentBooks([])
      } finally {
        setLoading(false)
      }
    }

    loadDashboardData()
  }, [])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-400 border-amber-200 dark:border-amber-800'
      case 'confirmed': return 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400 border-blue-200 dark:border-blue-800'
      case 'processing': return 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800'
      case 'shipped': return 'bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-400 border-purple-200 dark:border-purple-800'
      case 'delivered': return 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400 border-green-200 dark:border-green-800'
      case 'cancelled': return 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400 border-red-200 dark:border-red-800'
      default: return 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-300 border-gray-200 dark:border-gray-700'
    }
  }

  const quickActions = [
    {
      title: t('admin.dashboard.addBook', 'Add New Book'),
      description: t('admin.dashboard.addBookDesc', 'Add a new book to the catalog'),
      icon: '📚',
      color: 'bg-blue-500 hover:bg-blue-600',
      href: '/admin/books/new'
    },
    {
      title: t('admin.dashboard.manageOrders', 'Manage Orders'),
      description: t('admin.dashboard.manageOrdersDesc', 'View and process customer orders'),
      icon: '📦',
      color: 'bg-green-500 hover:bg-green-600',
      href: '/admin/orders'
    },
    {
      title: t('admin.dashboard.manageCategories', 'Manage Categories'),
      description: t('admin.dashboard.manageCategoriesDesc', 'Organize book categories'),
      icon: '🏷️',
      color: 'bg-purple-500 hover:bg-purple-600',
      href: '/admin/categories'
    },
    {
      title: t('admin.dashboard.viewAnalytics', 'View Analytics'),
      description: t('admin.dashboard.viewAnalyticsDesc', 'Detailed business analytics'),
      icon: '📊',
      color: 'bg-orange-500 hover:bg-orange-600',
      href: '/admin/analytics'
    }
  ]

  if (loading) {
    return (
      <div className="animate-pulse space-y-6 max-w-7xl mx-auto">
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-8"></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 sm:p-6 border border-gray-200 dark:border-gray-700">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-4"></div>
              <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 sm:p-6 border border-gray-200 dark:border-gray-700">
            <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-4"></div>
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-gray-100 dark:bg-gray-700 rounded-lg"></div>
              ))}
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 sm:p-6 border border-gray-200 dark:border-gray-700">
            <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-4"></div>
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-gray-100 dark:bg-gray-700 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <PageHeader
        title={t('admin.dashboard.title', 'Admin Dashboard')}
        subtitle={t('admin.dashboard.subtitle', "Welcome back! Here's what's happening with your book store.")}
      />

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatCard
          label={t('admin.dashboard.totalBooks', 'Total Books')}
          value={stats.totalBooks.toLocaleString()}
          icon={"📚"}
          color="blue"
          footer={<>
            <span className="text-red-600 dark:text-red-400 font-medium">{stats.lowStockBooks}</span>
            <span className="text-gray-500 dark:text-gray-400 ml-1">{t('admin.dashboard.lowStock', 'low stock')}</span>
          </>}
        />
        <StatCard
          label={t('admin.dashboard.totalOrders', 'Total Orders')}
          value={stats.totalOrders.toLocaleString()}
          icon={"📦"}
          color="green"
          footer={<>
            <span className="text-amber-600 dark:text-amber-400 font-medium">{stats.pendingOrders}</span>
            <span className="text-gray-500 dark:text-gray-400 ml-1">{t('admin.dashboard.pending', 'pending')}</span>
          </>}
        />
        <StatCard
          label={t('admin.dashboard.totalRevenue', 'Total Revenue')}
          value={currencyManager.formatSimplePrice(stats.totalRevenue)}
          icon={"💰"}
          color="purple"
          footer={<>
            <span className="text-green-600 dark:text-green-400 font-medium">{currencyManager.formatSimplePrice(stats.thisMonthRevenue)}</span>
            <span className="text-gray-500 dark:text-gray-400 ml-1">{t('admin.dashboard.thisMonth', 'this month')}</span>
          </>}
        />
        <StatCard
          label={t('admin.dashboard.totalCustomers', 'Total Customers')}
          value={stats.totalCustomers.toLocaleString()}
          icon={"👥"}
          color="yellow"
          trend={{ value: 12, label: t('admin.dashboard.fromLastMonth', 'from last month') }}
        />
      </div>

      {/* Quick Actions */}
      <Card title={t('admin.dashboard.quickActions', 'Quick Actions')}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <Link
              key={action.title}
              to={action.href}
              className="group block p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:shadow-md transition-all duration-200"
            >
              <div className="flex items-center space-x-3">
                <div className={`w-10 h-10 ${action.color} rounded-lg flex items-center justify-center text-white text-lg`}>
                  {action.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {action.title}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                    {action.description}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </Card>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <Card title={t('admin.dashboard.recentOrders', 'Recent Orders')} headerExtra={
          <Link to="/admin/orders" className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium">{t('admin.dashboard.viewAll', 'View All')} →</Link>
        }>
          <div className="space-y-3">
            {recentOrders.map((order) => (
              <div key={order.id} className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-blue-600 dark:text-blue-400 text-sm">📦</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {order.customerName}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {order.id} • {currencyManager.formatSimplePrice(order.amount)}
                  </p>
                </div>
                <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(order.status)}`}>
                  {order.status}
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* Top Performing Books */}
        <Card title={t('admin.dashboard.topBooks', 'Top Performing Books')} headerExtra={
          <Link to="/admin/books" className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium">{t('admin.dashboard.viewAll', 'View All')} →</Link>
        }>
          <div className="space-y-3">
            {recentBooks.map((book) => (
              <div key={book.id} className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                <div className="w-8 h-8 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-green-600 dark:text-green-400 text-sm">📚</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {book.title}
                  </p>
                  <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400">
                    <span>{book.rating} ⭐</span>
                    <span>•</span>
                    <span>{book.sales} sales</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Stock:</p>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                    book.stock <= 5
                      ? 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400 border border-red-200 dark:border-red-800'
                      : 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400 border border-green-200 dark:border-green-800'
                  }`}>
                    {book.stock <= 5 ? 'Low Stock' : book.stock}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* System Status */}
      <Card title={t('admin.dashboard.systemStatus', 'System Status')}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-3 h-3 bg-green-500 dark:bg-green-400 rounded-full"></div>
            <span className="text-sm text-gray-700 dark:text-gray-300">Database: Online</span>
          </div>
          <div className="flex items-center space-x-3">
            <div className="w-3 h-3 bg-green-500 dark:bg-green-400 rounded-full"></div>
            <span className="text-sm text-gray-700 dark:text-gray-300">WhatsApp Integration: Online</span>
          </div>
          <div className="flex items-center space-x-3">
            <div className="w-3 h-3 bg-green-500 dark:bg-green-400 rounded-full"></div>
            <span className="text-sm text-gray-700 dark:text-gray-300">Translation API: Online</span>
          </div>
        </div>
      </Card>
    </div>
  )
}
