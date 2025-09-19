import React, { useState } from 'react'
import { CreditCard, Download, CheckCircle, Clock, AlertCircle } from 'lucide-react'
import { useInvoiceStore } from '../store/invoiceStore'
import { format } from 'date-fns'

export function ClientPortal() {
  const { invoices, clients, markInvoiceAsPaid } = useInvoiceStore()
  const [selectedClient, setSelectedClient] = useState('')
  const [paymentLoading, setPaymentLoading] = useState(null)

  const clientInvoices = invoices.filter(invoice => 
    !selectedClient || invoice.clientId === selectedClient
  )

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Paid': return <CheckCircle className="w-5 h-5 text-green-600" />
      case 'Sent': return <Clock className="w-5 h-5 text-blue-600" />
      case 'Overdue': return <AlertCircle className="w-5 h-5 text-red-600" />
      default: return <Clock className="w-5 h-5 text-gray-600" />
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'Paid': return 'text-green-600 bg-green-100'
      case 'Sent': return 'text-blue-600 bg-blue-100'
      case 'Overdue': return 'text-red-600 bg-red-100'
      case 'Draft': return 'text-gray-600 bg-gray-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const handlePayment = async (invoice) => {
    setPaymentLoading(invoice.invoiceId)
    
    // Simulate payment processing
    setTimeout(() => {
      markInvoiceAsPaid(invoice.invoiceId)
      setPaymentLoading(null)
      alert('Payment processed successfully!')
    }, 2000)
  }

  const handleDownload = (invoice) => {
    alert(`PDF for Invoice ${invoice.invoiceNumber} would be downloaded here`)
  }

  return (
    <div className="space-y-6">
      <div className="text-center py-8">
        <h1 className="text-display text-primary mb-4">Client Invoice Portal</h1>
        <p className="text-xl text-text-secondary">View and manage your invoices</p>
      </div>

      {/* Client Filter */}
      <div className="card">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <label className="text-sm font-medium text-text-primary">Filter by Client:</label>
          <select
            value={selectedClient}
            onChange={(e) => setSelectedClient(e.target.value)}
            className="input sm:w-auto"
          >
            <option value="">All Clients</option>
            {clients.map((client) => (
              <option key={client.clientId} value={client.clientId}>
                {client.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Invoices */}
      {clientInvoices.length === 0 ? (
        <div className="card text-center py-12">
          <CheckCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-text-primary mb-2">No invoices found</h3>
          <p className="text-text-secondary">
            {selectedClient ? 'This client has no invoices yet.' : 'No invoices have been created yet.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {clientInvoices.map((invoice) => {
            const client = clients.find(c => c.clientId === invoice.clientId)
            const isPayable = invoice.status === 'Sent' || invoice.status === 'Overdue'
            
            return (
              <div key={invoice.invoiceId} className="card">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-text-primary">
                      Invoice {invoice.invoiceNumber}
                    </h3>
                    <p className="text-text-secondary">{client?.name || 'Unknown Client'}</p>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(invoice.status)}
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`}>
                      {invoice.status}
                    </span>
                  </div>
                </div>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-text-secondary">Issue Date:</span>
                    <span>{format(new Date(invoice.issueDate), 'MMM dd, yyyy')}</span>
                  </div>
                  
                  <div className="flex justify-between text-sm">
                    <span className="text-text-secondary">Due Date:</span>
                    <span>{format(new Date(invoice.dueDate), 'MMM dd, yyyy')}</span>
                  </div>
                  
                  <div className="flex justify-between text-lg font-semibold border-t pt-3">
                    <span>Total Amount:</span>
                    <span>${invoice.totalAmount.toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() => handleDownload(invoice)}
                    className="btn-outline flex items-center justify-center space-x-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download PDF</span>
                  </button>
                  
                  {isPayable && (
                    <button
                      onClick={() => handlePayment(invoice)}
                      disabled={paymentLoading === invoice.invoiceId}
                      className="btn-primary flex items-center justify-center space-x-2 flex-1"
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>
                        {paymentLoading === invoice.invoiceId ? 'Processing...' : 'Pay Now'}
                      </span>
                    </button>
                  )}
                </div>

                {invoice.status === 'Paid' && (
                  <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-md">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <span className="text-sm text-green-800 font-medium">
                        Payment received. Thank you!
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}