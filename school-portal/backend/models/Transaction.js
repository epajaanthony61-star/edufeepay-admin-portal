const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  paycode: {
    type: String,
    required: true,
    index: true
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  studentName: {
    type: String,
    required: true
  },
  phoneNumber: {
    type: String,
    required: true
  },
  network: {
    type: String,
    enum: ['MTN', 'Airtel', 'Unknown'],
    required: true
  },
  paymentMethod: {
    type: String,
    enum: ['MTN MoMo', 'Airtel Money', 'Cash', 'Bank Transfer'],
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'reconciled'],
    default: 'pending',
    index: true
  },
  transactionRef: {
    type: String,
    unique: true,
    sparse: true
  },
  providerTransactionId: {
    type: String
  },
  description: {
    type: String
  },
  term: {
    type: String,
    enum: ['Term 1', 'Term 2', 'Term 3'],
    required: true,
    default: 'Term 1'
  },
  academicYear: {
    type: String,
    required: true,
    default: '2024'
  },
  reconciledBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reconciledAt: {
    type: Date
  },
  smsSent: {
    type: Boolean,
    default: false
  },
  smsSentAt: {
    type: Date
  },
  failureReason: {
    type: String
  },
  metadata: {
    type: Object
  }
}, {
  timestamps: true
});

// Indexes for efficient querying
transactionSchema.index({ status: 1, createdAt: -1 });
transactionSchema.index({ studentId: 1, createdAt: -1 });
transactionSchema.index({ academicYear: 1, term: 1 });

// Pre-save hook to generate transaction reference
transactionSchema.pre('save', function(next) {
  if (!this.transactionRef) {
    const prefix = this.paymentMethod.includes('MTN') ? 'MOB' : 
                   this.paymentMethod.includes('Airtel') ? 'AIR' : 'TXN';
    const year = new Date().getFullYear();
    const randomNum = Math.floor(Math.random() * 900000) + 100000;
    this.transactionRef = `${prefix}-${year}-${randomNum}`;
  }
  next();
});

// Static method to get statistics
transactionSchema.statics.getStatistics = async function(academicYear, term) {
  const query = { academicYear };
  if (term) query.term = term;
  
  const stats = await this.aggregate([
    { $match: query },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalAmount: { $sum: '$amount' }
      }
    }
  ]);
  
  return stats;
};

module.exports = mongoose.model('Transaction', transactionSchema);
