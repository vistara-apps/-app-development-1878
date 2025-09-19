import React, { useState, useEffect } from 'react'
import { ArrowLeft, Plus, Trash2, Save, Send, Eye } from 'lucide-react'
import { useInvoiceStore } from '../store/invoiceStore'
import { format } from 'date-fns'

export function InvoiceCreator({ invoice, onBack }) {
  const { clients, addInvoice, updateInvoice, sendInvoice } = useInvoiceStore()
  const [formData, setFormData] = useState({
    clientId: '',
    issueDate: format(new Date(), 'yyyy-MM-dd'),
    dueDate: format(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'),
    lineItems: [{ description: '', quantity: 1, unitPrice: 0 }],
    notes: ''
  })

  const [showPreview, setShowPreview] = useState(false)

  useEffect(() => {
    if (invoice) {
      setFormData({
        clientId: invoice.clientId,
        issueDate: format(new Date(invoice.issueDate), 'yyyy-MM-dd'),
        dueDate: format(new Date(invoice.dueDate), 'yyyy-MM-dd'),
        lineItems: invoice.lineItems || [{ description: '', quantity: 1, unitPrice: 0 }],
        notes: invoice.notes || ''
      })
    }
  }, [invoice])

  const selectedClient = clients.find(c => c.clientId === formData.clientId)

  const calculateTotal = () => {
    return formData.lineItems.reduce((total, item) => {
      return total + (item.quantity * item.unitPrice)
    }, 0)
  }

  const handleLineItemChange = (index, field, value) => {
    const newLineItems = [...formData.lineItems]
    newLineItems[index] = {
      ...newLineItems[index],
      [field]: field === 'quantity' || field === 'unitPrice' ? parseFloat(value) || 0 : value
    }
    setFormData({ ...formData, lineItems: newLineItems })
  }

  const addLineItem = () => {
    setFormData({
      ...formData,
      lineItems: [...formData.lineItems, { description: '', quantity: 1, unitPrice: 0 }]
    })
  }

  const removeLineItem = (index) => {
    const newLineItems = formData.lineItems.filter((_, i) => i !== index)
    setFormData({ ...formData, lineItems: newLineItems })
  }

  const handleSave = () => {
    const invoiceData = {
      ...formData,
      totalAmount: calculateTotal(),
      status: invoice?.status || 'Draft'
    }

    if (invoice) {
      updateInvoice(invoice.invoiceId, invoiceData)
    } else {
      addInvoice(invoiceData)
    }

    onBack()
  }

  const handleSend = () => {
    const invoiceData = {
      ...formData,
      totalAmount: calculateTotal(),
      status: 'Sent'
    }

    if (invoice) {
      updateInvoice(invoice.invoiceId, invoiceData)
      sendInvoice(invoice.invoiceId)
    } else {
      const newInvoice = addInvoice(invoiceData)
      sendInvoice(newInvoice.invoiceId)
    }

    onBack()
  }

  if (showPreview) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setShowPreview(false)}
            className="btn-outline flex items-center space-x-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Edit</span>
          </button>
          
          <div className="flex space-x-3">
            <button onClick={handleSave} className="btn-secondary">Save Draft</button>
            <button onClick={handleSend} className="btn-primary">Send Invoice</button>
          </div>
        </div>

        <div className="card max-w-4xl mx-auto">
          <div className="space-y-8">
            {/* Header */}
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-bold text-primary">INVOICE</h1>
                <p className="text-text-secondary">
                  #{invoice?.invoiceNumber || `INV-${Date.now().toString().slice(-6)}`}
                </p>
              </div>
              <div className="text-right">
                <h2 className="text-xl font-semibold">InvoiceFlow</h2>
                <p className="text-text-secondary">Professional Invoicing</p>
              </div>
            </div>

            {/* Client & Date Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold mb-2">Bill To:</h3>
                {selectedClient ? (
                  <div className="text-text-secondary">
                    <p className="font-medium text-text-primary">{selectedClient.name}</p>
                    <p>{selectedClient.email}</p>
                    <p className="whitespace-pre-line">{selectedClient.address}</p>
                  </div>
                ) : (
                  <p className="text-text-secondary">No client selected</p>
                )}
              </div>
              
              <div className="text-right">
                <div className="space-y-2">
                  <div>
                    <span className="font-medium">Issue Date: </span>
                    <span>{format(new Date(formData.issueDate), 'MMM dd, yyyy')}</span>
                  </div>
                  <div>
                    <span className="font-medium">Due Date: </span>
                    <span>{format(new Date(formData.dueDate), 'MMM dd, yyyy')}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Line Items */}
            <div>
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    <th className="text-left py-3">Description</th>
                    <th className="text-center py-3 w-20">Qty</th>
                    <th className="text-right py-3 w-24">Rate</th>
                    <th className="text-right py-3 w-24">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {formData.lineItems.map((item, index) => (
                    <tr key={index} className="border-b border-gray-100">
                      <td className="py-3">{item.description}</td>
                      <td className="py-3 text-center">{item.quantity}</td>
                      <td className="py-3 text-right">${item.unitPrice.toFixed(2)}</td>
                      <td className="py-3 text-right">${(item.quantity * item.unitPrice).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              <div className="mt-6 flex justify-end">
                <div className="w-64">
                  <div className="flex justify-between py-2 text-xl font-bold border-t-2 border-gray-200">
                    <span>Total:</span>
                    <span>${calculateTotal().toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Notes */}
            {formData.notes && (
              <div>
                <h3 className="font-semibold mb-2">Notes:</h3>
                <p className="text-text-secondary whitespace-pre-line">{formData.notes}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="btn-outline flex items-center space-x-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
        
        <h1 className="text-heading">
          {invoice ? 'Edit Invoice' : 'Create New Invoice'}
        </h1>
        
        <div className="flex space-x-3">
          <button
            onClick={() => setShowPreview(true)}
            className="btn-outline flex items-center space-x-2"
          >
            <Eye className="w-4 h-4" />
            <span>Preview</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Client Selection */}
          <div className="card">
            <h2 className="text-lg font-semibold mb-4">Client Information</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Select Client</label>
                <select
                  value={formData.clientId}
                  onChange={(e) => setFormData({ ...formData, clientId: e.target.value })}
                  className="input"
                >
                  <option value="">Choose a client...</option>
                  {clients.map((client) => (
                    <option key={client.clientId} value={client.clientId}>
                      {client.name}
                    </option>
                  ))}
                </select>
              </div>

              {selectedClient && (
                <div className="p-4 bg-gray-50 rounded-md">
                  <p className="font-medium">{selectedClient.name}</p>
                  <p className="text-text-secondary">{selectedClient.email}</p>
                  <p className="text-text-secondary whitespace-pre-line">{selectedClient.address}</p>
                </div>
              )}
            </div>
          </div>

          {/* Invoice Details */}
          <div className="card">
            <h2 className="text-lg font-semibold mb-4">Invoice Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Issue Date</label>
                <input
                  type="date"
                  value={formData.issueDate}
                  onChange={(e) => setFormData({ ...formData, issueDate: e.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Due Date</label>
                <input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  className="input"
                />
              </div>
            </div>
          </div>

          {/* Line Items */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Line Items</h2>
              <button
                onClick={addLineItem}
                className="btn-outline flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Item</span>
              </button>
            </div>

            <div className="space-y-4">
              {formData.lineItems.map((item, index) => (
                <div key={index} className="grid grid-cols-12 gap-3 items-end">
                  <div className="col-span-6">
                    <label className="block text-sm font-medium mb-1">Description</label>
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) => handleLineItemChange(index, 'description', e.target.value)}
                      className="input"
                      placeholder="Service or product description"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium mb-1">Qty</label>
                    <input
                      type="number"
                      value={item.quantity}
                      onChange={(e) => handleLineItemChange(index, 'quantity', e.target.value)}
                      className="input"
                      min="0"
                      step="0.01"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium mb-1">Rate</label>
                    <input
                      type="number"
                      value={item.unitPrice}
                      onChange={(e) => handleLineItemChange(index, 'unitPrice', e.target.value)}
                      className="input"
                      min="0"
                      step="0.01"
                    />
                  </div>
                  <div className="col-span-1">
                    <label className="block text-sm font-medium mb-1">Amount</label>
                    <p className="text-sm text-text-secondary py-2">
                      ${(item.quantity * item.unitPrice).toFixed(2)}
                    </p>
                  </div>
                  <div className="col-span-1">
                    {formData.lineItems.length > 1 && (
                      <button
                        onClick={() => removeLineItem(index)}
                        className="btn-destructive p-2"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div className="card">
            <h2 className="text-lg font-semibold mb-4">Additional Notes</h2>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="input"
              rows="4"
              placeholder="Payment terms, additional information, etc."
            />
          </div>
        </div>

        {/* Summary */}
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-lg font-semibold mb-4">Invoice Summary</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>${calculateTotal().toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xl font-bold border-t pt-3">
                <span>Total:</span>
                <span>${calculateTotal().toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={handleSave}
              className="btn-secondary w-full flex items-center justify-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>Save Draft</span>
            </button>
            
            <button
              onClick={handleSend}
              className="btn-primary w-full flex items-center justify-center space-x-2"
              disabled={!formData.clientId || formData.lineItems.some(item => !item.description)}
            >
              <Send className="w-4 h-4" />
              <span>Send Invoice</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}