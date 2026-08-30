import React, { useState, useEffect } from 'react';
import { Menu, Bell, User } from 'lucide-react';
import Sidebar from './components/Sidebar';
import DashboardStats from './components/DashboardStats';
import TransactionLedger from './components/TransactionLedger';
import { dashboardAPI, transactionAPI } from './utils/api';

// Mock data for demonstration
const mockStats = {
  totalStudents: 487,
  feesCollected: 125000000,
  outstandingBalance: 35000000,
  pendingTransactions: 12
};

const mockTransactions = [
  {
    id: 1,
    date: '2024-01-15T10:30:00',
    paycode: 'UG-MTN-000001',
    studentName: 'John Mukasa',
    phoneNumber: '+256772345678',
    network: 'MTN',
    paymentMethod: 'MTN MoMo',
    amount: 350000,
    status: 'pending',
    transactionRef: 'MOB-2024-001234'
  },
  {
    id: 2,
    date: '2024-01-15T09:15:00',
    paycode: 'UG-AIR-000002',
    studentName: 'Sarah Namukasa',
    phoneNumber: '+256751234567',
    network: 'Airtel',
    paymentMethod: 'Airtel Money',
    amount: 400000,
    status: 'completed',
    transactionRef: 'AIR-2024-005678'
  },
  {
    id: 3,
    date: '2024-01-14T16:45:00',
    paycode: 'UG-MTN-000003',
    studentName: 'David Kiggundu',
    phoneNumber: '+256782345678',
    network: 'MTN',
    paymentMethod: 'MTN MoMo',
    amount: 300000,
    status: 'completed',
    transactionRef: 'MOB-2024-001233'
  },
  {
    id: 4,
    date: '2024-01-14T14:20:00',
    paycode: 'UG-AIR-000004',
    studentName: 'Grace Akello',
    phoneNumber: '+256759876543',
    network: 'Airtel',
    paymentMethod: 'Airtel Money',
    amount: 450000,
    status: 'failed',
    transactionRef: 'AIR-2024-005677'
  },
  {
    id: 5,
    date: '2024-01-14T11:00:00',
    paycode: 'UG-MTN-000005',
    studentName: 'Peter Okello',
    phoneNumber: '+256772123456',
    network: 'MTN',
    paymentMethod: 'MTN MoMo',
    amount: 500000,
    status: 'pending',
    transactionRef: 'MOB-2024-001232'
  }
];

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stats, setStats] = useState(mockStats);
  const [transactions, setTransactions] = useState(mockTransactions);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In production, fetch from API
    // dashboardAPI.getStats().then(response => setStats(response.data));
    // transactionAPI.getAll().then(response => setTransactions(response.data));
    setTimeout(() => setLoading(false), 1000);
  }, []);

  const handleReconcile = async (transactionId, action) => {
    try {
      // In production, call API
      // await transactionAPI.reconcile(transactionId, { action });
      
      setTransactions(prev => prev.map(tx => 
        tx.id === transactionId 
          ? { ...tx, status: action === 'approved' ? 'completed' : 'failed' }
          : tx
      ));
      
      if (action === 'approved') {
        alert('Transaction approved! SMS receipt sent to parent.');
      } else {
        alert('Transaction rejected. Parent will be notified.');
      }
    } catch (error) {
      console.error('Reconciliation error:', error);
      alert('Failed to reconcile transaction');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading portal...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="flex items-center justify-between px-6 py-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-md hover:bg-gray-100"
            >
              <Menu className="w-6 h-6" />
            </button>
            
            <div className="flex-1 px-4 lg:px-0">
              <h1 className="text-2xl font-bold text-gray-900 hidden md:block">
                Administrator Dashboard
              </h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <button className="relative p-2 rounded-full hover:bg-gray-100">
                <Bell className="w-6 h-6 text-gray-600" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center">
                  <User className="w-6 h-6 text-white" />
                </div>
                <div className="hidden md:block">
                  <p className="text-sm font-semibold text-gray-900">Admin User</p>
                  <p className="text-xs text-gray-500">Kampala Primary School</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-6">
          <DashboardStats stats={stats} />
          
          <TransactionLedger 
            transactions={transactions}
            onReconcile={handleReconcile}
          />
        </main>
      </div>
    </div>
  );
}

export default App;
