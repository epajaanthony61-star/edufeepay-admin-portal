// Utility functions for the School Fees Portal

/**
 * Format currency in Ugandan Shillings (UGX)
 */
export const formatUGX = (amount) => {
  return new Intl.NumberFormat('en-UG', {
    style: 'currency',
    currency: 'UGX',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

/**
 * Generate unique paycode based on phone number and student ID
 * MTN numbers start with 77, 78, 31 -> UG-MTN-XXXXXXX
 * Airtel numbers start with 75, 76, 39 -> UG-AIR-XXXXXXX
 */
export const generatePaycode = (phoneNumber, studentId) => {
  const cleanPhone = phoneNumber.replace(/[^0-9]/g, '');
  let prefix = 'UG-UNK';
  
  if (cleanPhone.startsWith('25677') || cleanPhone.startsWith('25678') || 
      cleanPhone.startsWith('25631') || cleanPhone.startsWith('77') || 
      cleanPhone.startsWith('78') || cleanPhone.startsWith('31')) {
    prefix = 'UG-MTN';
  } else if (cleanPhone.startsWith('25675') || cleanPhone.startsWith('25676') || 
             cleanPhone.startsWith('25639') || cleanPhone.startsWith('75') || 
             cleanPhone.startsWith('76') || cleanPhone.startsWith('39')) {
    prefix = 'UG-AIR';
  }
  
  const uniquePart = studentId.toString().padStart(6, '0');
  return `${prefix}-${uniquePart}`;
};

/**
 * Detect mobile network from phone number
 */
export const detectNetwork = (phoneNumber) => {
  const cleanPhone = phoneNumber.replace(/[^0-9]/g, '');
  
  if (cleanPhone.startsWith('25677') || cleanPhone.startsWith('25678') || 
      cleanPhone.startsWith('25631') || cleanPhone.startsWith('77') || 
      cleanPhone.startsWith('78') || cleanPhone.startsWith('31')) {
    return 'MTN';
  } else if (cleanPhone.startsWith('25675') || cleanPhone.startsWith('25676') || 
             cleanPhone.startsWith('25639') || cleanPhone.startsWith('75') || 
             cleanPhone.startsWith('76') || cleanPhone.startsWith('39')) {
    return 'Airtel';
  }
  return 'Unknown';
};

/**
 * Format date for display
 */
export const formatDate = (dateString) => {
  const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
  return new Date(dateString).toLocaleDateString('en-UG', options);
};

/**
 * Validate Ugandan phone number format
 */
export const validatePhoneNumber = (phone) => {
  const cleanPhone = phone.replace(/[^0-9]/g, '');
  // Uganda phone numbers: 256XXXXXXXXX (12 digits) or 07XXXXXXXX (10 digits)
  return cleanPhone.length === 10 || cleanPhone.length === 12;
};

/**
 * Calculate outstanding balance
 */
export const calculateBalance = (totalFees, paidAmount) => {
  return totalFees - paidAmount;
};

/**
 * Get status color for UI
 */
export const getStatusColor = (status) => {
  const colors = {
    completed: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800',
    failed: 'bg-red-100 text-red-800',
    reconciled: 'bg-blue-100 text-blue-800'
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
};

/**
 * Export data to CSV
 */
export const exportToCSV = (data, filename) => {
  if (!data || data.length === 0) return;
  
  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => headers.map(header => `"${row[header]}"`).join(','))
  ].join('\n');
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}.csv`;
  link.click();
};

/**
 * Generate UNEB-compliant report card data
 */
export const generateReportCard = (student, termData) => {
  return {
    studentName: student.name,
    admissionNumber: student.admissionNumber,
    class: student.class,
    term: termData.term,
    year: termData.year,
    subjects: termData.subjects || [],
    totalMarks: termData.totalMarks || 0,
    averageGrade: termData.averageGrade || '',
    remarks: termData.remarks || '',
    teacherComments: termData.teacherComments || '',
    headTeacherSignature: termData.headTeacherSignature || '',
    dateGenerated: new Date().toISOString()
  };
};
