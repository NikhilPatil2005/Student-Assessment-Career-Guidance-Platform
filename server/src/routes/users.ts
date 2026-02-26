import { Router, Response } from 'express';
import { User } from '../models/User.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { UserRole } from '../types/index.js';

const router = Router();

// Get all users (Admin only)
router.get('/', authenticate, authorize('ADMIN'), async (req, res: Response): Promise<void> => {
  try {
    const { role } = req.query;
    
    let query: any = {};
    
    // Filter by role if provided
    if (role && ['ADMIN', 'TEACHER', 'STUDENT', 'PARENT'].includes(role as string)) {
      query.role = role;
    }
    
    const users = await User.find(query).select('-password');
    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get teachers (Admin only)
router.get('/teachers', authenticate, authorize('ADMIN'), async (req, res: Response): Promise<void> => {
  try {
    const teachers = await User.find({ role: 'TEACHER' }).select('-password');
    res.json({ teachers });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get students (Admin, Teacher, Parent)
router.get('/students', authenticate, authorize('ADMIN', 'TEACHER', 'PARENT'), async (req, res: Response): Promise<void> => {
  try {
    const { grade, parentId } = req.query;
    
    let query: any = { role: 'STUDENT' };
    
    if (grade) {
      query.grade = Number(grade);
    }
    
    if (parentId) {
      query.parentId = parentId;
    }
    
    const students = await User.find(query).select('-password');
    res.json({ students });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get parents (Admin only)
router.get('/parents', authenticate, authorize('ADMIN'), async (req, res: Response): Promise<void> => {
  try {
    const parents = await User.find({ role: 'PARENT' }).select('-password');
    res.json({ parents });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get dashboard stats (Admin only)
router.get('/stats', authenticate, authorize('ADMIN'), async (req, res: Response): Promise<void> => {
  try {
    const totalUsers = await User.countDocuments();
    const totalStudents = await User.countDocuments({ role: 'STUDENT' });
    const totalTeachers = await User.countDocuments({ role: 'TEACHER' });
    const totalParents = await User.countDocuments({ role: 'PARENT' });
    const totalAdmins = await User.countDocuments({ role: 'ADMIN' });
    
    // Count students per grade
    const studentsByGrade = await User.aggregate([
      { $match: { role: 'STUDENT' } },
      { $group: { _id: '$grade', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);
    
    res.json({
      stats: {
        totalUsers,
        totalStudents,
        totalTeachers,
        totalParents,
        totalAdmins,
        studentsByGrade
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get current user
router.get('/me', authenticate, async (req, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user?.userId;
    if (!userId) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }
    const user = await User.findById(userId).select('-password');
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user by ID
router.get('/:id', authenticate, async (req, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
