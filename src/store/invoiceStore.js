import { create } from 'zustand'

// Generate unique IDs
const generateId = () => Date.now().toString() + Math.random().toString(36).substr(2, 9)

// Initial demo data
const initialClients = [
  {
    clientId: 'client1',
    name: 'Acme Corporation',
    email: 'billing@acme.com',
    address: '123 Business St\nSan Francisco, CA 94105'
  },
  {
    clientId: 'client2',
    name: 'TechStart Inc',
    email: 'finance@techstart.com',
    address: '456 Innovation Ave\nAustin, TX 73301'
  }
]

const initialInvoices = [
  {
    invoiceId: 'inv1',
    clientId: 'client1',
    invoiceNumber: 'INV-001',
    issueDate: new Date().toISOString(),
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    totalAmount: 2500.00,
    status: 'Sent',
    lineItems: [
      {
        lineItemId: 'line1',
        description: 'Website Development',
        quantity: 1,
        unitPrice: 2500.00
      }
    ],
    notes: 'Payment due within 30 days. Thank you for your business!'
  },
  {
    invoiceId: 'inv2',
    clientId: 'client2',
    invoiceNumber: 'INV-002',
    issueDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
    totalAmount: 1200.00,
    status: 'Paid',
    lineItems: [
      {
        lineItemId: 'line2',
        description: 'Mobile App Consultation',
        quantity: 8,
        unitPrice: 150.00
      }
    ],
    notes: 'Hourly consultation for mobile app development strategy.'
  }
]

export const useInvoiceStore = create((set, get) => ({
  // State
  user: null,
  clients: initialClients,
  invoices: initialInvoices,

  // User actions
  setUser: (user) => set({ user }),
  logout: () => set({ user: null }),

  // Client actions
  addClient: (clientData) => {
    const newClient = {
      clientId: generateId(),
      ...clientData
    }
    set((state) => ({
      clients: [...state.clients, newClient]
    }))
    return newClient
  },

  updateClient: (clientId, updates) => {
    set((state) => ({
      clients: state.clients.map(client =>
        client.clientId === clientId ? { ...client, ...updates } : client
      )
    }))
  },

  deleteClient: (clientId) => {
    set((state) => ({
      clients: state.clients.filter(client => client.clientId !== clientId),
      invoices: state.invoices.filter(invoice => invoice.clientId !== clientId)
    }))
  },

  // Invoice actions
  addInvoice: (invoiceData) => {
    const invoiceNumber = `INV-${(get().invoices.length + 1).toString().padStart(3, '0')}`
    const newInvoice = {
      invoiceId: generateId(),
      invoiceNumber,
      status: 'Draft',
      ...invoiceData,
      lineItems: invoiceData.lineItems?.map(item => ({
        lineItemId: generateId(),
        ...item
      })) || []
    }
    
    set((state) => ({
      invoices: [...state.invoices, newInvoice]
    }))
    return newInvoice
  },

  updateInvoice: (invoiceId, updates) => {
    set((state) => ({
      invoices: state.invoices.map(invoice =>
        invoice.invoiceId === invoiceId 
          ? { 
              ...invoice, 
              ...updates,
              lineItems: updates.lineItems?.map(item => ({
                lineItemId: item.lineItemId || generateId(),
                ...item
              })) || invoice.lineItems
            } 
          : invoice
      )
    }))
  },

  deleteInvoice: (invoiceId) => {
    set((state) => ({
      invoices: state.invoices.filter(invoice => invoice.invoiceId !== invoiceId)
    }))
  },

  sendInvoice: (invoiceId) => {
    set((state) => ({
      invoices: state.invoices.map(invoice =>
        invoice.invoiceId === invoiceId 
          ? { ...invoice, status: 'Sent' }
          : invoice
      )
    }))
    
    // Simulate email sending
    const invoice = get().invoices.find(inv => inv.invoiceId === invoiceId)
    const client = get().clients.find(c => c.clientId === invoice?.clientId)
    
    if (invoice && client) {
      console.log(`Email sent to ${client.email} for invoice ${invoice.invoiceNumber}`)
      alert(`Invoice ${invoice.invoiceNumber} sent to ${client.name} (${client.email})`)
    }
  },

  markInvoiceAsPaid: (invoiceId) => {
    set((state) => ({
      invoices: state.invoices.map(invoice =>
        invoice.invoiceId === invoiceId 
          ? { ...invoice, status: 'Paid' }
          : invoice
      )
    }))
  },

  // Payment reminders (automated)
  sendPaymentReminder: (invoiceId) => {
    const invoice = get().invoices.find(inv => inv.invoiceId === invoiceId)
    const client = get().clients.find(c => c.clientId === invoice?.clientId)
    
    if (invoice && client) {
      console.log(`Payment reminder sent to ${client.email} for invoice ${invoice.invoiceNumber}`)
      alert(`Payment reminder sent to ${client.name} for invoice ${invoice.invoiceNumber}`)
    }
  }
}))

// Auto-update overdue invoices
setInterval(() => {
  const { invoices, updateInvoice } = useInvoiceStore.getState()
  const now = new Date()
  
  invoices.forEach(invoice => {
    if (invoice.status === 'Sent' && new Date(invoice.dueDate) < now) {
      updateInvoice(invoice.invoiceId, { status: 'Overdue' })
    }
  })
}, 60000) // Check every minute