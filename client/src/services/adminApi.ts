import axios from 'axios';

const API_URL = 'http://localhost:5000/api/admin';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Question API
export const questionApi = {
  getAll: (params?: { page?: number; limit?: number; category?: string; grade?: number }) =>
    api.get('/questions', { params }),
    
  getById: (id: string) => api.get(`/questions/${id}`),
  
  create: (data: any) => api.post('/questions', data),
  
  update: (id: string, data: any) => api.put(`/questions/${id}`, data),
  
  delete: (id: string) => api.delete(`/questions/${id}`),
  
  bulkUpload: (questions: any[]) => api.post('/questions/bulk', { questions }),
  
  getStats: () => api.get('/questions/stats/overview'),
};

// Test API
export const testApi = {
  getAll: (params?: { page?: number; limit?: number; grade?: number; category?: string }) =>
    api.get('/tests', { params }),
    
  getById: (id: string) => api.get(`/tests/${id}`),
  
  create: (data: any) => api.post('/tests', data),
  
  update: (id: string, data: any) => api.put(`/tests/${id}`, data),
  
  delete: (id: string) => api.delete(`/tests/${id}`),
  
  getAvailableQuestions: (params?: { grade?: number; category?: string; subCategory?: string }) =>
    api.get('/tests/questions/available', { params }),
};

// Career API
export const careerApi = {
  getAll: (params?: { page?: number; limit?: number; category?: string; isActive?: boolean; search?: string }) =>
    api.get('/careers', { params }),
    
  getById: (id: string) => api.get(`/careers/${id}`),
  
  create: (data: any) => api.post('/careers', data),
  
  update: (id: string, data: any) => api.put(`/careers/${id}`, data),
  
  delete: (id: string) => api.delete(`/careers/${id}`),
  
  getStats: () => api.get('/careers/stats/overview'),
};

// User Management API
export const userManagementApi = {
  getAll: (params?: { page?: number; limit?: number; role?: string; isActive?: boolean; search?: string }) =>
    api.get('/users', { params }),
    
getTeachers: (params?: { page?: number; limit?: number; search?: string }) =>
    api.get('/users/teachers', { params }),
    
  getParents: (params?: { page?: number; limit?: number; search?: string }) =>
    api.get('/users/parents', { params }),
    
  getStudents: (params?: { page?: number; limit?: number; grade?: number; search?: string }) =>
    api.get('/users/students', { params }),
    
  getById: (id: string) => api.get(`/users/${id}`),
  
  update: (id: string, data: any) => api.put(`/users/${id}`, data),
  
  delete: (id: string) => api.delete(`/users/${id}`),
  
  deactivate: (id: string) => api.put(`/users/${id}/deactivate`),
  
  activate: (id: string) => api.put(`/users/${id}/activate`),
  
  changeRole: (id: string, role: string) => api.put(`/users/${id}/role`, { role }),
};

// Analytics API
export const analyticsApi = {
  getDashboardStats: () => api.get('/analytics/dashboard'),
};

// Admin API
export const adminApi = {
  getStudentsByGrade: (grade: number) => api.get(`/users/students?grade=${grade}`),
  deleteUser: (id: string) => api.delete(`/users/${id}`),
};

// Report API
export const reportApi = {
  // Admin: Get all reports
  getAll: () => api.get('/reports'),
  
  // Admin: Generate a new report
  generate: (data: { title: string; description: string; studentId: string; teacherId: string }) => 
    api.post('/reports', data),
  
  // Admin: Generate report with PDF and bulk recipients
  generateWithPdf: (formData: FormData) => 
    api.post('/reports/bulk', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  
  // Admin: Get stats
  getStats: () => api.get('/reports/stats'),
  
  // Admin: Get reports by status (pending, approved, rejected)
  getReportsByStatus: (status: string) => api.get(`/reports/by-status/${status}`),
  
  // Admin: Edit and resend rejected report
  resendReport: (id: string, formData: FormData) => 
    api.put(`/reports/${id}/resend`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  
  // Teacher: Get reports assigned to teacher
  getTeacherReports: () => api.get('/reports/teacher'),
  
  // Teacher: Approve or reject a report
  teacherAction: (id: string, data: { status: 'APPROVED' | 'REJECTED'; feedback?: string; rejectionReason?: string }) => 
    api.put(`/reports/${id}/teacher-action`, data),
  
  // Teacher: Send approved report to students/parents
  sendToRecipients: (id: string, data: { studentIds?: string[]; parentIds?: string[] }) => 
    api.put(`/reports/${id}/send-to-recipients`, data),
  
  // Student: Get student's reports
  getStudentReports: () => api.get('/reports/student'),
  
  // Parent: Get parent's reports (child's reports)
  getParentReports: () => api.get('/reports/parent'),
};

export default api;
