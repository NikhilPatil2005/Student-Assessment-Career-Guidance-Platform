import express, { Request, Response } from 'express';
import TestTemplate from '../../models/TestTemplate.js';
import Question from '../../models/Question.js';
import { authenticate, authorize } from '../../middleware/authMiddleware.js';

const router = express.Router();

// All routes require admin authentication
router.use(authenticate);
router.use(authorize('ADMIN'));

// @route   GET /api/admin/tests
// @desc    Get all test templates with pagination
// @access  Admin
router.get('/', async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 20, grade, category } = req.query;

    const query: any = {};

    if (grade) query.grade = Number(grade);
    if (category) query.category = category;

    const tests = await TestTemplate.find(query)
      .populate('questions', 'text category subCategory')
      .populate('createdBy', 'firstName lastName')
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    const total = await TestTemplate.countDocuments(query);

    res.json({
      tests,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching tests:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/tests/:id
// @desc    Get single test template by ID
// @access  Admin
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const test = await TestTemplate.findById(req.params.id)
      .populate('questions')
      .populate('createdBy', 'firstName lastName');
    
    if (!test) {
      return res.status(404).json({ message: 'Test template not found' });
    }

    res.json(test);
  } catch (error) {
    console.error('Error fetching test:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/admin/tests
// @desc    Create a new test template
// @access  Admin
router.post('/', async (req: Request, res: Response) => {
  try {
    const { title, description, totalTime, passingScore, questions, grade, category } = req.body;

    // Validate that all question IDs exist
    if (questions && questions.length > 0) {
      const validQuestions = await Question.find({ _id: { $in: questions } });
      if (validQuestions.length !== questions.length) {
        return res.status(400).json({ message: 'Some question IDs are invalid' });
      }
    }

    const test = new TestTemplate({
      title,
      description,
      totalTime,
      passingScore,
      questions: questions || [],
      grade,
      category,
      createdBy: (req as any).user?.userId
    });

    await test.save();
    
    const populatedTest = await TestTemplate.findById(test._id)
      .populate('questions')
      .populate('createdBy', 'firstName lastName');

    res.status(201).json(populatedTest);
  } catch (error) {
    console.error('Error creating test:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/admin/tests/:id
// @desc    Update a test template
// @access  Admin
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { title, description, totalTime, passingScore, questions, grade, category } = req.body;

    // Validate that all question IDs exist
    if (questions && questions.length > 0) {
      const validQuestions = await Question.find({ _id: { $in: questions } });
      if (validQuestions.length !== questions.length) {
        return res.status(400).json({ message: 'Some question IDs are invalid' });
      }
    }

    const test = await TestTemplate.findByIdAndUpdate(
      req.params.id,
      { title, description, totalTime, passingScore, questions, grade, category },
      { new: true, runValidators: true }
    )
      .populate('questions')
      .populate('createdBy', 'firstName lastName');

    if (!test) {
      return res.status(404).json({ message: 'Test template not found' });
    }

    res.json(test);
  } catch (error) {
    console.error('Error updating test:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/admin/tests/:id
// @desc    Delete a test template
// @access  Admin
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const test = await TestTemplate.findByIdAndDelete(req.params.id);

    if (!test) {
      return res.status(404).json({ message: 'Test template not found' });
    }

    res.json({ message: 'Test template deleted successfully' });
  } catch (error) {
    console.error('Error deleting test:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/tests/:id/questions
// @desc    Get available questions for a test (filtered by grade)
// @access  Admin
router.get('/:id/questions/available', async (req: Request, res: Response) => {
  try {
    const { grade, category, subCategory } = req.query;

    const query: any = {};
    if (grade) query.grade = Number(grade);
    if (category) query.category = category;
    if (subCategory) query.subCategory = subCategory;

    const questions = await Question.find(query)
      .select('text options category subCategory grade')
      .sort({ category: 1, subCategory: 1 });

    res.json(questions);
  } catch (error) {
    console.error('Error fetching available questions:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
