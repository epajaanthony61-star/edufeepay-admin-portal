const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  admissionNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  dateOfBirth: {
    type: Date,
    required: true
  },
  gender: {
    type: String,
    enum: ['Male', 'Female'],
    required: true
  },
  class: {
    type: String,
    required: true,
    enum: ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'S1', 'S2', 'S3', 'S4', 'S5', 'S6']
  },
  parentName: {
    type: String,
    required: true
  },
  phoneNumber: {
    type: String,
    required: true,
    validate: {
      validator: function(v) {
        // Uganda phone number validation
        return /^(\+256|256|0)?(7[0-9]{8})$/.test(v);
      },
      message: 'Please enter a valid Ugandan phone number'
    }
  },
  alternativePhone: {
    type: String,
    validate: {
      validator: function(v) {
        if (!v) return true;
        return /^(\+256|256|0)?(7[0-9]{8})$/.test(v);
      }
    }
  },
  email: {
    type: String,
    lowercase: true,
    trim: true
  },
  address: {
    type: String,
    required: true
  },
  paycode: {
    type: String,
    unique: true,
    sparse: true
  },
  network: {
    type: String,
    enum: ['MTN', 'Airtel', 'Unknown'],
    default: 'Unknown'
  },
  totalFees: {
    type: Number,
    default: 0
  },
  paidAmount: {
    type: Number,
    default: 0
  },
  balance: {
    type: Number,
    default: 0
  },
  academicYear: {
    type: String,
    required: true,
    default: '2024'
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive', 'Graduated', 'Transferred'],
    default: 'Active'
  },
  photo: {
    type: String
  }
}, {
  timestamps: true
});

// Index for faster queries
studentSchema.index({ admissionNumber: 1 });
studentSchema.index({ paycode: 1 });
studentSchema.index({ class: 1 });
studentSchema.index({ status: 1 });

// Pre-save hook to calculate balance
studentSchema.pre('save', function(next) {
  this.balance = this.totalFees - this.paidAmount;
  next();
});

// Method to generate paycode
studentSchema.methods.generatePaycode = function() {
  const cleanPhone = this.phoneNumber.replace(/[^0-9]/g, '');
  let prefix = 'UG-UNK';
  
  if (cleanPhone.startsWith('25677') || cleanPhone.startsWith('25678') || 
      cleanPhone.startsWith('25631') || cleanPhone.startsWith('77') || 
      cleanPhone.startsWith('78') || cleanPhone.startsWith('31')) {
    prefix = 'UG-MTN';
    this.network = 'MTN';
  } else if (cleanPhone.startsWith('25675') || cleanPhone.startsWith('25676') || 
             cleanPhone.startsWith('25639') || cleanPhone.startsWith('75') || 
             cleanPhone.startsWith('76') || cleanPhone.startsWith('39')) {
    prefix = 'UG-AIR';
    this.network = 'Airtel';
  }
  
  const uniquePart = this.admissionNumber.toString().padStart(6, '0');
  this.paycode = `${prefix}-${uniquePart}`;
  
  return this.paycode;
};

module.exports = mongoose.model('Student', studentSchema);
