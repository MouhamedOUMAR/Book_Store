import React, { useState, useEffect } from 'react'
import { useTranslationContent } from '../hooks/useTranslationContent'
import { DynamicTranslation } from '../components/DynamicTranslation'
import { PageHeader } from '../components/admin/PageHeader'
import { Card } from '../components/admin/Card'
import { StatCard } from '../components/admin/StatCard'

interface Customer {
  id: string
  name: string
  email: string
  phone?: string
  joinDate: string
  totalOrders: number
  totalSpent: number
  status: 'active' | 'inactive' | 'blocked'
  lastOrderDate?: string
  address?: {
    street: string
    city: string
    state: string
    zipCode: string
    country: string
  }
}

// Mock data for now - will be replaced with real data later
const mockCustomers: Customer[] = [
  {
    id: '1',
    name: 'Ahmed Hassan',
    email: 'ahmed@example.com',
    phone: '+20 123 456 7890',
    joinDate: '2023-06-15T10:30:00Z',
    totalOrders: 12,
    totalSpent: 245.67,
    status: 'active',
    lastOrderDate: '2024-01-15T10:30:00Z',
    address: {
      street: '123 Main St',
      city: 'Cairo',
      state: 'Cairo',
      zipCode: '11511',
      country: 'Egypt'
    }
  },
  {
    id: '2',
    name: 'Sarah Johnson',
    email: 'sarah@example.com',
    phone: '+20 987 654 3210',
    joinDate: '2023-08-22T14:20:00Z',
    totalOrders: 8,
    totalSpent: 156.43,
    status: 'active',
    lastOrderDate: '2024-01-14T14:20:00Z',
    address: {
      street: '456 Oak Ave',
      city: 'Alexandria',
      state: 'Alexandria',
      zipCode: '21500',
      country: 'Egypt'
    }
  },
  {
    id: '3',
    name: 'Mohamed Ali',
    email: 'mohamed@example.com',
    joinDate: '2023-12-01T09:15:00Z',
    totalOrders: 3,
    totalSpent: 89.99,
    status: 'active',
    lastOrderDate: '2024-01-10T16:45:00Z'
  },
  {
    id: '4',
    name: 'Fatima Omar',
    email: 'fatima@example.com',
    phone: '+20 555 123 4567',
    joinDate: '2023-03-10T11:00:00Z',
    totalOrders: 0,
    totalSpent: 0,
    status: 'inactive'
  }
]

const statusColors = {
  active: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  inactive: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
  blocked: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
}

export default function AdminCustomers() {
  const { t } = useTranslationContent()
  const [customers, setCustomers] = useState<Customer[]>(mockCustomers)
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  const filteredCustomers = customers.filter(customer => {
    const matchesSearch = customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (customer.phone && customer.phone.includes(searchTerm))
    const matchesStatus = statusFilter === 'all' || customer.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const updateCustomerStatus = (customerId: string, newStatus: Customer['status']) => {
    setCustomers(customers.map(customer => 
      customer.id === customerId ? { ...customer, status: newStatus } : customer
    ))
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const getCustomerStats = () => {
    const total = customers.length
    const active = customers.filter(c => c.status === 'active').length
    const inactive = customers.filter(c => c.status === 'inactive').length
    const blocked = customers.filter(c => c.status === 'blocked').length
    const totalRevenue = customers.reduce((sum, c) => sum + c.totalSpent, 0)

    return { total, active, inactive, blocked, totalRevenue }
  }

  const stats = getCustomerStats()

  return (
    <div className="space-y-6">
      <PageHeader
        title={<DynamicTranslation>Customer Management</DynamicTranslation>}
        subtitle={<DynamicTranslation>Manage customer accounts and track their activity</DynamicTranslation>}
      />

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard label="Total Customers" value={stats.total} icon={"👥"} color="blue" />
        <StatCard label="Active" value={stats.active} icon={"✅"} color="green" />
        <StatCard label="Inactive" value={stats.inactive} icon={"⏸️"} color="yellow" />
        <StatCard label="Blocked" value={stats.blocked} icon={"⛔"} color="purple" />
        <StatCard label="Total Revenue" value={`$${stats.totalRevenue.toFixed(2)}`} icon={"💵"} color="green" />
      </div>

      {/* Filters */}
      <Card>
        <div className="flex-1">
          <input
            type="text"
            placeholder="Search customers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="blocked">Blocked</option>
        </select>
      </Card>

      {/* Customers Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Orders
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Total Spent
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Join Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {filteredCustomers.map((customer) => (
                <tr key={customer.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <div className="h-10 w-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                          <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                            {customer.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {customer.name}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 dark:text-white">{customer.email}</div>
                    {customer.phone && (
                      <div className="text-sm text-gray-500 dark:text-gray-400">{customer.phone}</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 dark:text-white">{customer.totalOrders}</div>
                    {customer.lastOrderDate && (
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        Last: {formatDate(customer.lastOrderDate)}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      ${customer.totalSpent.toFixed(2)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${statusColors[customer.status]}`}>
                      {customer.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {formatDate(customer.joinDate)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => setSelectedCustomer(customer)}
                      className="text-blue-600 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 mr-3"
                    >
                      View
                    </button>
                    <select
                      value={customer.status}
                      onChange={(e) => updateCustomerStatus(customer.id, e.target.value as Customer['status'])}
                      className="text-xs border border-gray-300 dark:border-gray-600 rounded px-2 py-1 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="blocked">Blocked</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Customer Detail Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  Customer Details - {selectedCustomer.name}
                </h2>
                <button
                  onClick={() => setSelectedCustomer(null)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Contact Information</h3>
                  <p className="text-gray-600 dark:text-gray-300">Email: {selectedCustomer.email}</p>
                  {selectedCustomer.phone && (
                    <p className="text-gray-600 dark:text-gray-300">Phone: {selectedCustomer.phone}</p>
                  )}
                </div>

                {selectedCustomer.address && (
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Address</h3>
                    <p className="text-gray-600 dark:text-gray-300">
                      {selectedCustomer.address.street}<br />
                      {selectedCustomer.address.city}, {selectedCustomer.address.state} {selectedCustomer.address.zipCode}<br />
                      {selectedCustomer.address.country}
                    </p>
                  </div>
                )}

                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Account Summary</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded">
                      <p className="text-sm text-gray-600 dark:text-gray-400">Join Date</p>
                      <p className="font-medium text-gray-900 dark:text-white">{formatDate(selectedCustomer.joinDate)}</p>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded">
                      <p className="text-sm text-gray-600 dark:text-gray-400">Total Orders</p>
                      <p className="font-medium text-gray-900 dark:text-white">{selectedCustomer.totalOrders}</p>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded">
                      <p className="text-sm text-gray-600 dark:text-gray-400">Total Spent</p>
                      <p className="font-medium text-gray-900 dark:text-white">${selectedCustomer.totalSpent.toFixed(2)}</p>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded">
                      <p className="text-sm text-gray-600 dark:text-gray-400">Status</p>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${statusColors[selectedCustomer.status]}`}>
                        {selectedCustomer.status}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
