import express, { Request, Response } from 'express';
import CareerDescription from '../../models/CareerDescription.js';
import { authenticate, authorize } from '../../middleware/authMiddleware.js';

const router = express.Router();

// All routes require admin authentication
router.use(authenticate);
router.use(authorize('ADMIN'));

// @route   GET /api/admin/careers
// @desc    Get all career descriptions with filtering and pagination
// @access  Admin
router.get('/', async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 20, category, isActive, search } = req.query;

    const query: any = {};

    if (category) query.category = category;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const careers = await CareerDescription.find(query)
      .sort({ title: 1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    const total = await CareerDescription.countDocuments(query);

    res.json({
      careers,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching careers:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/careers/:id
// @desc    Get single career description by ID
// @access  Admin
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const career = await CareerDescription.findById(req.params.id);
    
    if (!career) {
      return res.status(404).json({ message: 'Career description not found' });
    }

    res.json(career);
  } catch (error) {
    console.error('Error fetching career:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/admin/careers
// @desc    Create a new career description
// @access  Admin
router.post('/', async (req: Request, res: Response) => {
  try {
    const { title, description, category, requiredSkills, educationPath, jobOutlook, salaryRange } = req.body;

    const career = new CareerDescription({
      title,
      description,
      category,
      requiredSkills: requiredSkills || [],
      educationPath,
      jobOutlook,
      salaryRange
    });

    await career.save();
    res.status(201).json(career);
  } catch (error) {
    console.error('Error creating career:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/admin/careers/:id
// @desc    Update a career description
// @access  Admin
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { title, description, category, requiredSkills, educationPath, jobOutlook, salaryRange, isActive } = req.body;

    const career = await CareerDescription.findByIdAndUpdate(
      req.params.id,
      { title, description, category, requiredSkills, educationPath, jobOutlook, salaryRange, isActive },
      { new: true, runValidators: true }
    );

    if (!career) {
      return res.status(404).json({ message: 'Career description not found' });
    }

    res.json(career);
  } catch (error) {
    console.error('Error updating career:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/admin/careers/:id
// @desc    Delete a career description
// @access  Admin
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const career = await CareerDescription.findByIdAndDelete(req.params.id);

    if (!career) {
      return res.status(404).json({ message: 'Career description not found' });
    }

    res.json({ message: 'Career description deleted successfully' });
  } catch (error) {
    console.error('Error deleting career:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/careers/stats/overview
// @desc    Get career statistics
// @access  Admin
router.get('/stats/overview', async (req: Request, res: Response) => {
  try {
    const totalCareers = await CareerDescription.countDocuments();
    
    const byCategory = await CareerDescription.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    const activeCareers = await CareerDescription.countDocuments({ isActive: true });

    res.json({
      totalCareers,
      activeCareers,
      byCategory
    });
  } catch (error) {
    console.error('Error fetching career stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
