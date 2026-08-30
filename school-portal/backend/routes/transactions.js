const express = require('express');
const router = express.Router();
const Transaction = require('../models/Transaction');
const Student = require('../models/Student');
const smsService = require('../services/smsService');

// Get all transactions with filters
router.get('/', async (req, res) => {
  try {
    const { status, paymentMethod, academicYear, term, startDate, endDate } = req.query;
    
    const query = {};
    if (status) query.status = status;
    if (paymentMethod) query.paymentMethod = paymentMethod;
    if (academicYear) query.academicYear = academicYear;
    if (term) query.term = term;
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }
    
    const transactions = await Transaction.find(query)
      .populate('studentId', 'name admissionNumber class')
      .sort({ createdAt: -1 });
    
    res.json({ success: true, count: transactions.length, data: transactions });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get single transaction
router.get('/:id', async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id)
      .populate('studentId');
    
    if (!transaction) {
      return res.status(404).json({ success: false, error: 'Transaction not found' });
    }
    
    res.json({ success: true, data: transaction });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create transaction (manual entry or webhook from payment provider)
router.post('/', async (req, res) => {
  try {
    const transactionData = req.body;
    
    // Find student by paycode
    const student = await Student.findOne({ paycode: transactionData.paycode });
    if (!student) {
      return res.status(404).json({ success: false, error: 'Student not found with this paycode' });
    }
    
    transactionData.studentId = student._id;
    transactionData.studentName = student.name;
    transactionData.phoneNumber = student.phoneNumber;
    transactionData.network = student.network;
    
    const transaction = await Transaction.create(transactionData);
    
    // Update student's paid amount
    student.paidAmount += transaction.amount;
    await student.save();
    
    res.status(201).json({ success: true, data: transaction });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Reconcile transaction
router.post('/:id/reconcile', async (req, res) => {
  try {
    const { action, userId } = req.body; // action: 'approved' or 'rejected'
    
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({ success: false, error: 'Transaction not found' });
    }
    
    if (action === 'approved') {
      transaction.status = 'completed';
      transaction.smsSent = true;
      transaction.smsSentAt = new Date();
      
      // Send SMS receipt to parent
      const schoolName = process.env.SCHOOL_NAME || 'School';
      const smsMessage = smsService.generateReceiptSMS(
        transaction.studentName,
        transaction.amount,
        transaction.paycode,
        transaction.transactionRef,
        schoolName
      );
      
      await smsService.sendSMS(transaction.phoneNumber, smsMessage);
    } else if (action === 'rejected') {
      transaction.status = 'failed';
      transaction.failureReason = req.body.reason || 'Rejected during reconciliation';
      
      // Send rejection notification
      const smsMessage = smsService.generateReconciliationSMS(
        transaction.studentName,
        'rejected',
        transaction.amount,
        process.env.SCHOOL_NAME || 'School'
      );
      
      await smsService.sendSMS(transaction.phoneNumber, smsMessage);
    }
    
    transaction.reconciledBy = userId;
    transaction.reconciledAt = new Date();
    await transaction.save();
    
    res.json({ success: true, data: transaction });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Export transactions as CSV
router.get('/export', async (req, res) => {
  try {
    const { status, academicYear, term } = req.query;
    
    const query = {};
    if (status) query.status = status;
    if (academicYear) query.academicYear = academicYear;
    if (term) query.term = term;
    
    const transactions = await Transaction.find(query)
      .populate('studentId', 'name admissionNumber class')
      .sort({ createdAt: -1 });
    
    // Convert to CSV format
    const headers = ['Date', 'Paycode', 'Student Name', 'Admission No', 'Class', 'Phone', 'Network', 'Method', 'Amount', 'Status', 'Transaction Ref'];
    const rows = transactions.map(tx => [
      new Date(tx.createdAt).toISOString().split('T')[0],
      tx.paycode,
      tx.studentName,
      tx.studentId?.admissionNumber || '',
      tx.studentId?.class || '',
      tx.phoneNumber,
      tx.network,
      tx.paymentMethod,
      tx.amount,
      tx.status,
      tx.transactionRef
    ]);
    
    const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=transactions_${new Date().toISOString().split('T')[0]}.csv`);
    res.send(csvContent);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get transaction statistics
router.get('/stats/summary', async (req, res) => {
  try {
    const { academicYear, term } = req.query;
    
    const query = { academicYear: academicYear || '2024' };
    if (term) query.term = term;
    
    const stats = await Transaction.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' }
        }
      }
    ]);
    
    const formatted = {
      pending: stats.find(s => s._id === 'pending') || { count: 0, totalAmount: 0 },
      completed: stats.find(s => s._id === 'completed') || { count: 0, totalAmount: 0 },
      failed: stats.find(s => s._id === 'failed') || { count: 0, totalAmount: 0 },
      reconciled: stats.find(s => s._id === 'reconciled') || { count: 0, totalAmount: 0 }
    };
    
    res.json({ success: true, data: formatted });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
