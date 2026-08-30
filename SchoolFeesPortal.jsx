import React, { useState, useEffect } from 'react';
import { 
  Users, 
  CreditCard, 
  FileText, 
  Settings, 
  Search, 
  Bell, 
  Menu, 
  X,
  TrendingUp,
  TrendingDown,
  DollarSign,
  CheckCircle,
  AlertCircle,
  Clock,
  Download,
  Filter,
  MoreVertical,
  Phone,
  Mail,
  GraduationCap,
  School
} from 'lucide-react';

// Mock data for demonstration
const mockStudents = [
  { id: 'STU001', name: 'Amanda Nakato', class: 'S.4', stream: 'North', balance: 150000, paid: 350000, totalFees: 500000, paycode: 'UG-MTN-7829341', parentPhone: '+256772345678', status: 'partial' },
  { id: 'STU002', name: 'John Kiggundu', class: 'S.6', stream: 'East', balance: 0, paid: 600000, totalFees: 600000, paycode: 'UG-AIR-9283746', parentPhone: '+256701234567', status: 'paid' },
  { id: 'STU003', name: 'Grace Achieng', class: 'P.7', stream: 'West', balance: 80000, paid: 120000, totalFees: 200000, paycode: 'UG-MTN-4567892', parentPhone: '+256775678901', status: 'partial' },
  { id: 'STU004', name: 'David Okello', class: 'S.2', stream: 'South', balance: 250000, paid: 0, totalFees: 250000, paycode: 'UG-AIR-1928374', parentPhone: '+256704567890', status: 'unpaid' },
  { id: 'STU005', name: 'Sarah Namukasa', class: 'S.4', stream: 'North', balance: 0, paid: 500000, totalFees: 500000, paycode: 'UG-MTN-8374651', parentPhone: '+256772987654', status: 'paid' },
];

const mockTransactions = [
  { id: 'TXN001', studentId: 'STU002', studentName: 'John Kiggundu', amount: 300000, method: 'MTN MoMo', phone: '+256772345678', date: '2024-01-15 10:30', status: 'completed', reference: 'MO240115103045' },
  { id: 'TXN002', studentId: 'STU001', studentName: 'Amanda Nakato', amount: 200000, method: 'Airtel Money', phone: '+256701234567', date: '2024-01-14 14:22', status: 'completed', reference: 'AI240114142230' },
  { id: 'TXN003', studentId: 'STU003', studentName: 'Grace Achieng', amount: 120000, method: 'MTN MoMo', phone: '+256775678901', date: '2024-01-13 09:15', status: 'completed', reference: 'MO240113091520' },
  { id: 'TXN004', studentId: 'STU005', studentName: 'Sarah Namukasa', amount: 500000, method: 'Airtel Money', phone: '+256704567890', date: '2024-01-12 16:45', status: 'completed', reference: 'AI240112164510' },
  { id: 'TXN005', studentId: 'STU001', studentName: 'Amanda Nakato', amount: 150000, method: 'MTN MoMo', phone: '+256772345678', date: '2024-01-10 11:20', status: 'pending', reference: 'MO240110112030' },
  { id: 'TXN006', studentId: 'STU004', studentName: 'David Okello', amount: 50000, method: 'Airtel Money', phone: '+256704567890', date: '2024-01-09 13:10', status: 'failed', reference: 'AI240109131045' },
];

const mockStats = {
  totalStudents: 1247,
  feesCollected: 185000000,
  outstandingBalance: 45000000,
  pendingTransactions: 12,
  monthlyGrowth: 15.5,
  collectionRate: 78.2
};

// Utility functions
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-UG', {
    style: 'currency',
    currency: 'UGX',
    minimumFractionDigits: 0
  }).format(amount);
};

const generatePaycode = (studentId, phone) => {
  const prefix = phone.includes('77') || phone.includes('78') ? 'UG-MTN' : 'UG-AIR';
  const randomNum = Math.floor(1000000 + Math.random() * 9000000);
  return `${prefix}-${randomNum}`;
};

