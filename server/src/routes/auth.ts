import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { UserRole } from '../types/index.js';

const router = Router();

// Register
router.post('/register', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, firstName, lastName, role, grade, parentId, studentId, subjects, classes } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      res.status(400).json({ message: 'User already exists' });
      return;
    }

    // Validate role-specific fields
    if (role === 'STUDENT' && (!grade || grade < 8 || grade > 12)) {
      res.status(400).json({ message: 'Students must be in grades 8-12' });
      return;
    }

    // Skip studentId validation for demo purposes
    // if (role === 'PARENT' && !studentId) {
    //   res.status(400).json({ message: 'Parent must be linked to a student' });
    //   return;
    // }

    const user = new User({
      email,
      password,
      firstName,
      lastName,
      role,
      grade: role === 'STUDENT' ? grade : undefined,
      parentId: role === 'STUDENT' ? parentId : undefined,
      studentId: role === 'PARENT' ? studentId : undefined,
      subjects: role === 'TEACHER' || role === 'STUDENT' ? subjects : undefined,
      classes: role === 'TEACHER' ? classes : undefined,
    });

    await user.save();

    // Generate token
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        grade: user.grade,
        parentId: user.parentId,
        studentId: user.studentId,
        subjects: user.subjects,
        classes: user.classes,
      },
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Login
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ message: 'Email and password are required' });
      return;
    }

    const user = await User.findOne({ email });
    if (!user) {
      res.status(401).json({ message: 'Invalid credentials' });
      return;
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      res.status(401).json({ message: 'Invalid credentials' });
      return;
    }

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production',
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        grade: user.grade,
        parentId: user.parentId,
        studentId: user.studentId,
        subjects: user.subjects,
        classes: user.classes,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get current user
router.get('/me', authenticate, async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.user?.userId);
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
