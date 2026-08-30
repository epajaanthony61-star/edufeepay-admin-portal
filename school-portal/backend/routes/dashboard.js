const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const Transaction = require('../models/Transaction');

// Get dashboard statistics
router.get('/stats', async (req, res) => {
  try {
    const { academicYear } = req.query;
    const year = academicYear || '2024';
    
    // Get student statistics
    const studentStats = await Student.aggregate([
      { $match: { academicYear: year } },
      {
        $group: {
          _id: null,
          totalStudents: { $sum: 1 },
          totalFees: { $sum: '$totalFees' },
          totalPaid: { $sum: '$paidAmount' },
          totalBalance: { $sum: '$balance' }
        }
      }
    ]);
    
    // Get transaction statistics
    const pendingCount = await Transaction.countDocuments({ 
      status: 'pending',
      academicYear: year 
    });
    
    const stats = {
      totalStudents: studentStats[0]?.totalStudents || 0,
      feesCollected: studentStats[0]?.totalPaid || 0,
      outstandingBalance: studentStats[0]?.totalBalance || 0,
      pendingTransactions: pendingCount
    };
    
    res.json({ success: true, data: stats });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get recent transactions
router.get('/recent-transactions', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const transactions = await Transaction.find()
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .select('paycode studentName amount status paymentMethod createdAt');
    
    res.json({ success: true, count: transactions.length, data: transactions });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get class distribution
router.get('/class-distribution', async (req, res) => {
  try {
    const distribution = await Student.aggregate([
      { $match: { status: 'Active' } },
      {
        $group: {
          _id: '$class',
          count: { $sum: 1 },
          totalFees: { $sum: '$totalFees' },
          totalPaid: { $sum: '$paidAmount' }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    res.json({ success: true, data: distribution });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get payment method distribution
router.get('/payment-distribution', async (req, res) => {
  try {
    const { academicYear, term } = req.query;
    
    const query = { academicYear: academicYear || '2024' };
    if (term) query.term = term;
    
    const distribution = await Transaction.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$paymentMethod',
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' }
        }
      }
    ]);
    
    res.json({ success: true, data: distribution });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
