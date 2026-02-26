export interface Question {
  _id: string;
  text: string;
  options: string[];
  correctOption: number;
  category: 'Personality' | 'Aptitude' | 'Interest' | 'Logic';
  subCategory: 'Numerical' | 'Verbal' | 'Spatial' | 'Analytical' | 'Creative' | 'Social' | 'Technical';
  grade: number;
  createdAt: string;
  updatedAt: string;
}

export interface TestTemplate {
  _id: string;
  title: string;
  description: string;
  totalTime: number;
  passingScore: number;
  questions: Question[];
  grade: number;
  category: string;
  createdBy: {
    _id: string;
    firstName: string;
    lastName: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CareerDescription {
  _id: string;
  title: string;
  description: string;
  category: string;
  requiredSkills: string[];
  educationPath: string;
  jobOutlook: string;
  salaryRange: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'ADMIN' | 'TEACHER' | 'STUDENT' | 'PARENT';
  grade?: number;
  parentId?: string;
  studentId?: string;
  subjects?: string[];
  classes?: string[];
  isActive: boolean;
  createdAt: string;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface QuestionStats {
  totalQuestions: number;
  byCategory: { _id: string; count: number }[];
  byGrade: { _id: number; count: number }[];
  bySubCategory: { _id: string; count: number }[];
}

export interface AnalyticsData {
  totalStudents: number;
  totalTeachers: number;
  testsCompleted: number;
  categoryPerformance: { category: string; averageScore: number }[];
}
