import { Router, Response } from 'express';
import { Report } from '../../models/Report.js';
import { User } from '../../models/User.js';
import { authenticate, AuthMiddlewareRequest } from '../../middleware/authMiddleware.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const router = Router();

// Configure multer for PDF uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/reports';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  }
});

// Get all reports (for admin)
router.get('/', authenticate, async (req: AuthMiddlewareRequest, res: Response): Promise<void> => {
  try {
    const reports = await Report.find()
      .populate('studentId', 'firstName lastName email grade')
      .populate('teacherId', 'firstName lastName email')
      .populate('adminId', 'firstName lastName email')
      .populate('studentIds', 'firstName lastName email grade')
      .populate('teacherIds', 'firstName lastName email')
      .populate('parentIds', 'firstName lastName email')
      .populate('approvedBy', 'firstName lastName email')
      .sort({ createdAt: -1 });
    
    res.json({ reports });
  } catch (error) {
    console.error('Error fetching reports:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get reports for teacher
router.get('/teacher', authenticate, async (req: AuthMiddlewareRequest, res: Response): Promise<void> => {
  try {
    const reports = await Report.find({
      $or: [
        { teacherId: req.user?.userId },
        { teacherIds: req.user?.userId }
      ]
    })
      .populate('studentId', 'firstName lastName email grade parentId')
      .populate('studentIds', 'firstName lastName email grade parentId')
      .populate('adminId', 'firstName lastName email')
      .populate('approvedBy', 'firstName lastName email')
      .sort({ createdAt: -1 });
    
    res.json({ reports });
  } catch (error) {
    console.error('Error fetching teacher reports:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get reports for student
router.get('/student', authenticate, async (req: AuthMiddlewareRequest, res: Response): Promise<void> => {
  try {
    const reports = await Report.find({ 
      $or: [
        { studentId: req.user?.userId },
        { studentIds: req.user?.userId }
      ],
      status: 'SENT_TO_RECIPIENTS',
      sentToStudentAt: { $exists: true }
    })
      .populate('teacherId', 'firstName lastName email')
      .populate('teacherIds', 'firstName lastName email')
      .populate('adminId', 'firstName lastName email')
      .populate('approvedBy', 'firstName lastName email')
      .sort({ sentToStudentAt: -1 });
    
    res.json({ reports });
  } catch (error) {
    console.error('Error fetching student reports:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get reports for parent
router.get('/parent', authenticate, async (req: AuthMiddlewareRequest, res: Response): Promise<void> => {
  try {
    const parent = await User.findById(req.user?.userId);
    if (!parent || parent.role !== 'PARENT' || !parent.studentId) {
      res.status(400).json({ message: 'Parent not linked to a student' });
      return;
    }

    const reports = await Report.find({ 
      $or: [
        { studentId: parent.studentId },
        { studentIds: parent.studentId }
      ],
      status: 'SENT_TO_RECIPIENTS',
      sentToParentAt: { $exists: true }
    })
      .populate('teacherId', 'firstName lastName email')
      .populate('teacherIds', 'firstName lastName email')
      .populate('adminId', 'firstName lastName email')
      .populate('approvedBy', 'firstName lastName email')
      .sort({ sentToParentAt: -1 });
    
    res.json({ reports });
  } catch (error) {
    console.error('Error fetching parent reports:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin generates a report (single student)
router.post('/', authenticate, async (req: AuthMiddlewareRequest, res: Response): Promise<void> => {
  try {
    const { title, description, studentId, teacherId } = req.body;

    if (!title || !description || !studentId || !teacherId) {
      res.status(400).json({ message: 'All fields are required' });
      return;
    }

    const report = new Report({
      title,
      description,
      studentId,
      teacherId,
      adminId: req.user?.userId,
      status: 'PENDING',
      generatedBy: 'ADMIN',
      sentToTeacherAt: new Date(),
    });

    await report.save();
    
    const populatedReport = await Report.findById(report._id)
      .populate('studentId', 'firstName lastName email grade')
      .populate('teacherId', 'firstName lastName email')
      .populate('adminId', 'firstName lastName email');

    res.status(201).json({ message: 'Report generated successfully', report: populatedReport });
  } catch (error) {
    console.error('Error generating report:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin generates bulk reports with PDF and bulk selection
router.post('/bulk', authenticate, upload.single('pdf'), async (req: AuthMiddlewareRequest, res: Response): Promise<void> => {
  try {
    const { title, description, selectAllStudents, selectAllTeachers, selectAllParents } = req.body;
    
    let studentIds: string[] = [];
    let teacherIds: string[] = [];
    let parentIds: string[] = [];

    // Handle bulk selections
    if (selectAllStudents === 'true') {
      const allStudents = await User.find({ role: 'STUDENT' });
      studentIds = allStudents.map(s => s._id.toString());
    } else if (req.body.studentIds) {
      studentIds = Array.isArray(req.body.studentIds) ? req.body.studentIds : [req.body.studentIds];
    }

    if (selectAllTeachers === 'true') {
      const allTeachers = await User.find({ role: 'TEACHER' });
      teacherIds = allTeachers.map(t => t._id.toString());
    } else if (req.body.teacherIds) {
      teacherIds = Array.isArray(req.body.teacherIds) ? req.body.teacherIds : [req.body.teacherIds];
    }

    if (selectAllParents === 'true') {
      const allParents = await User.find({ role: 'PARENT' });
      parentIds = allParents.map(p => p._id.toString());
    } else if (req.body.parentIds) {
      parentIds = Array.isArray(req.body.parentIds) ? req.body.parentIds : [req.body.parentIds];
    }

    // Validate at least one recipient (student, teacher, or parent) - flexible selection
    if (studentIds.length === 0 && teacherIds.length === 0 && parentIds.length === 0) {
      res.status(400).json({ message: 'Please select at least one recipient (student, teacher, or parent)' });
      return;
    }

    const pdfUrl = req.file ? `/uploads/reports/${req.file.filename}` : undefined;

    // Create the report - send to teachers for ONE approval
    // Once any teacher approves, it goes to ALL recipients
    const report = new Report({
      title,
      description,
      pdfUrl,
      studentIds,
      teacherIds,
      parentIds,
      adminId: req.user?.userId,
      status: 'SENT_TO_TEACHER', // Status when waiting for teacher approval
      generatedBy: 'ADMIN',
      sentToTeacherAt: new Date(),
    });

    await report.save();
    
    const populatedReport = await Report.findById(report._id)
      .populate('studentIds', 'firstName lastName email grade')
      .populate('teacherIds', 'firstName lastName email')
      .populate('parentIds', 'firstName lastName email')
      .populate('adminId', 'firstName lastName email');

    res.status(201).json({ message: 'Report sent to teachers for approval', report: populatedReport });
  } catch (error) {
    console.error('Error generating bulk report:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Teacher approves/rejects a report
// When approved: automatically sends to ALL selected students and parents
router.put('/:id/teacher-action', authenticate, async (req: AuthMiddlewareRequest, res: Response): Promise<void> => {
  try {
    const { status, feedback, rejectionReason } = req.body;
    const { id } = req.params;

    if (!['APPROVED', 'REJECTED'].includes(status)) {
      res.status(400).json({ message: 'Invalid status' });
      return;
    }

    const report = await Report.findById(id);
    if (!report) {
      res.status(404).json({ message: 'Report not found' });
      return;
    }

    // Check if teacher is authorized (either in teacherId or teacherIds)
    const isAuthorized = 
      report.teacherId?.toString() === req.user?.userId ||
      (report.teacherIds && report.teacherIds.some(t => t.toString() === req.user?.userId));

    if (!isAuthorized) {
      res.status(403).json({ message: 'Not authorized' });
      return;
    }

    // If already sent to recipients, teacher cannot approve/reject again
    if (report.status === 'SENT_TO_RECIPIENTS') {
      res.status(400).json({ message: 'This report has already been sent to recipients' });
      return;
    }

    report.status = status;
    report.teacherActionAt = new Date();
    report.feedback = feedback || '';

    if (status === 'REJECTED') {
      report.rejectionReason = rejectionReason || 'Report rejected by teacher';
    } else if (status === 'APPROVED') {
      // APPROVED - automatically send to ALL recipients
      report.approvedBy = req.user?.userId as any;
      report.status = 'SENT_TO_RECIPIENTS'; // Changed from APPROVED to SENT_TO_RECIPIENTS
      
      // Set timestamps for all recipients
      if (report.studentIds && report.studentIds.length > 0) {
        report.sentToStudentAt = new Date();
      }
      if (report.parentIds && report.parentIds.length > 0) {
        report.sentToParentAt = new Date();
      }
    }

    await report.save();
    
    const populatedReport = await Report.findById(report._id)
      .populate('studentIds', 'firstName lastName email grade')
      .populate('teacherIds', 'firstName lastName email')
      .populate('parentIds', 'firstName lastName email')
      .populate('adminId', 'firstName lastName email')
      .populate('approvedBy', 'firstName lastName email');

    const message = status === 'APPROVED' 
      ? 'Report approved and sent to all recipients successfully'
      : `Report ${status.toLowerCase()} successfully`;

    res.json({ message, report: populatedReport });
  } catch (error) {
    console.error('Error updating report:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get dashboard stats (for admin - real data)
router.get('/stats', authenticate, async (req: AuthMiddlewareRequest, res: Response): Promise<void> => {
  try {
    const totalStudents = await User.countDocuments({ role: 'STUDENT' });
    const totalTeachers = await User.countDocuments({ role: 'TEACHER' });
    const totalParents = await User.countDocuments({ role: 'PARENT' });
    
    const studentsByGrade = await User.aggregate([
      { $match: { role: 'STUDENT' } },
      { $group: { _id: '$grade', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    const pendingReports = await Report.countDocuments({ status: { $in: ['PENDING', 'SENT_TO_TEACHER'] } });
    const approvedReports = await Report.countDocuments({ status: { $in: ['APPROVED', 'SENT_TO_RECIPIENTS'] } });
    const rejectedReports = await Report.countDocuments({ status: 'REJECTED' });

    res.json({
      stats: {
        totalStudents,
        totalTeachers,
        totalParents,
        pendingReports,
        approvedReports,
        rejectedReports,
        studentsByGrade
      }
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get reports by status (for admin dashboard tabs)
router.get('/by-status/:status', authenticate, async (req: AuthMiddlewareRequest, res: Response): Promise<void> => {
  try {
    const { status } = req.params;
    const validStatuses = ['PENDING', 'SENT_TO_TEACHER', 'APPROVED', 'REJECTED', 'SENT_TO_RECIPIENTS'];
    
    if (!validStatuses.includes(status)) {
      res.status(400).json({ message: 'Invalid status' });
      return;
    }

    // Map old status to new
    let queryStatus = status;
    if (status === 'APPROVED') {
      // Show both APPROVED and SENT_TO_RECIPIENTS for backward compatibility
      const reports = await Report.find({ 
        status: { $in: ['APPROVED', 'SENT_TO_RECIPIENTS'] }
      })
        .populate('studentIds', 'firstName lastName email grade')
        .populate('teacherIds', 'firstName lastName email')
        .populate('parentIds', 'firstName lastName email')
        .populate('adminId', 'firstName lastName email')
        .populate('approvedBy', 'firstName lastName email')
        .sort({ updatedAt: -1 });

      res.json({ reports });
      return;
    }

    const reports = await Report.find({ status: queryStatus })
      .populate('studentIds', 'firstName lastName email grade')
      .populate('teacherIds', 'firstName lastName email')
      .populate('parentIds', 'firstName lastName email')
      .populate('adminId', 'firstName lastName email')
      .populate('approvedBy', 'firstName lastName email')
      .sort({ updatedAt: -1 });

    res.json({ reports });
  } catch (error) {
    console.error('Error fetching reports by status:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete a report (admin only)
router.delete('/:id', authenticate, async (req: AuthMiddlewareRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    const report = await Report.findById(id);
    if (!report) {
      res.status(404).json({ message: 'Report not found' });
      return;
    }

    await Report.findByIdAndDelete(id);
    
    res.json({ message: 'Report deleted successfully' });
  } catch (error) {
    console.error('Error deleting report:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin edit and resend rejected report
router.put('/:id/resend', authenticate, upload.single('pdf'), async (req: AuthMiddlewareRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { title, description, selectAllStudents, selectAllTeachers, selectAllParents } = req.body;

    const report = await Report.findById(id);
    if (!report) {
      res.status(404).json({ message: 'Report not found' });
      return;
    }

    // Only allow editing rejected reports
    if (report.status !== 'REJECTED') {
      res.status(400).json({ message: 'Only rejected reports can be edited and resent' });
      return;
    }

    // Update basic fields
    if (title) report.title = title;
    if (description) report.description = description;

    // Handle new PDF upload
    if (req.file) {
      report.pdfUrl = `/uploads/reports/${req.file.filename}`;
    }

    // Handle selection changes
    let studentIds: string[] = [];
    let teacherIds: string[] = [];
    let parentIds: string[] = [];

    if (selectAllStudents === 'true') {
      const allStudents = await User.find({ role: 'STUDENT' });
      studentIds = allStudents.map(s => s._id.toString());
    } else if (req.body.studentIds) {
      studentIds = Array.isArray(req.body.studentIds) ? req.body.studentIds : [req.body.studentIds];
    }

    if (selectAllTeachers === 'true') {
      const allTeachers = await User.find({ role: 'TEACHER' });
      teacherIds = allTeachers.map(t => t._id.toString());
    } else if (req.body.teacherIds) {
      teacherIds = Array.isArray(req.body.teacherIds) ? req.body.teacherIds : [req.body.teacherIds];
    }

    if (selectAllParents === 'true') {
      const allParents = await User.find({ role: 'PARENT' });
      parentIds = allParents.map(p => p._id.toString());
    } else if (req.body.parentIds) {
      parentIds = Array.isArray(req.body.parentIds) ? req.body.parentIds : [req.body.parentIds];
    }

    // Validate at least one recipient (student, teacher, or parent) - flexible selection
    if (studentIds.length === 0 && teacherIds.length === 0 && parentIds.length === 0) {
      res.status(400).json({ message: 'Please select at least one recipient (student, teacher, or parent)' });
      return;
    }

    // Update recipient lists if provided
    if (studentIds.length > 0) report.studentIds = studentIds as any;
    if (teacherIds.length > 0) report.teacherIds = teacherIds as any;
    if (parentIds.length > 0) report.parentIds = parentIds as any;

    // Reset status and send back to teacher for approval
    report.status = 'SENT_TO_TEACHER';
    report.sentToTeacherAt = new Date();
    report.teacherActionAt = undefined;
    report.approvedBy = undefined;
    report.feedback = undefined;
    report.rejectionReason = undefined;
    report.sentToStudentAt = undefined;
    report.sentToParentAt = undefined;

    await report.save();

    const populatedReport = await Report.findById(report._id)
      .populate('studentIds', 'firstName lastName email grade')
      .populate('teacherIds', 'firstName lastName email')
      .populate('parentIds', 'firstName lastName email')
      .populate('adminId', 'firstName lastName email');

    res.json({ message: 'Report updated and sent to teachers for approval', report: populatedReport });
  } catch (error) {
    console.error('Error resending report:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
