import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import path from 'path';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import adminQuestionsRoutes from './routes/admin/questions.js';
import adminTestsRoutes from './routes/admin/tests.js';
import adminCareersRoutes from './routes/admin/careers.js';
import adminUsersRoutes from './routes/admin/users.js';
import adminReportsRoutes from './routes/admin/reports.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files for PDF uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
app.use('/uploads/reports', express.static(path.join(__dirname, '../uploads/reports')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

// Admin Routes
app.use('/api/admin/questions', adminQuestionsRoutes);
app.use('/api/admin/tests', adminTestsRoutes);
app.use('/api/admin/careers', adminCareersRoutes);
app.use('/api/admin/users', adminUsersRoutes);
app.use('/api/admin/reports', adminReportsRoutes);

// Also mount reports at /api/reports for frontend compatibility
app.use('/api/reports', adminReportsRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// Connect to MongoDB and start server
const startServer = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/student-career-guidance';
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');
    
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error);
    // Start server anyway for demo purposes
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT} (without MongoDB)`);
    });
  }
};

startServer();

export default app;
