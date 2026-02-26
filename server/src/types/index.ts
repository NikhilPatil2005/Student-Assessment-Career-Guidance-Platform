import { Request } from 'express';

export type UserRole = 'ADMIN' | 'TEACHER' | 'STUDENT' | 'PARENT';

export interface IUser {
  _id: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface IAdmin extends IUser {
  role: 'ADMIN';
}

export interface ITeacher extends IUser {
  role: 'TEACHER';
  subjects: string[];
  classes: string[];
}

export interface IStudent extends IUser {
  role: 'STUDENT';
  grade: number;
  parentId?: string;
  subjects: string[];
}

export interface IParent extends IUser {
  role: 'PARENT';
  studentId: string;
}

export interface JwtPayload {
  userId: string;
  role: UserRole;
}

export interface AuthRequest extends Request {
  user?: JwtPayload;
}