const getStatusColor = (status) => {
  switch(status) {
    case 'paid': return 'bg-green-100 text-green-800';
    case 'partial': return 'bg-yellow-100 text-yellow-800';
    case 'unpaid': return 'bg-red-100 text-red-800';
    case 'completed': return 'bg-green-100 text-green-800';
    case 'pending': return 'bg-yellow-100 text-yellow-800';
    case 'failed': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

// Dashboard Component
const AdminDashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClass, setSelectedClass] = useState('all');
  
  const filteredStudents = mockStudents.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesClass = selectedClass === 'all' || student.class === selectedClass;
    return matchesSearch && matchesClass;
  });

  const StatCard = ({ title, value, icon: Icon, trend, trendValue, color }) => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {trend && (
            <div className={`flex items-center mt-2 text-sm ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
              {trend === 'up' ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
              <span className="ml-1">{trendValue}% from last term</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  );

  const DashboardView = () => (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Students" 
          value={mockStats.totalStudents.toLocaleString()} 
          icon={Users} 
          trend="up" 
          trendValue={8.2}
          color="bg-blue-100 text-blue-600"
        />
        <StatCard 
          title="Fees Collected (UGX)" 
          value={formatCurrency(mockStats.feesCollected)} 
          icon={DollarSign} 
          trend="up" 
          trendValue={mockStats.monthlyGrowth}
          color="bg-green-100 text-green-600"
        />
        <StatCard 
          title="Outstanding Balance" 
          value={formatCurrency(mockStats.outstandingBalance)} 
          icon={AlertCircle} 
          trend="down" 
          trendValue={12.3}
          color="bg-red-100 text-red-600"
        />
        <StatCard 
          title="Pending Transactions" 
          value={mockStats.pendingTransactions} 
          icon={Clock} 
          color="bg-yellow-100 text-yellow-600"
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="flex flex-col items-center p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
            <Users size={24} className="text-blue-600 mb-2" />
            <span className="text-sm font-medium text-gray-700">Add Student</span>
          </button>
          <button className="flex flex-col items-center p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors">
            <CreditCard size={24} className="text-green-600 mb-2" />
            <span className="text-sm font-medium text-gray-700">Record Payment</span>
          </button>
          <button className="flex flex-col items-center p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors">
            <FileText size={24} className="text-purple-600 mb-2" />
            <span className="text-sm font-medium text-gray-700">Generate Report</span>
          </button>
          <button className="flex flex-col items-center p-4 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors">
            <Phone size={24} className="text-orange-600 mb-2" />
            <span className="text-sm font-medium text-gray-700">Send SMS</span>
          </button>
        </div>
      </div>

      {/* Recent Transactions Preview */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Recent Transactions</h3>
          <button 
            onClick={() => setActiveTab('ledger')}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
          >
            View All →
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Method</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {mockTransactions.slice(0, 5).map((txn) => (
                <tr key={txn.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{txn.studentName}</div>
                    <div className="text-sm text-gray-500">{txn.studentId}</div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 font-medium">
                    {formatCurrency(txn.amount)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="text-sm text-gray-600">{txn.method}</span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(txn.status)}`}>
                      {txn.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                    {txn.date}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 z-40 h-screen transition-transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} bg-white border-r border-gray-200 w-64`}>
        <div className="h-full px-3 py-4 overflow-y-auto">
          <div className="mb-6 px-2">
            <div className="flex items-center space-x-2">
              <School size={32} className="text-blue-600" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">SchoolPay UG</h1>
                <p className="text-xs text-gray-500">Admin Portal</p>
              </div>
            </div>
          </div>
          
          <nav className="space-y-1">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: Users },
              { id: 'students', label: 'Students', icon: GraduationCap },
              { id: 'ledger', label: 'Transaction Ledger', icon: FileText },
              { id: 'reports', label: 'Reports & UNEB', icon: Download },
              { id: 'settings', label: 'Settings', icon: Settings },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === item.id 
                    ? 'bg-blue-50 text-blue-600' 
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <item.icon size={20} className="mr-3" />
                {item.label}
              </button>
            ))}
          </nav>

          <div className="mt-8 px-3">
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-4 text-white">
              <h3 className="font-semibold mb-2">Need Help?</h3>
              <p className="text-sm opacity-90 mb-3">Contact our support team for MTN/Airtel integration issues.</p>
              <button className="text-xs bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded transition-colors">
                Contact Support
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className={`${sidebarOpen ? 'ml-64' : 'ml-0'} transition-all duration-300`}>
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 hover:bg-gray-100 rounded-lg">
                <Menu size={20} />
              </button>
              <div className="relative">
                <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search students, transactions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-80"
                />
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button className="relative p-2 hover:bg-gray-100 rounded-lg">
                <Bell size={20} />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-medium">
                  AD
                </div>
                <span className="text-sm font-medium text-gray-700">Admin User</span>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">
              {activeTab === 'dashboard' && 'Dashboard Overview'}
              {activeTab === 'students' && 'Student Management'}
              {activeTab === 'ledger' && 'Transaction Reconciliation Ledger'}
              {activeTab === 'reports' && 'Reports & UNEB Export'}
              {activeTab === 'settings' && 'System Settings'}
            </h1>
            <p className="text-gray-600 mt-1">
              {activeTab === 'dashboard' && 'Monitor school fees collection and student payments'}
              {activeTab === 'students' && 'Manage student records and payment statuses'}
              {activeTab === 'ledger' && 'Track and reconcile all mobile money transactions'}
              {activeTab === 'reports' && 'Generate termly reports and UNEB-compliant documents'}
              {activeTab === 'settings' && 'Configure payment gateways and system preferences'}
            </p>
          </div>

          {activeTab === 'dashboard' && <DashboardView />}
          {activeTab === 'ledger' && <TransactionLedger />}
          {activeTab === 'students' && <StudentManagement students={filteredStudents} />}
          {activeTab === 'reports' && <ReportsView />}
          {activeTab === 'settings' && <SettingsView />}
        </main>
      </div>
    </div>
  );
};

// Transaction Ledger Component
const TransactionLedger = () => {
  const [transactions, setTransactions] = useState(mockTransactions);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterMethod, setFilterMethod] = useState('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [showReconcileModal, setShowReconcileModal] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  const filteredTransactions = transactions.filter(txn => {
    const statusMatch = filterStatus === 'all' || txn.status === filterStatus;
    const methodMatch = filterMethod === 'all' || 
      (filterMethod === 'mtn' && txn.method === 'MTN MoMo') ||
      (filterMethod === 'airtel' && txn.method === 'Airtel Money');
    return statusMatch && methodMatch;
  });

  const handleReconcile = (txn) => {
    setSelectedTransaction(txn);
    setShowReconcileModal(true);
  };

  const confirmReconciliation = (action) => {
    setTransactions(transactions.map(txn => 
      txn.id === selectedTransaction.id 
        ? { ...txn, status: action === 'approve' ? 'completed' : 'failed' }
        : txn
    ));
    setShowReconcileModal(false);
    setSelectedTransaction(null);
  };

  const exportToCSV = () => {
    const headers = ['ID', 'Student ID', 'Student Name', 'Amount', 'Method', 'Phone', 'Date', 'Status', 'Reference'];
    const csvContent = [
      headers.join(','),
      ...filteredTransactions.map(txn => 
        [txn.id, txn.studentId, txn.studentName, txn.amount, txn.method, txn.phone, txn.date, txn.status, txn.reference].join(',')
      )
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transaction_ledger_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center space-x-2">
            <Filter size={18} className="text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Filters:</span>
          </div>
          
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Status</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>

          <select
            value={filterMethod}
            onChange={(e) => setFilterMethod(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Methods</option>
            <option value="mtn">MTN MoMo</option>
            <option value="airtel">Airtel Money</option>
          </select>

          <div className="flex items-center space-x-2">
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
              placeholder="Start Date"
            />
            <span className="text-gray-500">-</span>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
              placeholder="End Date"
            />
          </div>

          <div className="ml-auto flex items-center space-x-2">
            <button
              onClick={exportToCSV}
              className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
            >
              <Download size={16} className="mr-2" />
              Export CSV
            </button>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-800">Completed Transactions</p>
              <p className="text-2xl font-bold text-green-900 mt-1">
                {transactions.filter(t => t.status === 'completed').length}
              </p>
            </div>
            <CheckCircle size={32} className="text-green-600" />
          </div>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-yellow-800">Pending Review</p>
              <p className="text-2xl font-bold text-yellow-900 mt-1">
                {transactions.filter(t => t.status === 'pending').length}
              </p>
            </div>
            <Clock size={32} className="text-yellow-600" />
          </div>
        </div>

        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-red-800">Failed Transactions</p>
              <p className="text-2xl font-bold text-red-900 mt-1">
                {transactions.filter(t => t.status === 'failed').length}
              </p>
            </div>
            <AlertCircle size={32} className="text-red-600" />
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Transaction ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount (UGX)</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment Method</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone Number</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Time</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reference</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredTransactions.map((txn) => (
                <tr key={txn.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-mono font-medium text-gray-900">{txn.id}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{txn.studentName}</div>
                    <div className="text-sm text-gray-500">{txn.studentId}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-semibold text-gray-900">{formatCurrency(txn.amount)}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {txn.method === 'MTN MoMo' ? (
                        <span className="flex items-center text-sm text-yellow-600 font-medium">
                          <span className="w-2 h-2 bg-yellow-500 rounded-full mr-2"></span>
                          MTN MoMo
                        </span>
                      ) : (
                        <span className="flex items-center text-sm text-red-600 font-medium">
                          <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                          Airtel Money
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-600">{txn.phone}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-600">{txn.date}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-mono text-gray-600">{txn.reference}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(txn.status)}`}>
                      {txn.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {txn.status === 'pending' && (
                      <button
                        onClick={() => handleReconcile(txn)}
                        className="text-blue-600 hover:text-blue-900 mr-3"
                      >
                        Reconcile
                      </button>
                    )}
                    <button className="text-gray-600 hover:text-gray-900">
                      <MoreVertical size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reconciliation Modal */}
      {showReconcileModal && selectedTransaction && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Reconcile Transaction</h3>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Transaction ID:</span>
                  <span className="font-medium">{selectedTransaction.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Student:</span>
                  <span className="font-medium">{selectedTransaction.studentName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Amount:</span>
                  <span className="font-medium">{formatCurrency(selectedTransaction.amount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Method:</span>
                  <span className="font-medium">{selectedTransaction.method}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Reference:</span>
                  <span className="font-mono text-sm">{selectedTransaction.reference}</span>
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-6">
                <p className="text-sm text-yellow-800">
                  Verify that the payment was successfully received in your mobile money merchant account before approving.
                </p>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => confirmReconciliation('approve')}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                >
                  Approve & Send SMS Receipt
                </button>
                <button
                  onClick={() => confirmReconciliation('reject')}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
                >
                  Reject
                </button>
              </div>

              <button
                onClick={() => setShowReconcileModal(false)}
                className="mt-3 w-full px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Student Management Component
const StudentManagement = ({ students }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newStudent, setNewStudent] = useState({
    name: '',
    class: '',
    stream: '',
    parentPhone: '',
    totalFees: ''
  });

  const handleAddStudent = () => {
    if (newStudent.name && newStudent.class && newStudent.parentPhone) {
      const paycode = generatePaycode(`STU${Date.now()}`, newStudent.parentPhone);
      // In real app, this would add to database
      console.log('New student:', { ...newStudent, paycode, balance: newStudent.totalFees, paid: 0, status: 'unpaid' });
      setShowAddModal(false);
      setNewStudent({ name: '', class: '', stream: '', parentPhone: '', totalFees: '' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, ID, or paycode..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center"
        >
          <Users size={18} className="mr-2" />
          Add Student
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Class</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Paycode</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Parent Phone</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Paid (UGX)</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Balance (UGX)</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {students.map((student) => (
                <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-medium text-gray-900">{student.id}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-medium text-gray-900">{student.name}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-600">{student.class} - {student.stream}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-mono text-blue-600 bg-blue-50 px-2 py-1 rounded">{student.paycode}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-600">{student.parentPhone}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-medium text-green-600">{formatCurrency(student.paid)}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-medium text-red-600">{formatCurrency(student.balance)}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(student.status)}`}>
                      {student.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button className="text-blue-600 hover:text-blue-900 mr-3">View</button>
                    <button className="text-gray-600 hover:text-gray-900">Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Student Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full mx-4">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Student</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={newStudent.name}
                    onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter student name"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
                    <select
                      value={newStudent.class}
                      onChange={(e) => setNewStudent({ ...newStudent, class: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select Class</option>
                      {['P.1', 'P.2', 'P.3', 'P.4', 'P.5', 'P.6', 'P.7', 'S.1', 'S.2', 'S.3', 'S.4', 'S.5', 'S.6'].map(cls => (
                        <option key={cls} value={cls}>{cls}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Stream</label>
                    <select
                      value={newStudent.stream}
                      onChange={(e) => setNewStudent({ ...newStudent, stream: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select Stream</option>
                      <option value="North">North</option>
                      <option value="South">South</option>
                      <option value="East">East</option>
                      <option value="West">West</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Parent/Guardian Phone</label>
                  <input
                    type="tel"
                    value={newStudent.parentPhone}
                    onChange={(e) => setNewStudent({ ...newStudent, parentPhone: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="+256XXXXXXXXX"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Total Term Fees (UGX)</label>
                  <input
                    type="number"
                    value={newStudent.totalFees}
                    onChange={(e) => setNewStudent({ ...newStudent, totalFees: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., 500000"
                  />
                </div>
              </div>

              <div className="mt-6 flex space-x-3">
                <button
                  onClick={handleAddStudent}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Generate Paycode & Save
                </button>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Reports View Component
const ReportsView = () => {
  const [selectedTerm, setSelectedTerm] = useState('Term 1 2024');
  const [selectedClass, setSelectedClass] = useState('all');

  const generateReportCard = (student) => {
    // In real app, this would generate PDF
    alert(`Generating UNEB-compliant report card for ${student.name}`);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Generate Reports</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Academic Term</label>
            <select
              value={selectedTerm}
              onChange={(e) => setSelectedTerm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option>Term 1 2024</option>
              <option>Term 2 2024</option>
              <option>Term 3 2024</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Classes</option>
              {['P.7', 'S.2', 'S.4', 'S.6'].map(cls => (
                <option key={cls} value={cls}>{cls}</option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center justify-center">
              <Download size={18} className="mr-2" />
              Generate Fee Statement
            </button>
          </div>
        </div>

        <div className="border-t pt-6">
          <h4 className="font-medium text-gray-900 mb-4">UNEB Report Card Export</h4>
          <p className="text-sm text-gray-600 mb-4">
            Generate termly report cards compliant with Uganda National Examinations Board standards.
          </p>
          
          <div className="space-y-3">
            {mockStudents.slice(0, 3).map((student) => (
              <div key={student.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{student.name}</p>
                  <p className="text-sm text-gray-600">{student.id} - {student.class}</p>
                </div>
                <button
                  onClick={() => generateReportCard(student)}
                  className="px-3 py-1.5 bg-green-600 text-white rounded text-sm hover:bg-green-700 transition-colors"
                >
                  Export Report Card
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Settings View Component
const SettingsView = () => {
  const [mtnConfig, setMtnConfig] = useState({
    apiKey: '••••••••••••••••',
    merchantId: 'UG-MTN-12345',
    enabled: true
  });

  const [airtelConfig, setAirtelConfig] = useState({
    apiKey: '••••••••••••••••',
    merchantId: 'UG-AIR-67890',
    enabled: true
  });

  const [smsConfig, setSmsConfig] = useState({
    provider: 'AfricaTalk',
    senderId: 'SchoolPay',
    enabled: true
  });

  return (
    <div className="space-y-6">
      {/* MTN MoMo Configuration */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">MTN MoMo Integration</h3>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={mtnConfig.enabled}
              onChange={(e) => setMtnConfig({ ...mtnConfig, enabled: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-yellow-500"></div>
          </label>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">API Key</label>
            <input
              type="password"
              value={mtnConfig.apiKey}
              readOnly
              className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Merchant ID</label>
            <input
              type="text"
              value={mtnConfig.merchantId}
              readOnly
              className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
            />
          </div>
          <button className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors text-sm font-medium">
            Configure MTN MoMo API
          </button>
        </div>
      </div>

      {/* Airtel Money Configuration */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Airtel Money Integration</h3>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={airtelConfig.enabled}
              onChange={(e) => setAirtelConfig({ ...airtelConfig, enabled: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-500"></div>
          </label>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">API Key</label>
            <input
              type="password"
              value={airtelConfig.apiKey}
              readOnly
              className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Merchant ID</label>
            <input
              type="text"
              value={airtelConfig.merchantId}
              readOnly
              className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
            />
          </div>
          <button className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium">
            Configure Airtel Money API
          </button>
        </div>
      </div>

      {/* SMS Configuration */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">SMS Receipt Configuration</h3>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={smsConfig.enabled}
              onChange={(e) => setSmsConfig({ ...smsConfig, enabled: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
          </label>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">SMS Provider</label>
            <select
              value={smsConfig.provider}
              onChange={(e) => setSmsConfig({ ...smsConfig, provider: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option>AfricaTalk</option>
              <option>Twilio</option>
              <option>Infobip</option>
              <option>Local SMS Gateway</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Sender ID</label>
            <input
              type="text"
              value={smsConfig.senderId}
              onChange={(e) => setSmsConfig({ ...smsConfig, senderId: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., SchoolPay"
            />
          </div>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
            Test SMS Configuration
          </button>
        </div>
      </div>
    </div>
  );
};

// Main App Component
const App = () => {
  return <AdminDashboard />;
};

export default App;
