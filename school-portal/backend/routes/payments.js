const express = require('express');
const router = express.Router();
const mtnMoMoService = require('../services/mtnMoMoService');
const airtelMoneyService = require('../services/airtelMoneyService');
const Student = require('../models/Student');

// Initiate MTN MoMo payment
router.post('/mtn', async (req, res) => {
  try {
    const { paycode, amount } = req.body;
    
    // Find student by paycode
    const student = await Student.findOne({ paycode });
    if (!student) {
      return res.status(404).json({ success: false, error: 'Student not found with this paycode' });
    }
    
    // Validate amount
    if (!amount || amount <= 0) {
      return res.status(400).json({ success: false, error: 'Invalid amount' });
    }
    
    // Initiate payment through MTN MoMo
    const result = await mtnMoMoService.initiatePayment(
      student.phoneNumber,
      amount,
      paycode,
      student.name
    );
    
    if (result.success) {
      res.json({
        success: true,
        message: 'Payment request sent to customer phone',
        transactionRef: result.transactionRef,
        status: result.status
      });
    } else {
      res.status(400).json({
        success: false,
        error: result.error
      });
    }
  } catch (error) {
    console.error('MTN payment error:', error);
    res.status(500).json({ success: false, error: 'Failed to initiate MTN MoMo payment' });
  }
});

// Initiate Airtel Money payment
router.post('/airtel', async (req, res) => {
  try {
    const { paycode, amount } = req.body;
    
    // Find student by paycode
    const student = await Student.findOne({ paycode });
    if (!student) {
      return res.status(404).json({ success: false, error: 'Student not found with this paycode' });
    }
    
    // Validate amount
    if (!amount || amount <= 0) {
      return res.status(400).json({ success: false, error: 'Invalid amount' });
    }
    
    // Initiate payment through Airtel Money
    const result = await airtelMoneyService.initiatePayment(
      student.phoneNumber,
      amount,
      paycode,
      student.name
    );
    
    if (result.success) {
      res.json({
        success: true,
        message: 'Payment request sent to customer phone',
        transactionRef: result.transactionRef,
        orderId: result.orderId,
        status: result.status
      });
    } else {
      res.status(400).json({
        success: false,
        error: result.error
      });
    }
  } catch (error) {
    console.error('Airtel payment error:', error);
    res.status(500).json({ success: false, error: 'Failed to initiate Airtel Money payment' });
  }
});

// Check payment status
router.get('/status/:transactionRef', async (req, res) => {
  try {
    const { transactionRef } = req.params;
    const { provider } = req.query; // 'mtn' or 'airtel'
    
    let result;
    if (provider === 'mtn') {
      result = await mtnMoMoService.checkPaymentStatus(transactionRef);
    } else if (provider === 'airtel') {
      result = await airtelMoneyService.checkPaymentStatus(transactionRef);
    } else {
      return res.status(400).json({ success: false, error: 'Provider not specified' });
    }
    
    if (result.success) {
      res.json({
        success: true,
        status: result.status,
        amount: result.amount,
        reference: result.externalId || result.reference
      });
    } else {
      res.status(400).json({
        success: false,
        error: result.error
      });
    }
  } catch (error) {
    console.error('Payment status check error:', error);
    res.status(500).json({ success: false, error: 'Failed to check payment status' });
  }
});

// Webhook for MTN MoMo callbacks
router.post('/webhook/mtn', async (req, res) => {
  try {
    const { transactionRef, status, amount, externalId } = req.body;
    
    console.log('MTN Webhook received:', req.body);
    
    // Here you would update the transaction in your database
    // For now, just acknowledge receipt
    
    res.json({ success: true, message: 'Webhook received' });
  } catch (error) {
    console.error('MTN webhook error:', error);
    res.status(500).json({ success: false, error: 'Webhook processing failed' });
  }
});

// Webhook for Airtel Money callbacks
router.post('/webhook/airtel', async (req, res) => {
  try {
    const { order_id, status, amount, reference } = req.body;
    
    console.log('Airtel Webhook received:', req.body);
    
    // Here you would update the transaction in your database
    // For now, just acknowledge receipt
    
    res.json({ success: true, message: 'Webhook received' });
  } catch (error) {
    console.error('Airtel webhook error:', error);
    res.status(500).json({ success: false, error: 'Webhook processing failed' });
  }
});

module.exports = router;
