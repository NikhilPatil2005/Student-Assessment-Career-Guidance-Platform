export type UserRole = 'ADMIN' | 'TEACHER' | 'STUDENT' | 'PARENT';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  grade?: number;
  parentId?: string;
  studentId?: string;
  subjects?: string[];
  classes?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  grade?: number;
  parentId?: string;
  studentId?: string;
  subjects?: string[];
  classes?: string[];
}

export interface ApiResponse<T> {
  message?: string;
  token?: string;
  user?: T;
  users?: T[];
  stats?: {
    totalUsers: number;
    totalStudents: number;
    totalTeachers: number;
    totalParents: number;
    totalAdmins: number;
    studentsByGrade: Array<{ _id: number; count: number }>;
  };
}
