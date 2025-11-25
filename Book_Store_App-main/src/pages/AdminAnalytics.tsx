import React, { useState, useEffect } from 'react'
import { useTranslationContent } from '../hooks/useTranslationContent'
import { DynamicTranslation } from '../components/DynamicTranslation'
import { PageHeader } from '../components/admin/PageHeader'
import { Card } from '../components/admin/Card'
import { StatCard } from '../components/admin/StatCard'

interface AnalyticsData {
  totalRevenue: number
  totalOrders: number
  totalCustomers: number
  totalBooks: number
  revenueGrowth: number
  orderGrowth: number
  customerGrowth: number
  bookGrowth: number
  topSellingBooks: Array<{
    id: string
    title: string
    author: string
    sales: number
    revenue: number
  }>
  revenueByMonth: Array<{
    month: string
    revenue: number
    orders: number
  }>
  customersByMonth: Array<{
    month: string
    newCustomers: number
    totalCustomers: number
  }>
  topCategories: Array<{
    name: string
    sales: number
    percentage: number
  }>
}

// Mock analytics data - will be replaced with real data later
const mockAnalyticsData: AnalyticsData = {
  totalRevenue: 15420.50,
  totalOrders: 342,
  totalCustomers: 156,
  totalBooks: 89,
  revenueGrowth: 12.5,
  orderGrowth: 8.3,
  customerGrowth: 15.2,
  bookGrowth: 5.7,
  topSellingBooks: [
    { id: '1', title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', sales: 45, revenue: 719.55 },
    { id: '2', title: 'To Kill a Mockingbird', author: 'Harper Lee', sales: 38, revenue: 493.62 },
    { id: '3', title: '1984', author: 'George Orwell', sales: 35, revenue: 489.65 },
    { id: '4', title: 'Pride and Prejudice', author: 'Jane Austen', sales: 32, revenue: 428.68 },
    { id: '5', title: 'The Catcher in the Rye', author: 'J.D. Salinger', sales: 29, revenue: 391.71 }
  ],
  revenueByMonth: [
    { month: 'Jan', revenue: 2150.30, orders: 48 },
    { month: 'Feb', revenue: 1890.45, orders: 42 },
    { month: 'Mar', revenue: 2340.20, orders: 52 },
    { month: 'Apr', revenue: 2680.15, orders: 59 },
    { month: 'May', revenue: 2920.80, orders: 65 },
    { month: 'Jun', revenue: 3438.60, orders: 76 }
  ],
  customersByMonth: [
    { month: 'Jan', newCustomers: 12, totalCustomers: 98 },
    { month: 'Feb', newCustomers: 8, totalCustomers: 106 },
    { month: 'Mar', newCustomers: 15, totalCustomers: 121 },
    { month: 'Apr', newCustomers: 11, totalCustomers: 132 },
    { month: 'May', newCustomers: 13, totalCustomers: 145 },
    { month: 'Jun', newCustomers: 11, totalCustomers: 156 }
  ],
  topCategories: [
    { name: 'Fiction', sales: 145, percentage: 42.4 },
    { name: 'Science', sales: 89, percentage: 26.0 },
    { name: 'History', sales: 67, percentage: 19.6 },
    { name: 'Biography', sales: 41, percentage: 12.0 }
  ]
}

export default function AdminAnalytics() {
  const { t } = useTranslationContent()
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData>(mockAnalyticsData)
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d')

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount)
  }

  const formatPercentage = (value: number) => {
    const sign = value >= 0 ? '+' : ''
    return `${sign}${value.toFixed(1)}%`
  }

  const getGrowthColor = (growth: number) => {
    return growth >= 0 
      ? 'text-green-600 dark:text-green-400' 
      : 'text-red-600 dark:text-red-400'
  }

  const getGrowthIcon = (growth: number) => {
    return growth >= 0 ? (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 17l9.2-9.2M17 17V7H7" />
      </svg>
    ) : (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 7l-9.2 9.2M7 7v10h10" />
      </svg>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={<DynamicTranslation>Analytics Dashboard</DynamicTranslation>}
        subtitle={<DynamicTranslation>Track your store's performance and insights</DynamicTranslation>}
        actions={
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as any)}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>
        }
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="Total Revenue" value={formatCurrency(analyticsData.totalRevenue)} color="green" icon={"💵"} trend={{ value: analyticsData.revenueGrowth, label: 'from last month' }} />
        <StatCard label="Total Orders" value={analyticsData.totalOrders.toLocaleString()} color="blue" icon={"📦"} trend={{ value: analyticsData.orderGrowth, label: 'from last month' }} />
        <StatCard label="Total Customers" value={analyticsData.totalCustomers.toLocaleString()} color="purple" icon={"👥"} trend={{ value: analyticsData.customerGrowth, label: 'from last month' }} />
        <StatCard label="Total Books" value={analyticsData.totalBooks.toLocaleString()} color="yellow" icon={"📚"} trend={{ value: analyticsData.bookGrowth, label: 'from last month' }} />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Revenue Trend</h3>
          <div className="space-y-3">
            {analyticsData.revenueByMonth.map((data, index) => (
              <div key={data.month} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 text-sm text-gray-600 dark:text-gray-400">{data.month}</div>
                  <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${(data.revenue / Math.max(...analyticsData.revenueByMonth.map(d => d.revenue))) * 100}%` }}
                    ></div>
                  </div>
                </div>
                <div className="text-sm font-medium text-gray-900 dark:text-white">
                  {formatCurrency(data.revenue)}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Top Categories */}
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Top Categories</h3>
          <div className="space-y-3">
            {analyticsData.topCategories.map((category, index) => (
              <div key={category.name} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-16 text-sm text-gray-600 dark:text-gray-400">{category.name}</div>
                  <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div 
                      className="bg-green-600 h-2 rounded-full" 
                      style={{ width: `${category.percentage}%` }}
                    ></div>
                  </div>
                </div>
                <div className="text-sm font-medium text-gray-900 dark:text-white">
                  {category.sales} ({category.percentage}%)
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Top Selling Books */}
      <Card>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Top Selling Books</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead>
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Book
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Author
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Sales
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Revenue
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {analyticsData.topSellingBooks.map((book, index) => (
                <tr key={book.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-8 w-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                          #{index + 1}
                        </span>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {book.title}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300">
                    {book.author}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {book.sales} copies
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                    {formatCurrency(book.revenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
