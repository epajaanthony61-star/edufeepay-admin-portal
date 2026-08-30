const mongoose = require('mongoose');

const reportCardSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  academicYear: {
    type: String,
    required: true
  },
  term: {
    type: String,
    enum: ['Term 1', 'Term 2', 'Term 3'],
    required: true
  },
  studentName: {
    type: String,
    required: true
  },
  admissionNumber: {
    type: String,
    required: true
  },
  class: {
    type: String,
    required: true
  },
  subjects: [{
    name: {
      type: String,
      required: true
    },
    courseworkMarks: {
      type: Number,
      min: 0,
      max: 30
    },
    examMarks: {
      type: Number,
      min: 0,
      max: 70
    },
    totalMarks: {
      type: Number,
      min: 0,
      max: 100
    },
    grade: {
      type: String,
      enum: ['A', 'B', 'C', 'D', 'E', 'F']
    },
    remarks: {
      type: String
    },
    teacherName: {
      type: String
    }
  }],
  totalMarks: {
    type: Number,
    default: 0
  },
  averageMarks: {
    type: Number,
    default: 0
  },
  position: {
    type: Number
  },
  totalStudents: {
    type: Number
  },
  aggregateGrade: {
    type: String,
    enum: ['A', 'B', 'C', 'D', 'E', 'F']
  },
  generalRemarks: {
    type: String
  },
  teacherComments: {
    type: String
  },
  headTeacherComments: {
    type: String
  },
  attendanceDays: {
    type: Number
  },
  totalSchoolDays: {
    type: Number
  },
  conduct: {
    type: String,
    enum: ['Excellent', 'Very Good', 'Good', 'Fair', 'Poor']
  },
  generatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  isApproved: {
    type: Boolean,
    default: false
  },
  pdfUrl: {
    type: String
  }
}, {
  timestamps: true
});

// UNEB grading system helper
reportCardSchema.statics.calculateGrade = function(marks) {
  if (marks >= 80) return 'A';
  if (marks >= 70) return 'B';
  if (marks >= 60) return 'C';
  if (marks >= 50) return 'D';
  if (marks >= 40) return 'E';
  return 'F';
};

// Index for efficient queries
reportCardSchema.index({ studentId: 1, academicYear: 1, term: 1 });
reportCardSchema.index({ admissionNumber: 1, academicYear: 1 });

module.exports = mongoose.model('ReportCard', reportCardSchema);
