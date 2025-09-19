import React, { useState } from 'react'
import { Edit2, Eye, Send, Trash2, FileText, Download } from 'lucide-react'
import { useInvoiceStore } from '../store/invoiceStore'
import { format } from 'date-fns'

export function InvoiceList({ onNavigate, onEdit }) {
  const { invoices, clients, deleteInvoice, sendInvoice } = useInvoiceStore()
  const [statusFilter, setStatusFilter] = useState('All')

  const filteredInvoices = invoices.filter(invoice => 
    statusFilter === 'All' || invoice.status === statusFilter
  )

  const getStatusColor = (status) => {
    switch (status) {
      case 'Paid': return 'text-green-600 bg-green-100'
      case 'Sent': return 'text-blue-600 bg-blue-100'
      case 'Overdue': return 'text-red-600 bg-red-100'
      case 'Draft': return 'text-gray-600 bg-gray-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const handleSendInvoice = (invoiceId) => {
    sendInvoice(invoiceId)
  }

  const handleDownloadPDF = (invoice) => {
    // Simulate PDF download - in real app, this would generate actual PDF
    alert(`PDF for Invoice ${invoice.invoiceNumber} would be downloaded here`)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-heading">Invoices</h1>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input w-full sm:w-auto"
          >
            <option value="All">All Statuses</option>
            <option value="Draft">Draft</option>
            <option value="Sent">Sent</option>
            <option value="Paid">Paid</option>
            <option value="Overdue">Overdue</option>
          </select>
          
          <button
            onClick={() => onNavigate('create-invoice')}
            className="btn-primary"
          >
            Create Invoice
          </button>
        </div>
      </div>

      {filteredInvoices.length === 0 ? (
        <div className="card text-center py-12">
          <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-text-primary mb-2">
            {statusFilter === 'All' ? 'No invoices yet' : `No ${statusFilter.toLowerCase()} invoices`}
          </h3>
          <p className="text-text-secondary mb-6">
            {statusFilter === 'All' 
              ? 'Create your first invoice to get started.' 
              : `You don't have any ${statusFilter.toLowerCase()} invoices.`
            }
          </p>
          <button
            onClick={() => onNavigate('create-invoice')}
            className="btn-primary"
          >
            Create Your First Invoice
          </button>
        </div>
      ) : (
        <div className="card">
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Invoice #</th>
                  <th>Client</th>
                  <th>Issue Date</th>
                  <th>Due Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map((invoice) => {
                  const client = clients.find(c => c.clientId === invoice.clientId)
                  return (
                    <tr key={invoice.invoiceId}>
                      <td className="font-medium">{invoice.invoiceNumber}</td>
                      <td>{client?.name || 'Unknown Client'}</td>
                      <td>{format(new Date(invoice.issueDate), 'MMM dd, yyyy')}</td>
                      <td>{format(new Date(invoice.dueDate), 'MMM dd, yyyy')}</td>
                      <td>${invoice.totalAmount.toFixed(2)}</td>
                      <td>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`}>
                          {invoice.status}
                        </span>
                      </td>
                      <td>
                        <div className="flex space-x-1">
                          <button
                            onClick={() => onEdit(invoice)}
                            className="btn-outline p-2"
                            title="Edit invoice"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          
                          <button
                            onClick={() => handleDownloadPDF(invoice)}
                            className="btn-outline p-2"
                            title="Download PDF"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          
                          {invoice.status === 'Draft' && (
                            <button
                              onClick={() => handleSendInvoice(invoice.invoiceId)}
                              className="btn-primary p-2"
                              title="Send invoice"
                            >
                              <Send className="w-4 h-4" />
                            </button>
                          )}
                          
                          <button
                            onClick={() => {
                              if (window.confirm('Are you sure you want to delete this invoice?')) {
                                deleteInvoice(invoice.invoiceId)
                              }
                            }}
                            className="btn-destructive p-2"
                            title="Delete invoice"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}