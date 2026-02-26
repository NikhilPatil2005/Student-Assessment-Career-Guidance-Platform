import express, { Request, Response } from 'express';
import Question from '../../models/Question.js';
import { authenticate, authorize } from '../../middleware/authMiddleware.js';

const router = express.Router();

// All routes require admin authentication
router.use(authenticate);
router.use(authorize('ADMIN'));

// @route   GET /api/admin/questions
// @desc    Get all questions with filtering and pagination
// @access  Admin
router.get('/', async (req: Request, res: Response) => {
  try {
    const {
      page = 1,
      limit = 20,
      category,
      subCategory,
      grade,
      search
    } = req.query;

    const query: any = {};

    if (category) query.category = category;
    if (subCategory) query.subCategory = subCategory;
    if (grade) query.grade = Number(grade);
    if (search) {
      query.$text = { $search: search as string };
    }

    const questions = await Question.find(query)
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    const total = await Question.countDocuments(query);

    res.json({
      questions,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching questions:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/questions/:id
// @desc    Get single question by ID
// @access  Admin
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const question = await Question.findById(req.params.id);
    
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    res.json(question);
  } catch (error) {
    console.error('Error fetching question:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/admin/questions
// @desc    Create a new question
// @access  Admin
router.post('/', async (req: Request, res: Response) => {
  try {
    const { text, options, correctOption, category, subCategory, grade } = req.body;

    const question = new Question({
      text,
      options,
      correctOption,
      category,
      subCategory,
      grade
    });

    await question.save();
    res.status(201).json(question);
  } catch (error) {
    console.error('Error creating question:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/admin/questions/:id
// @desc    Update a question
// @access  Admin
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { text, options, correctOption, category, subCategory, grade } = req.body;

    const question = await Question.findByIdAndUpdate(
      req.params.id,
      { text, options, correctOption, category, subCategory, grade },
      { new: true, runValidators: true }
    );

    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    res.json(question);
  } catch (error) {
    console.error('Error updating question:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/admin/questions/:id
// @desc    Delete a question
// @access  Admin
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const question = await Question.findByIdAndDelete(req.params.id);

    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    res.json({ message: 'Question deleted successfully' });
  } catch (error) {
    console.error('Error deleting question:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/admin/questions/bulk
// @desc    Bulk upload questions from JSON/CSV
// @access  Admin
router.post('/bulk', async (req: Request, res: Response) => {
  try {
    const { questions } = req.body;

    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ message: 'Please provide an array of questions' });
    }

    // Validate each question
    const validQuestions = [];
    const errors = [];

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.text || !q.options || !q.correctOption || !q.category || !q.subCategory || !q.grade) {
        errors.push({ index: i, message: 'Missing required fields' });
        continue;
      }
      if (q.options.length < 2) {
        errors.push({ index: i, message: 'At least 2 options required' });
        continue;
      }
      validQuestions.push(q);
    }

    if (validQuestions.length === 0) {
      return res.status(400).json({ 
        message: 'No valid questions found',
        errors 
      });
    }

    const insertedQuestions = await Question.insertMany(validQuestions);

    res.status(201).json({
      message: `${insertedQuestions.length} questions uploaded successfully`,
      questions: insertedQuestions,
      errors: errors.length > 0 ? errors : undefined
    });
  } catch (error) {
    console.error('Error bulk uploading questions:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/questions/stats
// @desc    Get question statistics
// @access  Admin
router.get('/stats/overview', async (req: Request, res: Response) => {
  try {
    const totalQuestions = await Question.countDocuments();
    
    const byCategory = await Question.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    const byGrade = await Question.aggregate([
      { $group: { _id: '$grade', count: { $sum: 1 } } }
    ]);

    const bySubCategory = await Question.aggregate([
      { $group: { _id: '$subCategory', count: { $sum: 1 } } }
    ]);

    res.json({
      totalQuestions,
      byCategory,
      byGrade,
      bySubCategory
    });
  } catch (error) {
    console.error('Error fetching question stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
