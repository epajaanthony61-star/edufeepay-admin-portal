import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Student APIs
export const studentAPI = {
  getAll: () => api.get('/students'),
  getById: (id) => api.get(`/students/${id}`),
  create: (data) => api.post('/students', data),
  update: (id, data) => api.put(`/students/${id}`, data),
  delete: (id) => api.delete(`/students/${id}`),
  generatePaycode: (studentId) => api.post(`/students/${studentId}/paycode`),
};

// Transaction APIs
export const transactionAPI = {
  getAll: (params) => api.get('/transactions', { params }),
  getById: (id) => api.get(`/transactions/${id}`),
  create: (data) => api.post('/transactions', data),
  reconcile: (id, data) => api.post(`/transactions/${id}/reconcile`, data),
  export: (params) => api.get('/transactions/export', { params, responseType: 'blob' }),
};

// Payment APIs (MTN MoMo & Airtel Money)
export const paymentAPI = {
  initiateMTN: (data) => api.post('/payments/mtn', data),
  initiateAirtel: (data) => api.post('/payments/airtel', data),
  checkStatus: (transactionRef) => api.get(`/payments/status/${transactionRef}`),
};

// Report Card APIs
export const reportCardAPI = {
  generate: (studentId, termData) => api.post(`/reports/${studentId}`, termData),
  getByStudent: (studentId) => api.get(`/reports/student/${studentId}`),
  exportPDF: (studentId, term) => api.get(`/reports/${studentId}/${term}/pdf`, { responseType: 'blob' }),
};

// Dashboard Statistics
export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
  getRecentTransactions: (limit = 10) => api.get(`/dashboard/recent-transactions?limit=${limit}`),
};

// Settings APIs
export const settingsAPI = {
  getPaymentSettings: () => api.get('/settings/payment'),
  updatePaymentSettings: (data) => api.put('/settings/payment', data),
  getSMSSettings: () => api.get('/settings/sms'),
  updateSMSSettings: (data) => api.put('/settings/sms', data),
};

export default api;
