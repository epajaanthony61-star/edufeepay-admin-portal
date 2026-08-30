const express = require('express');
const router = express.Router();
const ReportCard = require('../models/ReportCard');
const Student = require('../models/Student');

// Generate report card for a student
router.post('/:studentId', async (req, res) => {
  try {
    const { studentId } = req.params;
    const { academicYear, term, subjects, ...otherData } = req.body;
    
    // Find student
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ success: false, error: 'Student not found' });
    }
    
    // Calculate total marks and average
    let totalMarks = 0;
    const processedSubjects = subjects.map(subject => {
      const total = (subject.courseworkMarks || 0) + (subject.examMarks || 0);
      totalMarks += total;
      
      // Calculate grade based on UNEB system
      let grade;
      if (total >= 80) grade = 'A';
      else if (total >= 70) grade = 'B';
      else if (total >= 60) grade = 'C';
      else if (total >= 50) grade = 'D';
      else if (total >= 40) grade = 'E';
      else grade = 'F';
      
      return {
        ...subject,
        totalMarks: total,
        grade
      };
    });
    
    const averageMarks = subjects.length > 0 ? totalMarks / subjects.length : 0;
    
    // Calculate aggregate grade
    let aggregateGrade;
    if (averageMarks >= 80) aggregateGrade = 'A';
    else if (averageMarks >= 70) aggregateGrade = 'B';
    else if (averageMarks >= 60) aggregateGrade = 'C';
    else if (averageMarks >= 50) aggregateGrade = 'D';
    else if (averageMarks >= 40) aggregateGrade = 'E';
    else aggregateGrade = 'F';
    
    // Create report card
    const reportCard = await ReportCard.create({
      studentId,
      studentName: student.name,
      admissionNumber: student.admissionNumber,
      class: student.class,
      academicYear,
      term,
      subjects: processedSubjects,
      totalMarks,
      averageMarks: Math.round(averageMarks * 100) / 100,
      aggregateGrade,
      ...otherData
    });
    
    res.status(201).json({ success: true, data: reportCard });
  } catch (error) {
    console.error('Report card generation error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get report cards for a student
router.get('/student/:studentId', async (req, res) => {
  try {
    const { studentId } = req.params;
    const { academicYear } = req.query;
    
    const query = { studentId };
    if (academicYear) query.academicYear = academicYear;
    
    const reportCards = await ReportCard.find(query)
      .sort({ academicYear: -1, term: -1 });
    
    res.json({ success: true, count: reportCards.length, data: reportCards });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get specific report card
router.get('/:studentId/:term', async (req, res) => {
  try {
    const { studentId, term } = req.params;
    const { academicYear } = req.query;
    
    const reportCard = await ReportCard.findOne({
      studentId,
      term,
      academicYear: academicYear || '2024'
    });
    
    if (!reportCard) {
      return res.status(404).json({ success: false, error: 'Report card not found' });
    }
    
    res.json({ success: true, data: reportCard });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update report card
router.put('/:id', async (req, res) => {
  try {
    const reportCard = await ReportCard.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!reportCard) {
      return res.status(404).json({ success: false, error: 'Report card not found' });
    }
    
    res.json({ success: true, data: reportCard });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Approve report card
router.post('/:id/approve', async (req, res) => {
  try {
    const { userId } = req.body;
    
    const reportCard = await ReportCard.findByIdAndUpdate(
      req.params.id,
      {
        isApproved: true,
        approvedBy: userId,
        approvedAt: new Date()
      },
      { new: true }
    );
    
    if (!reportCard) {
      return res.status(404).json({ success: false, error: 'Report card not found' });
    }
    
    res.json({ success: true, data: reportCard });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Export report card as PDF endpoint (placeholder - would use pdfkit)
router.get('/:studentId/:term/pdf', async (req, res) => {
  try {
    const { studentId, term } = req.params;
    const { academicYear } = req.query;
    
    const reportCard = await ReportCard.findOne({
      studentId,
      term,
      academicYear: academicYear || '2024'
    }).populate('studentId');
    
    if (!reportCard) {
      return res.status(404).json({ success: false, error: 'Report card not found' });
    }
    
    // In production, generate PDF using pdfkit
    // For now, return JSON that can be used to generate PDF
    res.json({
      success: true,
      message: 'PDF generation endpoint - implement with pdfkit',
      data: reportCard
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
