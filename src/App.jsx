import React, { useState } from 'react'
import { Header } from './components/Header'
import { Dashboard } from './components/Dashboard'
import { InvoiceCreator } from './components/InvoiceCreator'
import { ClientManager } from './components/ClientManager'
import { InvoiceList } from './components/InvoiceList'
import { ClientPortal } from './components/ClientPortal'
import { useInvoiceStore } from './store/invoiceStore'

function App() {
  const [currentView, setCurrentView] = useState('dashboard')
  const [selectedInvoice, setSelectedInvoice] = useState(null)
  const { user } = useInvoiceStore()

  const renderCurrentView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard onNavigate={setCurrentView} />
      case 'create-invoice':
        return <InvoiceCreator onBack={() => setCurrentView('dashboard')} />
      case 'edit-invoice':
        return <InvoiceCreator invoice={selectedInvoice} onBack={() => setCurrentView('invoices')} />
      case 'invoices':
        return <InvoiceList onNavigate={setCurrentView} onEdit={(invoice) => {
          setSelectedInvoice(invoice)
          setCurrentView('edit-invoice')
        }} />
      case 'clients':
        return <ClientManager onNavigate={setCurrentView} />
      case 'client-portal':
        return <ClientPortal />
      default:
        return <Dashboard onNavigate={setCurrentView} />
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="card max-w-md w-full mx-4">
          <h1 className="text-heading mb-6 text-center">Welcome to InvoiceFlow</h1>
          <p className="text-text-secondary mb-6 text-center">Effortless Invoicing for Solo Builders</p>
          <button 
            className="btn-primary w-full"
            onClick={() => {
              // Simple demo login
              useInvoiceStore.getState().setUser({
                userId: '1',
                name: 'Demo User',
                email: 'demo@example.com'
              })
            }}
          >
            Get Started
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg">
      <Header currentView={currentView} onNavigate={setCurrentView} />
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        {renderCurrentView()}
      </main>
    </div>
  )
}

export default App