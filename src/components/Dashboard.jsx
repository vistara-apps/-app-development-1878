import React from 'react'
import { FileText, Users, DollarSign, Clock, Plus, TrendingUp } from 'lucide-react'
import { useInvoiceStore } from '../store/invoiceStore'
import { format } from 'date-fns'

export function Dashboard({ onNavigate }) {
  const { invoices, clients } = useInvoiceStore()

  const stats = {
    totalInvoices: invoices.length,
    totalClients: clients.length,
    totalRevenue: invoices
      .filter(inv => inv.status === 'Paid')
      .reduce((sum, inv) => sum + inv.totalAmount, 0),
    pendingAmount: invoices
      .filter(inv => inv.status === 'Sent' || inv.status === 'Overdue')
      .reduce((sum, inv) => sum + inv.totalAmount, 0)
  }

  const recentInvoices = invoices
    .sort((a, b) => new Date(b.issueDate) - new Date(a.issueDate))
    .slice(0, 5)

  const getStatusColor = (status) => {
    switch (status) {
      case 'Paid': return 'text-green-600 bg-green-100'
      case 'Sent': return 'text-blue-600 bg-blue-100'
      case 'Overdue': return 'text-red-600 bg-red-100'
      case 'Draft': return 'text-gray-600 bg-gray-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="text-center py-8">
        <h1 className="text-display text-primary mb-4">Welcome to InvoiceFlow</h1>
        <p className="text-xl text-text-secondary mb-8">Effortless invoicing for solo builders</p>
        
        {invoices.length === 0 ? (
          <div className="card max-w-md mx-auto">
            <h3 className="text-heading mb-4">Get Started</h3>
            <p className="text-text-secondary mb-6">Create your first invoice and start getting paid faster.</p>
            <button
              onClick={() => onNavigate('create-invoice')}
              className="btn-primary w-full flex items-center justify-center space-x-2"
            >
              <Plus className="w-5 h-5" />
              <span>Create Your First Invoice</span>
            </button>
          </div>
        ) : (
          <button
            onClick={() => onNavigate('create-invoice')}
            className="btn-primary flex items-center space-x-2 mx-auto"
          >
            <Plus className="w-5 h-5" />
            <span>Create New Invoice</span>
          </button>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-text-secondary">Total Invoices</p>
              <p className="text-2xl font-bold text-text-primary">{stats.totalInvoices}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-text-secondary">Total Clients</p>
              <p className="text-2xl font-bold text-text-primary">{stats.totalClients}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-text-secondary">Total Revenue</p>
              <p className="text-2xl font-bold text-text-primary">${stats.totalRevenue.toFixed(2)}</p>
            </div>
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-primary" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-text-secondary">Pending</p>
              <p className="text-2xl font-bold text-text-primary">${stats.pendingAmount.toFixed(2)}</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Invoices */}
      {recentInvoices.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-heading">Recent Invoices</h2>
            <button
              onClick={() => onNavigate('invoices')}
              className="btn-outline text-sm"
            >
              View All
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Invoice #</th>
                  <th>Client</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Due Date</th>
                </tr>
              </thead>
              <tbody>
                {recentInvoices.map((invoice) => (
                  <tr key={invoice.invoiceId}>
                    <td className="font-medium">{invoice.invoiceNumber}</td>
                    <td>{clients.find(c => c.clientId === invoice.clientId)?.name || 'Unknown'}</td>
                    <td>${invoice.totalAmount.toFixed(2)}</td>
                    <td>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`}>
                        {invoice.status}
                      </span>
                    </td>
                    <td>{format(new Date(invoice.dueDate), 'MMM dd, yyyy')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <button
          onClick={() => onNavigate('create-invoice')}
          className="card hover:shadow-lg transition-shadow cursor-pointer text-left"
        >
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
              <Plus className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-text-primary">Create Invoice</h3>
              <p className="text-sm text-text-secondary">Generate a new invoice</p>
            </div>
          </div>
        </button>

        <button
          onClick={() => onNavigate('clients')}
          className="card hover:shadow-lg transition-shadow cursor-pointer text-left"
        >
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-text-primary">Manage Clients</h3>
              <p className="text-sm text-text-secondary">Add or edit client information</p>
            </div>
          </div>
        </button>

        <button
          onClick={() => onNavigate('client-portal')}
          className="card hover:shadow-lg transition-shadow cursor-pointer text-left"
        >
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-accent rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-text-primary">Client Portal</h3>
              <p className="text-sm text-text-secondary">View client payment portal</p>
            </div>
          </div>
        </button>
      </div>
    </div>
  )
}