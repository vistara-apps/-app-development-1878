import React, { useState } from 'react'
import { Plus, Edit2, Trash2, User } from 'lucide-react'
import { useInvoiceStore } from '../store/invoiceStore'

export function ClientManager({ onNavigate }) {
  const { clients, addClient, updateClient, deleteClient } = useInvoiceStore()
  const [showForm, setShowForm] = useState(false)
  const [editingClient, setEditingClient] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    address: ''
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (editingClient) {
      updateClient(editingClient.clientId, formData)
    } else {
      addClient(formData)
    }
    
    setFormData({ name: '', email: '', address: '' })
    setEditingClient(null)
    setShowForm(false)
  }

  const handleEdit = (client) => {
    setEditingClient(client)
    setFormData({
      name: client.name,
      email: client.email,
      address: client.address
    })
    setShowForm(true)
  }

  const handleCancel = () => {
    setFormData({ name: '', email: '', address: '' })
    setEditingClient(null)
    setShowForm(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-heading">Client Management</h1>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add Client</span>
        </button>
      </div>

      {showForm && (
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">
            {editingClient ? 'Edit Client' : 'Add New Client'}
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Client Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input"
                  required
                  placeholder="Enter client name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Email Address *</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="input"
                  required
                  placeholder="client@example.com"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Address</label>
              <textarea
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="input"
                rows="3"
                placeholder="Enter client address (optional)"
              />
            </div>
            
            <div className="flex space-x-3">
              <button type="submit" className="btn-primary">
                {editingClient ? 'Update Client' : 'Add Client'}
              </button>
              <button type="button" onClick={handleCancel} className="btn-outline">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {clients.length === 0 ? (
        <div className="card text-center py-12">
          <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-text-primary mb-2">No clients yet</h3>
          <p className="text-text-secondary mb-6">Add your first client to start creating invoices.</p>
          <button
            onClick={() => setShowForm(true)}
            className="btn-primary"
          >
            Add Your First Client
          </button>
        </div>
      ) : (
        <div className="card">
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Address</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {clients.map((client) => (
                  <tr key={client.clientId}>
                    <td className="font-medium">{client.name}</td>
                    <td>{client.email}</td>
                    <td className="max-w-xs truncate">{client.address || '-'}</td>
                    <td>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEdit(client)}
                          className="btn-outline p-2"
                          title="Edit client"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm('Are you sure you want to delete this client?')) {
                              deleteClient(client.clientId)
                            }
                          }}
                          className="btn-destructive p-2"
                          title="Delete client"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}