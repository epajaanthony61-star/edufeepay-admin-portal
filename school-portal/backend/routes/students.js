const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const Transaction = require('../models/Transaction');

// Get all students with optional filters
router.get('/', async (req, res) => {
  try {
    const { class: studentClass, status, academicYear, search } = req.query;
    
    const query = {};
    if (studentClass) query.class = studentClass;
    if (status) query.status = status;
    if (academicYear) query.academicYear = academicYear;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { admissionNumber: { $regex: search, $options: 'i' } },
        { parentName: { $regex: search, $options: 'i' } }
      ];
    }
    
    const students = await Student.find(query).sort({ name: 1 });
    res.json({ success: true, count: students.length, data: students });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get single student
router.get('/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, error: 'Student not found' });
    }
    res.json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create new student
router.post('/', async (req, res) => {
  try {
    const studentData = { ...req.body };
    
    // Generate paycode automatically
    const tempStudent = new Student(studentData);
    const paycode = tempStudent.generatePaycode();
    studentData.paycode = paycode;
    studentData.network = tempStudent.network;
    
    const student = await Student.create(studentData);
    res.status(201).json({ success: true, data: student });
  } catch (error) {
    if (error.code === 11000) {
      res.status(400).json({ success: false, error: 'Admission number or paycode already exists' });
    } else {
      res.status(500).json({ success: false, error: error.message });
    }
  }
});

// Update student
router.put('/:id', async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!student) {
      return res.status(404).json({ success: false, error: 'Student not found' });
    }
    
    res.json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete student
router.delete('/:id', async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    
    if (!student) {
      return res.status(404).json({ success: false, error: 'Student not found' });
    }
    
    res.json({ success: true, message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Generate paycode for existing student
router.post('/:id/paycode', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    
    if (!student) {
      return res.status(404).json({ success: false, error: 'Student not found' });
    }
    
    const paycode = student.generatePaycode();
    await student.save();
    
    res.json({ success: true, data: { paycode, network: student.network } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get students by class
router.get('/class/:className/students', async (req, res) => {
  try {
    const students = await Student.find({ 
      class: req.params.className,
      status: 'Active'
    }).sort({ name: 1 });
    
    res.json({ success: true, count: students.length, data: students });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get fee statistics
router.get('/stats/fees', async (req, res) => {
  try {
    const stats = await Student.aggregate([
      {
        $group: {
          _id: null,
          totalStudents: { $sum: 1 },
          totalFees: { $sum: '$totalFees' },
          totalPaid: { $sum: '$paidAmount' },
          totalBalance: { $sum: '$balance' },
          avgBalance: { $avg: '$balance' }
        }
      }
    ]);
    
    res.json({ success: true, data: stats[0] || { totalStudents: 0, totalFees: 0, totalPaid: 0, totalBalance: 0 } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
